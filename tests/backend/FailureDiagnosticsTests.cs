using System.Collections.Concurrent;
using System.Data.Common;
using System.Net;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Portfolio.Api;
using Xunit;

public sealed class FailureDiagnosticsTests
{
    private const string Sentinel = "private-diagnostics-sentinel";

    [Theory]
    [InlineData("ConnectionOpen", typeof(InjectedDbException), null)]
    [InlineData("QueryCommand", typeof(InvalidOperationException), typeof(InjectedDbException))]
    [InlineData("Configuration", typeof(DatabaseUnavailableException), null)]
    public async Task Logs_sanitized_stage_and_exception_types_with_response_trace(
        string stage, Type exceptionType, Type? innerType)
    {
        using var app = new App(stage);
        using var client = app.CreateClient();
        using var response = await client.GetAsync("/api/v1/profile");
        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
        Assert.Equal("no-store", response.Headers.CacheControl?.ToString());
        var raw = await response.Content.ReadAsStringAsync();
        Assert.DoesNotContain(Sentinel, raw);
        using var document = JsonDocument.Parse(raw);
        Assert.Equal(4, document.RootElement.EnumerateObject().Count());
        var traceId = document.RootElement.GetProperty("traceId").GetString();
        Assert.False(string.IsNullOrWhiteSpace(traceId));

        var entry = Assert.Single(app.Logs.Entries.Where(entry => entry.Fields.ContainsKey("FailureStage")));
        Assert.Equal(traceId, entry.Fields["TraceId"]);
        Assert.Equal(503, entry.Fields["StatusCode"]);
        Assert.Equal(stage, entry.Fields["FailureStage"]);
        Assert.Equal(exceptionType.FullName, entry.Fields["ExceptionType"]);
        Assert.Equal(innerType?.FullName, entry.Fields["InnerExceptionType"]);
        Assert.Null(entry.Fields["SqlExceptionType"]);
        Assert.Null(entry.Fields["SqlNumber"]);
        Assert.Null(entry.Fields["SqlState"]);
        Assert.DoesNotContain(app.Logs.Entries, entry =>
            entry.Exception is not null || entry.Message.Contains(Sentinel) ||
            entry.Category.StartsWith("Microsoft.EntityFrameworkCore", StringComparison.Ordinal));
    }

    private sealed class App(string stage) : WebApplicationFactory<Program>
    {
        public CapturingLoggerProvider Logs { get; } = new();

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            // Exercise sanitization even in Development with verbose built-in EF logging requested.
            builder.UseEnvironment("Development");
            builder.ConfigureLogging(logging =>
            {
                logging.ClearProviders();
                logging.AddProvider(Logs);
                logging.AddFilter("Microsoft.EntityFrameworkCore", LogLevel.Trace);
            });
            builder.ConfigureAppConfiguration((_, config) => config.AddInMemoryCollection(
                new Dictionary<string, string?>
                {
                    ["ConnectionStrings:Portfolio"] = stage == "Configuration"
                        ? $"Password={Sentinel};DefinitelyInvalidKey=value"
                        : $"Server={Sentinel};Database=OfflineOnly;Integrated Security=true"
                }));
            builder.ConfigureServices(services =>
            {
                if (stage != "Configuration")
                    services.ConfigureDbContext<PortfolioDbContext>(options => options.AddInterceptors(
                        new NoNetworkOpen(stage == "ConnectionOpen"), new NoNetworkCommand()));
            });
        }
    }

    private sealed class InjectedDbException() : DbException(Sentinel) { }

    // Drive EF's actual failure callbacks without opening a socket or running SQL.
    private sealed class NoNetworkOpen(bool fail) : DbConnectionInterceptor
    {
        public override ValueTask<InterceptionResult> ConnectionOpeningAsync(DbConnection connection,
            ConnectionEventData eventData, InterceptionResult result, CancellationToken cancellationToken = default) =>
            fail ? throw new InjectedDbException() : new(InterceptionResult.Suppress());
    }

    private sealed class NoNetworkCommand : DbCommandInterceptor
    {
        public override ValueTask<InterceptionResult<DbDataReader>> ReaderExecutingAsync(DbCommand command,
            CommandEventData eventData, InterceptionResult<DbDataReader> result, CancellationToken cancellationToken = default) =>
            throw new InvalidOperationException(Sentinel, new InjectedDbException());
    }

    private sealed record Entry(string Category, string Message, Exception? Exception,
        IReadOnlyDictionary<string, object?> Fields);

    private sealed class CapturingLoggerProvider : ILoggerProvider
    {
        public ConcurrentQueue<Entry> Entries { get; } = new();
        public ILogger CreateLogger(string categoryName) => new Logger(this, categoryName);
        public void Dispose() { }

        private sealed class Logger(CapturingLoggerProvider provider, string category) : ILogger
        {
            public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
            public bool IsEnabled(LogLevel logLevel) => true;
            public void Log<TState>(LogLevel logLevel, EventId eventId, TState state, Exception? exception,
                Func<TState, Exception?, string> formatter)
            {
                var fields = state is IEnumerable<KeyValuePair<string, object?>> pairs
                    ? pairs.ToDictionary(pair => pair.Key, pair => pair.Value)
                    : new Dictionary<string, object?>();
                provider.Entries.Enqueue(new Entry(category, formatter(state, exception), exception, fields));
            }
        }
    }
}

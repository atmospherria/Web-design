using System.Collections.Concurrent;
using System.Data.Common;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Logging;
using Portfolio.Api;
using Xunit;

public sealed class ErrorContractTests
{
    private const string Secret = "connection-password-and-private-content-sentinel";

    private sealed class FakeDatabaseException : DbException
    {
        public FakeDatabaseException() : base(Secret) { }
    }

    private sealed class CapturingLoggerProvider : ILoggerProvider
    {
        public ConcurrentQueue<(string Category, string Message, Exception? Exception)> Entries { get; } = new();
        public ILogger CreateLogger(string categoryName) => new Logger(this, categoryName);
        public void Dispose() { }

        private sealed class Logger(CapturingLoggerProvider provider, string category) : ILogger
        {
            public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
            public bool IsEnabled(LogLevel logLevel) => true;
            public void Log<TState>(LogLevel logLevel, EventId eventId, TState state, Exception? exception,
                Func<TState, Exception?, string> formatter) =>
                provider.Entries.Enqueue((category, formatter(state, exception), exception));
        }
    }

    private sealed class App(Exception? failure = null) : WebApplicationFactory<Program>
    {
        private readonly string name = Guid.NewGuid().ToString();
        public CapturingLoggerProvider Logs { get; } = new();

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.ConfigureLogging(logging =>
            {
                logging.ClearProviders();
                logging.AddProvider(Logs);
            });
            builder.ConfigureServices(services =>
            {
                services.RemoveAll<DbContextOptions<PortfolioDbContext>>();
                services.RemoveAll<IDbContextOptionsConfiguration<PortfolioDbContext>>();
                services.AddDbContext<PortfolioDbContext>(options => options.UseInMemoryDatabase(name));
                if (failure is not null)
                {
                    services.RemoveAll<PortfolioReader>();
                    services.AddScoped<PortfolioReader>(_ => throw failure);
                }
            });
        }
    }

    private sealed class ConfigApp(string connectionString) : WebApplicationFactory<Program>
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.ConfigureAppConfiguration((_, config) => config.AddInMemoryCollection(
                new Dictionary<string, string?> { ["ConnectionStrings:Portfolio"] = connectionString }));
        }
    }

    private static async Task<string> AssertError(HttpResponseMessage response, HttpStatusCode status, string title)
    {
        Assert.Equal(status, response.StatusCode);
        Assert.Equal("no-store", response.Headers.CacheControl?.ToString());
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        var raw = await response.Content.ReadAsStringAsync();
        Assert.DoesNotContain(Secret, raw);
        using var document = JsonDocument.Parse(raw);
        var body = document.RootElement;
        Assert.Equal(4, body.EnumerateObject().Count());
        Assert.Equal("about:blank", body.GetProperty("type").GetString());
        Assert.Equal(title, body.GetProperty("title").GetString());
        Assert.Equal((int)status, body.GetProperty("status").GetInt32());
        var traceId = body.GetProperty("traceId").GetString();
        Assert.False(string.IsNullOrWhiteSpace(traceId));
        return traceId!;
    }

    [Fact]
    public async Task Missing_route_invalid_slug_and_missing_project_are_404()
    {
        using var app = new App();
        using var client = app.CreateClient();
        foreach (var path in new[] { "/api/v1/unknown", "/api/v1/projects/INVALID", "/api/v1/projects/missing" })
        {
            using var response = await client.GetAsync(path);
            await AssertError(response, HttpStatusCode.NotFound, "Not found");
        }
    }

    [Theory]
    [InlineData("INVALID", false)]
    [InlineData("bad--slug", false)]
    [InlineData("-bad", false)]
    [InlineData("bad-", false)]
    [InlineData("INVALID", true)]
    [InlineData("bad--slug", true)]
    public async Task Invalid_slug_returns_404_before_reader_failure(string slug, bool unexpected)
    {
        Exception failure = unexpected ? new InvalidOperationException(Secret) : new DatabaseUnavailableException();
        using var app = new App(failure);
        using var client = app.CreateClient();
        using var response = await client.GetAsync($"/api/v1/projects/{slug}");
        await AssertError(response, HttpStatusCode.NotFound, "Not found");
    }

    [Fact]
    public async Task Overlong_slug_returns_404_before_reader_failure()
    {
        using var app = new App(new DatabaseUnavailableException());
        using var client = app.CreateClient();
        var slug = new string('a', 121);
        using var response = await client.GetAsync($"/api/v1/projects/{slug}");
        await AssertError(response, HttpStatusCode.NotFound, "Not found");
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Valid_slug_returns_error_for_reader_failure(bool unexpected)
    {
        Exception failure = unexpected ? new InvalidOperationException(Secret) : new DatabaseUnavailableException();
        using var app = new App(failure);
        using var client = app.CreateClient();
        using var response = await client.GetAsync("/api/v1/projects/valid-slug");
        await AssertError(
            response,
            unexpected ? HttpStatusCode.InternalServerError : HttpStatusCode.ServiceUnavailable,
            unexpected ? "Internal server error" : "Service unavailable");
    }

    [Fact]
    public async Task Wrong_method_preserves_allow_header()
    {
        using var app = new App();
        using var client = app.CreateClient();
        using var response = await client.PostAsync("/api/v1/profile", null);
        await AssertError(response, HttpStatusCode.MethodNotAllowed, "Method not allowed");
        Assert.Contains("GET", response.Content.Headers.Allow);
    }

    [Fact]
    public async Task Missing_profile_and_invalid_content_are_503()
    {
        using var app = new App();
        using var client = app.CreateClient();
        using var missing = await client.GetAsync("/api/v1/profile");
        await AssertError(missing, HttpStatusCode.ServiceUnavailable, "Service unavailable");
        using (var scope = app.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<PortfolioDbContext>();
            db.Profiles.Add(new Profile { Id = 1, DisplayName = Secret, ContactEmail = "invalid" });
            await db.SaveChangesAsync();
        }
        using var invalid = await client.GetAsync("/api/v1/profile");
        await AssertError(invalid, HttpStatusCode.ServiceUnavailable, "Service unavailable");
        Assert.DoesNotContain(app.Logs.Entries, entry => entry.Message.Contains(Secret) || entry.Exception is not null);
    }

    [Fact]
    public async Task Database_exception_is_503_and_logging_is_correlated_and_sanitized()
    {
        using var app = new App(new FakeDatabaseException());
        using var client = app.CreateClient();
        using var response = await client.GetAsync("/api/v1/profile");
        var traceId = await AssertError(response, HttpStatusCode.ServiceUnavailable, "Service unavailable");
        Assert.Contains(app.Logs.Entries, entry => entry.Message.Contains(traceId) && entry.Message.Contains("503"));
        Assert.DoesNotContain(app.Logs.Entries, entry => entry.Message.Contains(Secret) || entry.Exception is not null);
    }

    [Fact]
    public async Task Malformed_connection_string_is_sanitized_503()
    {
        using var app = new ConfigApp("Password=connection-password-and-private-content-sentinel;DefinitelyInvalidKey=value");
        using var client = app.CreateClient();
        using var response = await client.GetAsync("/api/v1/profile");
        await AssertError(response, HttpStatusCode.ServiceUnavailable, "Service unavailable");
    }

    [Fact]
    public async Task Wrapped_database_exception_is_503()
    {
        using var app = new App(new InvalidOperationException(Secret, new FakeDatabaseException()));
        using var client = app.CreateClient();
        using var response = await client.GetAsync("/api/v1/profile");
        await AssertError(response, HttpStatusCode.ServiceUnavailable, "Service unavailable");
    }

    [Fact]
    public async Task Unexpected_invalid_operation_is_500_and_logging_is_correlated_and_sanitized()
    {
        using var app = new App(new InvalidOperationException(Secret));
        using var client = app.CreateClient();
        using var response = await client.GetAsync("/api/v1/profile");
        var traceId = await AssertError(response, HttpStatusCode.InternalServerError, "Internal server error");
        Assert.Contains(app.Logs.Entries, entry => entry.Message.Contains(traceId) && entry.Message.Contains("500"));
        Assert.DoesNotContain(app.Logs.Entries, entry => entry.Message.Contains(Secret) || entry.Exception is not null);
    }

    [Fact]
    public async Task Successful_api_response_is_not_cached()
    {
        using var app = new App();
        using var client = app.CreateClient();
        using var response = await client.GetAsync("/api/v1/skills");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("no-store", response.Headers.CacheControl?.ToString());
        var skills = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(JsonValueKind.Array, skills.ValueKind);
    }
}

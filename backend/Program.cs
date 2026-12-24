
using System.Data.Common;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using Portfolio.Api;

var builder = WebApplication.CreateBuilder(args);

const string portfolioKey = "ConnectionStrings:Portfolio";
var isProduction = builder.Environment.IsProduction();
bool? secretFilePresent = null;
var secretFilePortfolioStatus = "MissingFile";

if (isProduction)
{
    try
    {
        using var secretFile = File.OpenRead("/etc/secrets/appsettings.json");
        secretFilePresent = true;

        using var secretConfiguration = new ConfigurationManager();
        secretConfiguration.AddJsonStream(secretFile);
        var jsonProvider = ((IConfigurationRoot)secretConfiguration).Providers.Last();

        // Overlay only Portfolio, after the default providers. Leave host settings alone.
        if (jsonProvider.TryGet(portfolioKey, out var secretPortfolio))
        {
            builder.Configuration.AddInMemoryCollection(
                new Dictionary<string, string?> { [portfolioKey] = secretPortfolio });
            secretFilePortfolioStatus = IsPortfolioConfigured(secretPortfolio)
                ? "Configured"
                : "Unconfigured";
        }
        else
        {
            secretFilePortfolioStatus = "MissingSetting";
        }
    }
    catch (Exception ex) when (secretFilePresent is null &&
        ex is (FileNotFoundException or DirectoryNotFoundException))
    {
        secretFilePresent = false;
    }
    catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or
        FormatException or System.Text.Json.JsonException)
    {
        // Parser exceptions can contain file content. Keep only a fixed status.
        secretFilePortfolioStatus = "LoadFailed";
    }
}

if (int.TryParse(Environment.GetEnvironmentVariable("PORT"), out var port) &&
    port is > 0 and <= 65535)
{
    builder.WebHost.UseUrls($"http://0.0.0.0:{port}");
}

builder.Services.AddHttpContextAccessor();
builder.Services.AddSingleton<PortfolioConnectionDiagnostics>();
builder.Services.AddSingleton<PortfolioCommandDiagnostics>();
builder.Services.AddDbContext<PortfolioDbContext>((services, options) =>
{
    var connectionString =
        builder.Configuration.GetConnectionString("Portfolio");

    if (string.IsNullOrWhiteSpace(connectionString))
        throw new DatabaseUnavailableException();

    try
    {
        _ = new Microsoft.Data.SqlClient.SqlConnectionStringBuilder(
            connectionString);
    }
    catch (ArgumentException)
    {
        throw new DatabaseUnavailableException();
    }

    // EF's database, query and execution-strategy logs can include raw details
    // even with sensitive-data logging off. Suppress ILogger output for this
    // context only; EF still dispatches interceptor callbacks.
    options.UseLoggerFactory(NullLoggerFactory.Instance)
        .AddInterceptors(
            services.GetRequiredService<PortfolioConnectionDiagnostics>(),
            services.GetRequiredService<PortfolioCommandDiagnostics>());

    options.UseSqlServer(
        connectionString,
        sql => sql.MigrationsHistoryTable(
            "__EFMigrationsHistory",
            "portfolio_demo"));
});

builder.Services.AddScoped<PortfolioReader>();

var app = builder.Build();

if (isProduction)
{
    app.Logger.Log(
        secretFilePortfolioStatus == "LoadFailed" ? LogLevel.Warning : LogLevel.Information,
        "Portfolio startup configuration: secret file present: {SecretFilePresent}; " +
        "secret file Portfolio status: {SecretFilePortfolioStatus}; " +
        "effective Portfolio configured: {PortfolioConfigured}.",
        secretFilePresent is null ? "Unknown" : secretFilePresent.Value ? "Yes" : "No",
        secretFilePortfolioStatus,
        IsPortfolioConfigured(app.Configuration.GetConnectionString("Portfolio")));
}

// API responses must not be cached.
app.Use(async (context, next) =>
{
    if (context.Request.Path.StartsWithSegments(
        "/api",
        StringComparison.OrdinalIgnoreCase))
    {
        context.Response.OnStarting(() =>
        {
            context.Response.Headers.CacheControl = "no-store";
            return Task.CompletedTask;
        });
    }

    await next(context);
});

// Centralized exception and HTTP error handling.
app.Use(async (context, next) =>
{
    try
    {
        await next(context);

        if (context.Response.StatusCode >= 400 &&
            !context.Response.HasStarted)
        {
            var status = context.Response.StatusCode;

            var title = status switch
            {
                400 => "Bad request",
                401 => "Unauthorized",
                403 => "Forbidden",
                404 => "Not found",
                405 => "Method not allowed",
                500 => "Internal server error",
                503 => "Service unavailable",
                _ => "Error"
            };

            await WriteError(context, status, title);
        }
    }
    catch (OperationCanceledException)
        when (context.RequestAborted.IsCancellationRequested)
    {
        // Client disconnected. No response is necessary.
    }
    catch (Exception ex)
    {
        var status = IsKnownFailure(ex) ? 503 : 500;
        PortfolioFailureDiagnostics.Log(app.Logger, context, status, ex);

        if (context.Response.HasStarted)
            throw;

        context.Response.Clear();

        await WriteError(
            context,
            status,
            status == 503
                ? "Service unavailable"
                : "Internal server error");
    }
});

app.UseRouting();
app.UseStaticFiles();

// Serve the Angular shell only for unmatched navigation paths, not API or asset requests.
app.Use(async (context, next) =>
{
    var request = context.Request;
    var path = request.Path;
    if (context.GetEndpoint() is null &&
        (HttpMethods.IsGet(request.Method) || HttpMethods.IsHead(request.Method)) &&
        !path.StartsWithSegments("/api", StringComparison.OrdinalIgnoreCase) &&
        !path.StartsWithSegments("/healthz", StringComparison.OrdinalIgnoreCase) &&
        !path.StartsWithSegments("/assets", StringComparison.OrdinalIgnoreCase) &&
        !path.StartsWithSegments("/media", StringComparison.OrdinalIgnoreCase) &&
        !Path.HasExtension(path.Value?.TrimEnd('/')))
    {
        var index = app.Environment.WebRootFileProvider.GetFileInfo("index.html");
        if (index.Exists)
        {
            context.Response.ContentType = "text/html; charset=utf-8";
            context.Response.ContentLength = index.Length;
            if (!HttpMethods.IsHead(request.Method))
                await context.Response.SendFileAsync(index, context.RequestAborted);
            return;
        }
    }

    await next(context);
});

app.MapGet("/healthz", () => Results.Ok());

// API routes.
var api = app.MapGroup("/api/v1");

api.MapGet(
    "/portfolio",
    async (PortfolioReader reader, CancellationToken ct) =>
        Results.Ok(await reader.Portfolio(ct)));

api.MapGet(
    "/profile",
    async (PortfolioReader reader, CancellationToken ct) =>
        Results.Ok(await reader.Profile(ct)));

api.MapGet(
    "/skills",
    async (PortfolioReader reader, CancellationToken ct) =>
        Results.Ok(await reader.Skills(ct)));

api.MapGet(
    "/experience",
    async (PortfolioReader reader, CancellationToken ct) =>
        Results.Ok(await reader.Experience(ct)));

api.MapGet(
    "/projects",
    async (PortfolioReader reader, CancellationToken ct) =>
        Results.Ok(await reader.Projects(ct)));

api.MapGet(
    "/projects/{slug}",
    async (
        string slug,
        HttpContext context,
        CancellationToken ct) =>
    {
        if (!PublicContent.ValidSlug(slug))
            return (IResult)Results.NotFound();

        var reader =
            context.RequestServices.GetRequiredService<PortfolioReader>();
        var project = await reader.Project(slug, ct);

        return project is null
            ? (IResult)Results.NotFound()
            : Results.Ok(project);
    });

app.Run();

static bool IsPortfolioConfigured(string? value) =>
    !string.IsNullOrWhiteSpace(value) &&
    !string.Equals(value.Trim(), "REPLACE_WITH_AZURE_SQL_CONNECTION_STRING",
        StringComparison.Ordinal);

static bool IsKnownFailure(Exception exception)
{
    for (
        Exception? current = exception;
        current is not null;
        current = current.InnerException)
    {
        if (current is
            InvalidPublicContentException or
            DatabaseUnavailableException or
            DbException or
            DbUpdateException or
            Microsoft.EntityFrameworkCore.Storage.RetryLimitExceededException or
            TimeoutException)
        {
            return true;
        }
    }

    return false;
}

static async Task WriteError(
    HttpContext context,
    int status,
    string title)
{
    context.Response.StatusCode = status;
    context.Response.ContentType = "application/problem+json";

    await context.Response.WriteAsJsonAsync(
        new
        {
            type = "about:blank",
            title,
            status,
            traceId = context.TraceIdentifier
        });
}

public partial class Program { }

public sealed class DatabaseUnavailableException : Exception
{
    public DatabaseUnavailableException() { }
}

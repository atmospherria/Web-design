using System.Data.Common;
using Microsoft.EntityFrameworkCore;
using Portfolio.Api;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.AddFilter("Microsoft.EntityFrameworkCore.Database", LogLevel.None);
builder.Logging.AddFilter("Microsoft.EntityFrameworkCore.Query", LogLevel.None);
builder.Services.AddDbContext<PortfolioDbContext>(options =>
{
    var connectionString = builder.Configuration.GetConnectionString("Portfolio");
    if (string.IsNullOrWhiteSpace(connectionString))
        throw new DatabaseUnavailableException();

    try
    {
        _ = new Microsoft.Data.SqlClient.SqlConnectionStringBuilder(connectionString);
    }
    catch (ArgumentException)
    {
        throw new DatabaseUnavailableException();
    }

    options.UseSqlServer(connectionString,
        sql => sql.MigrationsHistoryTable("__EFMigrationsHistory", "portfolio_demo"));
});
builder.Services.AddScoped<PortfolioReader>();

var app = builder.Build();
app.Use(async (context, next) =>
{
    if (context.Request.Path.StartsWithSegments("/api", StringComparison.OrdinalIgnoreCase))
    {
        context.Response.OnStarting(() =>
        {
            context.Response.Headers.CacheControl = "no-store";
            return Task.CompletedTask;
        });
    }

    await next(context);
});

app.Use(async (context, next) =>
{
    try
    {
        await next(context);
        if (context.Response.StatusCode >= 400 && !context.Response.HasStarted)
        {
            var status = context.Response.StatusCode;
            var title = status switch
            {
                404 => "Not found",
                405 => "Method not allowed",
                500 => "Internal server error",
                503 => "Service unavailable",
                _ => "Error"
            };
            await WriteError(context, status, title);
        }
    }
    catch (OperationCanceledException) when (context.RequestAborted.IsCancellationRequested) { }
    catch (Exception ex)
    {
        var status = IsKnownFailure(ex) ? 503 : 500;
        app.Logger.LogError("Request failed with status {StatusCode} and trace ID {TraceId}",
            status, context.TraceIdentifier);
        if (context.Response.HasStarted) throw;
        context.Response.Clear();
        await WriteError(context, status, status == 503 ? "Service unavailable" : "Internal server error");
    }
});

var api = app.MapGroup("/api/v1");
api.MapGet("/portfolio", async (PortfolioReader reader, CancellationToken ct) => Results.Ok(await reader.Portfolio(ct)));
api.MapGet("/profile", async (PortfolioReader reader, CancellationToken ct) => Results.Ok(await reader.Profile(ct)));
api.MapGet("/skills", async (PortfolioReader reader, CancellationToken ct) => Results.Ok(await reader.Skills(ct)));
api.MapGet("/experience", async (PortfolioReader reader, CancellationToken ct) => Results.Ok(await reader.Experience(ct)));
api.MapGet("/projects", async (PortfolioReader reader, CancellationToken ct) => Results.Ok(await reader.Projects(ct)));
api.MapGet("/projects/{slug}", async (string slug, HttpContext context, CancellationToken ct) =>
{
    if (!PublicContent.ValidSlug(slug)) return (IResult)Results.NotFound();
    var reader = context.RequestServices.GetRequiredService<PortfolioReader>();
    var project = await reader.Project(slug, ct);
    return project is null ? (IResult)Results.NotFound() : Results.Ok(project);
});

app.Run();

static bool IsKnownFailure(Exception exception)
{
    for (Exception? current = exception; current is not null; current = current.InnerException)
    {
        if (current is InvalidPublicContentException
            or DatabaseUnavailableException
            or DbException
            or DbUpdateException
            or Microsoft.EntityFrameworkCore.Storage.RetryLimitExceededException
            or TimeoutException)
            return true;
    }

    return false;
}

static async Task WriteError(HttpContext context, int status, string title)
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

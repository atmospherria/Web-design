using Microsoft.AspNetCore.WebUtilities;
using Microsoft.EntityFrameworkCore;
using Portfolio.Api;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<PortfolioDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("Portfolio"),
        sql => sql.MigrationsHistoryTable("__EFMigrationsHistory", "portfolio_demo")));
builder.Services.AddScoped<PortfolioReader>();

var app = builder.Build();
app.Use(async (context, next) =>
{
    try
    {
        await next(context);
        if (context.Response.StatusCode >= 400 && !context.Response.HasStarted)
        {
            var status = context.Response.StatusCode;
            var title = ReasonPhrases.GetReasonPhrase(status);
            await WriteError(context, status, string.IsNullOrEmpty(title) ? "Error" : title);
        }
    }
    catch (OperationCanceledException) when (context.RequestAborted.IsCancellationRequested) { }
    catch (Exception)
    {
        if (context.Response.HasStarted) throw;
        context.Response.Clear();
        await WriteError(context, 503, "Service Unavailable");
    }
});

var api = app.MapGroup("/api/v1");
api.MapGet("/portfolio", async (PortfolioReader reader, CancellationToken ct) => Results.Ok(await reader.Portfolio(ct)));
api.MapGet("/profile", async (PortfolioReader reader, CancellationToken ct) => Results.Ok(await reader.Profile(ct)));
api.MapGet("/skills", async (PortfolioReader reader, CancellationToken ct) => Results.Ok(await reader.Skills(ct)));
api.MapGet("/experience", async (PortfolioReader reader, CancellationToken ct) => Results.Ok(await reader.Experience(ct)));
api.MapGet("/projects", async (PortfolioReader reader, CancellationToken ct) => Results.Ok(await reader.Projects(ct)));
api.MapGet("/projects/{slug}", async (string slug, PortfolioReader reader, CancellationToken ct) =>
{
    if (!PublicContent.ValidSlug(slug)) return (IResult)Results.NotFound();
    var project = await reader.Project(slug, ct);
    return project is null ? (IResult)Results.NotFound() : Results.Ok(project);
});

app.Run();

static async Task WriteError(HttpContext context, int status, string title)
{
    context.Response.StatusCode = status;
    context.Response.ContentType = "application/problem+json";
    await context.Response.WriteAsJsonAsync(new { type = "about:blank", title, status, traceId = context.TraceIdentifier },
        contentType: "application/problem+json");
}

public partial class Program { }

using System.Net;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Portfolio.Api;
using Xunit;

// No database is configured or contacted: resolving the reader simulates unavailable storage.
public sealed class UnavailableDependencyRoutingTests
{
    private sealed class App : WebApplicationFactory<Program>
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder) => builder.ConfigureServices(services =>
        {
            services.RemoveAll<PortfolioReader>();
            services.AddScoped<PortfolioReader>(_ => throw new DatabaseUnavailableException());
        });
    }

    private static async Task AssertProblem(HttpResponseMessage response, HttpStatusCode status, string title)
    {
        Assert.Equal(status, response.StatusCode);
        Assert.Equal("no-store", response.Headers.CacheControl?.ToString());
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var body = json.RootElement;
        Assert.Equal(4, body.EnumerateObject().Count());
        Assert.Equal("about:blank", body.GetProperty("type").GetString());
        Assert.Equal(title, body.GetProperty("title").GetString());
        Assert.Equal((int)status, body.GetProperty("status").GetInt32());
        Assert.False(string.IsNullOrWhiteSpace(body.GetProperty("traceId").GetString()));
    }

    [Theory]
    [InlineData("/api/v1/projects/INVALID")]
    [InlineData("/api/v1/projects/bad--slug")]
    public async Task Invalid_slug_is_not_found_even_when_storage_is_unavailable(string path)
    {
        using var app = new App();
        using var client = app.CreateClient();
        using var response = await client.GetAsync(path);
        await AssertProblem(response, HttpStatusCode.NotFound, "Not found");
    }

    [Fact]
    public async Task Valid_slug_requires_storage_and_returns_service_unavailable()
    {
        using var app = new App();
        using var client = app.CreateClient();
        using var response = await client.GetAsync("/api/v1/projects/valid-slug");
        await AssertProblem(response, HttpStatusCode.ServiceUnavailable, "Service unavailable");
    }

    [Fact]
    public async Task Wrong_method_is_method_not_allowed_even_when_storage_is_unavailable()
    {
        using var app = new App();
        using var client = app.CreateClient();
        using var response = await client.PostAsync("/api/v1/profile", null);
        await AssertProblem(response, HttpStatusCode.MethodNotAllowed, "Method not allowed");
        Assert.Contains("GET", response.Content.Headers.Allow);
    }
}

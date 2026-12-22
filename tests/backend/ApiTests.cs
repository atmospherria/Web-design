using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Portfolio.Api;
using Xunit;

[assembly: WebApplicationFactoryContentRoot("Portfolio.Api, Version=1.0.0.0, Culture=neutral, PublicKeyToken=null", "../../../../../backend", "Portfolio.Api.csproj", "0")]

public sealed class ApiTests
{
    private sealed class App : WebApplicationFactory<Program>
    {
        private readonly string name = Guid.NewGuid().ToString();
        protected override void ConfigureWebHost(IWebHostBuilder builder) => builder.ConfigureServices(services =>
        {
            services.RemoveAll<DbContextOptions<PortfolioDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<PortfolioDbContext>>();
            services.AddDbContext<PortfolioDbContext>(options => options.UseInMemoryDatabase(name));
        });
        public async Task Seed(Action<PortfolioDbContext> seed)
        {
            using var scope = Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<PortfolioDbContext>();
            seed(db);
            await db.SaveChangesAsync();
        }
    }
    private static async Task<JsonElement> Json(HttpResponseMessage response) =>
        (await response.Content.ReadFromJsonAsync<JsonElement>());
    private static void Error(JsonElement body, int status)
    {
        Assert.Equal("about:blank", body.GetProperty("type").GetString());
        Assert.Equal(status, body.GetProperty("status").GetInt32());
        Assert.False(string.IsNullOrWhiteSpace(body.GetProperty("traceId").GetString()));
        Assert.Equal(4, body.EnumerateObject().Count());
    }
    [Fact]
    public async Task Portfolio_returns_profile_links_and_shared_arrays()
    {
        using var app = new App();
        await app.Seed(db =>
        {
            db.Profiles.Add(new Profile { Id = 1, DisplayName = "A" });
            db.ProfileLinks.Add(new ProfileLink { Label = "Site", Url = "https://example.org" });
            db.Skills.Add(new Skill { Name = "C#", Category = "Code" });
            db.Experiences.Add(new Experience { Company = "Co", RoleTitle = "Engineer", Summary = "Work", StartDate = new DateOnly(2024, 1, 2) });
        });
        using var client = app.CreateClient();
        var response = await client.GetAsync("/api/v1/portfolio");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await Json(response);
        Assert.Equal("A", body.GetProperty("profile").GetProperty("displayName").GetString());
        Assert.Equal(JsonValueKind.Null, body.GetProperty("profile").GetProperty("headline").ValueKind);
        Assert.Equal(JsonValueKind.Null, body.GetProperty("profile").GetProperty("bio").ValueKind);
        Assert.Equal(JsonValueKind.Null, body.GetProperty("profile").GetProperty("contactEmail").ValueKind);
        Assert.Equal("https://example.org", body.GetProperty("links")[0].GetProperty("url").GetString());
        Assert.Equal((await Json(await client.GetAsync("/api/v1/skills"))).GetRawText(), body.GetProperty("skills").GetRawText());
        Assert.Equal((await Json(await client.GetAsync("/api/v1/experience"))).GetRawText(), body.GetProperty("experience").GetRawText());
        var profile = await Json(await client.GetAsync("/api/v1/profile"));
        Assert.Equal(body.GetProperty("profile").GetRawText(), profile.GetProperty("profile").GetRawText());
        Assert.Equal(body.GetProperty("links").GetRawText(), profile.GetProperty("links").GetRawText());
    }
    [Fact]
    public async Task Published_projects_only_and_detail_contract()
    {
        using var app = new App();
        await app.Seed(db =>
        {
            db.Projects.Add(new Project { Slug = "one", Title = "One", Summary = "Summary", IsPublished = true, IsDemo = true,
                Technologies = new List<ProjectTechnology> { new() { Name = "B", SortOrder = 2 }, new() { Name = "A", SortOrder = 1 } } });
            db.Projects.Add(new Project { Slug = "hidden", Title = "Hidden", Summary = "Summary" });
        });
        using var client = app.CreateClient();
        var list = await Json(await client.GetAsync("/api/v1/projects"));
        Assert.Equal(1, list.GetArrayLength());
        Assert.True(list[0].GetProperty("isDemo").GetBoolean());
        Assert.Equal("A", list[0].GetProperty("technologies")[0].GetString());
        Assert.False(list[0].TryGetProperty("description", out _));
        var detail = await Json(await client.GetAsync("/api/v1/projects/one"));
        Assert.Equal(JsonValueKind.Null, detail.GetProperty("description").ValueKind);
        Assert.Equal(JsonValueKind.Null, detail.GetProperty("liveUrl").ValueKind);
        Assert.Equal(JsonValueKind.Null, detail.GetProperty("sourceUrl").ValueKind);
        foreach (var slug in new[] { "hidden", "missing", "Invalid", "bad--slug" })
        {
            var response = await client.GetAsync("/api/v1/projects/" + slug);
            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
            Error(await Json(response), 404);
        }
    }
    [Fact]
    public async Task Missing_profile_and_invalid_content_are_sanitized()
    {
        using var app = new App();
        using var client = app.CreateClient();
        var missing = await client.GetAsync("/api/v1/profile");
        Assert.Equal(HttpStatusCode.ServiceUnavailable, missing.StatusCode);
        Error(await Json(missing), 503);
        await app.Seed(db =>
        {
            db.Profiles.Add(new Profile { Id = 1, DisplayName = "A" });
            db.ProfileLinks.Add(new ProfileLink { Label = "Bad", Url = "http://example.org" });
        });
        var invalid = await client.GetAsync("/api/v1/portfolio");
        Assert.Equal(HttpStatusCode.ServiceUnavailable, invalid.StatusCode);
        Error(await Json(invalid), 503);
    }
    [Theory]
    [InlineData("https://example.org", true)]
    [InlineData("http://example.org", false)]
    [InlineData("https://user:pass@example.org", false)]
    [InlineData("https://example.org\\@evil.org", false)]
    [InlineData("javascript:alert(1)", false)]
    public void Url_validation(string url, bool expected) => Assert.Equal(expected, PublicContent.HttpsUrl(url));
    [Theory]
    [InlineData("valid-slug", true)]
    [InlineData("bad--slug", false)]
    [InlineData("bad\n", false)]
    [InlineData("UPPER", false)]
    public void Slug_validation(string slug, bool expected) => Assert.Equal(expected, PublicContent.ValidSlug(slug));
}

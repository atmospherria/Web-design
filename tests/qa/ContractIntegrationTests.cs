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

// Synthetic data only: the SQL Server provider is replaced before the host starts.
public sealed class ContractIntegrationTests
{
    private sealed class App : WebApplicationFactory<Program>
    {
        private readonly string databaseName = Guid.NewGuid().ToString();

        protected override void ConfigureWebHost(IWebHostBuilder builder) => builder.ConfigureServices(services =>
        {
            services.RemoveAll<DbContextOptions<PortfolioDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<PortfolioDbContext>>();
            services.AddDbContext<PortfolioDbContext>(options => options.UseInMemoryDatabase(databaseName));
        });

        public async Task Seed(Action<PortfolioDbContext> create)
        {
            using var scope = Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<PortfolioDbContext>();
            Assert.Equal("Microsoft.EntityFrameworkCore.InMemory", db.Database.ProviderName);
            create(db);
            await db.SaveChangesAsync();
        }
    }

    private static async Task<JsonElement> GetOk(HttpClient client, string path)
    {
        using var response = await client.GetAsync(path);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>();
    }

    [Fact]
    public async Task Aggregate_and_separate_resources_match_with_null_contact_and_empty_arrays()
    {
        using var app = new App();
        await app.Seed(db => db.Profiles.Add(new Profile { Id = 1, DisplayName = "Synthetic Owner", ContactEmail = null }));
        using var client = app.CreateClient();
        var aggregate = await GetOk(client, "/api/v1/portfolio");
        var profile = await GetOk(client, "/api/v1/profile");
        var skills = await GetOk(client, "/api/v1/skills");
        var experience = await GetOk(client, "/api/v1/experience");
        Assert.Equal(JsonValueKind.Null, aggregate.GetProperty("profile").GetProperty("contactEmail").ValueKind);
        Assert.Equal("Synthetic Owner", aggregate.GetProperty("profile").GetProperty("displayName").GetString());
        Assert.Equal(aggregate.GetProperty("profile").GetRawText(), profile.GetProperty("profile").GetRawText());
        Assert.Equal(aggregate.GetProperty("links").GetRawText(), profile.GetProperty("links").GetRawText());
        Assert.Equal(JsonValueKind.Array, skills.ValueKind);
        Assert.Equal(JsonValueKind.Array, experience.ValueKind);
        Assert.Empty(skills.EnumerateArray());
        Assert.Empty(experience.EnumerateArray());
        Assert.Equal(skills.GetRawText(), aggregate.GetProperty("skills").GetRawText());
        Assert.Equal(experience.GetRawText(), aggregate.GetProperty("experience").GetRawText());
    }

    [Fact]
    public async Task Published_cards_match_details_and_drafts_remain_private()
    {
        using var app = new App();
        await app.Seed(db =>
        {
            db.Projects.Add(new Project { Slug = "demo", Title = "Synthetic demo", Summary = "Example", IsDemo = true, IsPublished = true, SortOrder = 1,
                Technologies = new List<ProjectTechnology> { new() { Name = "Beta", SortOrder = 2 }, new() { Name = "Alpha", SortOrder = 1 } } });
            db.Projects.Add(new Project { Slug = "real", Title = "Synthetic non-demo", Summary = "Example", IsPublished = true, SortOrder = 2,
                Description = "Synthetic description", LiveUrl = "https://example.org/live", SourceUrl = "https://example.org/source" });
            db.Projects.Add(new Project { Slug = "draft", Title = "PRIVATE-DRAFT-MARKER", Summary = "Private", IsPublished = false });
        });
        using var client = app.CreateClient();
        var cards = await GetOk(client, "/api/v1/projects");
        Assert.Equal(JsonValueKind.Array, cards.ValueKind);
        Assert.Equal(2, cards.GetArrayLength());
        Assert.DoesNotContain("PRIVATE-DRAFT-MARKER", cards.GetRawText());
        Assert.True(cards[0].GetProperty("isDemo").GetBoolean());
        Assert.False(cards[1].GetProperty("isDemo").GetBoolean());
        Assert.Equal(new[] { "Alpha", "Beta" }, cards[0].GetProperty("technologies").EnumerateArray().Select(t => t.GetString()).ToArray());
        foreach (var card in cards.EnumerateArray())
        {
            Assert.Equal(JsonValueKind.String, card.GetProperty("slug").ValueKind);
            Assert.Equal(JsonValueKind.String, card.GetProperty("title").ValueKind);
            Assert.Equal(JsonValueKind.String, card.GetProperty("summary").ValueKind);
            Assert.Equal(JsonValueKind.Array, card.GetProperty("technologies").ValueKind);
            Assert.False(card.TryGetProperty("description", out _));
            Assert.False(card.TryGetProperty("liveUrl", out _));
            Assert.False(card.TryGetProperty("sourceUrl", out _));
            var detail = await GetOk(client, "/api/v1/projects/" + card.GetProperty("slug").GetString());
            foreach (var name in new[] { "slug", "title", "summary", "isDemo", "technologies" })
                Assert.Equal(card.GetProperty(name).GetRawText(), detail.GetProperty(name).GetRawText());
        }
        var demo = await GetOk(client, "/api/v1/projects/demo");
        Assert.Equal(JsonValueKind.Null, demo.GetProperty("description").ValueKind);
        Assert.Equal(JsonValueKind.Null, demo.GetProperty("liveUrl").ValueKind);
        Assert.Equal(JsonValueKind.Null, demo.GetProperty("sourceUrl").ValueKind);
        var real = await GetOk(client, "/api/v1/projects/real");
        Assert.Equal("Synthetic description", real.GetProperty("description").GetString());
        Assert.Equal("https://example.org/live", real.GetProperty("liveUrl").GetString());
        Assert.Equal("https://example.org/source", real.GetProperty("sourceUrl").GetString());
        foreach (var slug in new[] { "draft", "missing", "Bad--slug" })
        {
            using var response = await client.GetAsync("/api/v1/projects/" + slug);
            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
            Assert.DoesNotContain("PRIVATE-DRAFT-MARKER", await response.Content.ReadAsStringAsync());
        }
    }

    [Fact]
    public async Task Invalid_public_url_fails_closed_and_draft_does_not_poison_the_list()
    {
        using var app = new App();
        await app.Seed(db =>
        {
            db.Projects.Add(new Project { Slug = "safe", Title = "Safe", Summary = "Example", IsPublished = true });
            db.Projects.Add(new Project { Slug = "draft", Title = "Draft", Summary = "Example", IsPublished = false, LiveUrl = "javascript:alert(1)" });
        });
        using var client = app.CreateClient();
        var list = await GetOk(client, "/api/v1/projects");
        Assert.Single(list.EnumerateArray());
        await app.Seed(db => db.Projects.Add(new Project { Slug = "unsafe", Title = "Unsafe", Summary = "Example", IsPublished = true, LiveUrl = "javascript:alert(1)" }));
        foreach (var path in new[] { "/api/v1/projects", "/api/v1/projects/unsafe" })
        {
            using var response = await client.GetAsync(path);
            Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
            Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
            var body = await response.Content.ReadAsStringAsync();
            Assert.DoesNotContain("javascript:", body);
            Assert.DoesNotContain("Invalid public content", body);
        }
    }
}

using System.Net;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

public sealed class ConfigurationTests
{
    private const string Placeholder = "REPLACE_WITH_AZURE_SQL_CONNECTION_STRING";

    [Fact]
    public void Base_appsettings_uses_the_literal_placeholder()
    {
        using var configuration = LoadBaseConfiguration();
        Assert.True(configuration.GetConnectionString("Portfolio") == Placeholder,
            "The base Portfolio setting must be the literal placeholder.");
    }

    [Fact]
    public void Prefixed_environment_variable_overrides_the_base_Portfolio_setting()
    {
        var prefix = $"PORTFOLIO_TEST_{Guid.NewGuid():N}_";
        var key = $"{prefix}ConnectionStrings__Portfolio";
        const string syntheticValue = "offline-test-override-not-a-connection-string";

        try
        {
            Environment.SetEnvironmentVariable(key, syntheticValue, EnvironmentVariableTarget.Process);

            using var configuration = LoadBaseConfiguration();
            configuration.AddEnvironmentVariables(prefix);

            Assert.Equal(syntheticValue, configuration.GetConnectionString("Portfolio"));
        }
        finally
        {
            Environment.SetEnvironmentVariable(key, null, EnvironmentVariableTarget.Process);
        }
    }

    [Fact]
    public async Task Missing_Portfolio_setting_returns_a_sanitized_503()
    {
        using var factory = new WebApplicationFactory<Program>();
        using var app = factory.WithWebHostBuilder(builder =>
            builder.ConfigureAppConfiguration((_, configuration) => configuration.Sources.Clear()));
        using var client = app.CreateClient();

        // Exercise the real missing-setting guard, not a simulated reader failure.
        var configuration = app.Services.GetRequiredService<IConfiguration>();
        Assert.True(configuration.GetConnectionString("Portfolio") is null,
            "The test host must not have a Portfolio connection string.");

        using var response = await client.GetAsync("/api/v1/profile");
        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
        Assert.Equal("no-store", response.Headers.CacheControl?.ToString());
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);

        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var problem = document.RootElement;
        Assert.Equal(4, problem.EnumerateObject().Count());
        Assert.Equal("about:blank", problem.GetProperty("type").GetString());
        Assert.Equal("Service unavailable", problem.GetProperty("title").GetString());
        Assert.Equal(503, problem.GetProperty("status").GetInt32());
        Assert.False(string.IsNullOrWhiteSpace(problem.GetProperty("traceId").GetString()));
    }

    private static ConfigurationManager LoadBaseConfiguration()
    {
        var configuration = new ConfigurationManager();
        configuration.SetBasePath(AppContext.BaseDirectory);
        configuration.AddJsonFile("TestData/backend/appsettings.json", optional: false, reloadOnChange: false);
        return configuration;
    }
}

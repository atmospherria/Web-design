using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Metadata;
using Portfolio.Api;
using Xunit;

public sealed class ContentValidationTests
{
    // Inspect the SQL Server design-time model only: no connection or SQL execution.
    [Fact]
    public void Sql_server_model_has_baseline_check_constraints()
    {
        var options = new DbContextOptionsBuilder<PortfolioDbContext>()
            .UseSqlServer("Server=unused;Database=unused;Integrated Security=true;TrustServerCertificate=true")
            .Options;
        using var db = new PortfolioDbContext(options);
        var model = db.GetService<IDesignTimeModel>().Model;
        var dates = model.FindEntityType(typeof(Experience))!.GetCheckConstraints()
            .Single(c => c.Name == "CK_Experience_Dates");
        var description = model.FindEntityType(typeof(Project))!.GetCheckConstraints()
            .Single(c => c.Name == "CK_Project_Description_Length");
        Assert.Equal("[EndDate] IS NULL OR [EndDate] >= [StartDate]", dates.Sql);
        Assert.Equal("[Description] IS NULL OR DATALENGTH([Description]) <= 20000", description.Sql);
    }

    [Theory]
    [InlineData(null, true)]
    [InlineData("name+tag@example.org", true)]
    [InlineData("USER@example.COM", true)]
    [InlineData("name@localhost", false)]
    [InlineData("\"name\"@example.org", false)]
    [InlineData("ü@example.org", false)]
    [InlineData("name@[127.0.0.1]", false)]
    [InlineData("name@example.org\n", false)]
    [InlineData(" name@example.org", false)]
    [InlineData("name@example.c", false)]
    [InlineData("name@example.org?subject=hello", false)]
    public void Email_intersects_frontend_policy_and_mail_parser(string? value, bool expected) =>
        Assert.Equal(expected, PublicContent.Email(value));

    [Fact]
    public void Email_maximum_length_is_254_utf16_units()
    {
        var domain = new string('b', 63) + "." + new string('c', 63) + "." + new string('d', 57) + ".org";
        var suffix = "@" + domain;
        Assert.True(PublicContent.Email(new string('a', 64) + suffix));
        Assert.False(PublicContent.Email(new string('a', 65) + suffix));
    }

    private static PortfolioDbContext NewContext() => new(
        new DbContextOptionsBuilder<PortfolioDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);

    public static IEnumerable<object?[]> Descriptions()
    {
        yield return new object?[] { null, true };
        yield return new object?[] { "", false };
        yield return new object?[] { "   ", false };
        yield return new object?[] { new string('a', 10000), true };
        yield return new object?[] { new string('a', 10001), false };
        yield return new object?[] { "a" + new string(' ', 9999), true };
        yield return new object?[] { "a" + new string(' ', 10000), false };
        yield return new object?[] { string.Concat(Enumerable.Repeat("😀", 5000)), true };
        yield return new object?[] { string.Concat(Enumerable.Repeat("😀", 5000)) + "a", false };
    }

    [Theory]
    [MemberData(nameof(Descriptions))]
    public async Task Both_project_reads_validate_description(string? description, bool valid)
    {
        using var db = NewContext();
        db.Projects.Add(new Project { Slug = "demo", Title = "Demo", Summary = "Summary", IsPublished = true, Description = description });
        await db.SaveChangesAsync();
        var reader = new PortfolioReader(db);
        if (valid)
        {
            Assert.Single(await reader.Projects(CancellationToken.None));
            Assert.Equal(description, (await reader.Project("demo", CancellationToken.None))!.Description);
        }
        else
        {
            await Assert.ThrowsAsync<InvalidPublicContentException>(() => reader.Projects(CancellationToken.None));
            await Assert.ThrowsAsync<InvalidPublicContentException>(() => reader.Project("demo", CancellationToken.None));
        }
    }

    [Theory]
    [InlineData(null, true)]
    [InlineData("2024-01-01", true)]
    [InlineData("2024-01-02", true)]
    [InlineData("2023-12-31", false)]
    public async Task Experience_reader_requires_ordered_dates(string? end, bool valid)
    {
        using var db = NewContext();
        db.Experiences.Add(new Experience { Company = "Co", RoleTitle = "Role", Summary = "Work",
            StartDate = new DateOnly(2024, 1, 1), EndDate = end is null ? null : DateOnly.ParseExact(end, "yyyy-MM-dd") });
        await db.SaveChangesAsync();
        var reader = new PortfolioReader(db);
        if (valid) Assert.Single(await reader.Experience(CancellationToken.None));
        else await Assert.ThrowsAsync<InvalidPublicContentException>(() => reader.Experience(CancellationToken.None));
    }
}

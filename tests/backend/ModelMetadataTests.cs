using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Metadata;
using Portfolio.Api;
using Xunit;

public sealed class ModelMetadataTests
{
    private static PortfolioDbContext CreateContext()
    {
        // Model construction needs a provider, but does not open a connection.
        var options = new DbContextOptionsBuilder<PortfolioDbContext>()
            .UseSqlServer("Server=localhost;Database=ModelMetadataOnly;Trusted_Connection=True;TrustServerCertificate=True")
            .Options;
        return new PortfolioDbContext(options);
    }

    [Fact]
    public void Project_slug_check_matches_baseline_sql()
    {
        using var db = CreateContext();
        var model = db.GetService<IDesignTimeModel>().Model;
        var project = model.FindEntityType(typeof(Project))!;
        Assert.Equal("Project", project.GetTableName());
        Assert.Equal("portfolio_demo", project.GetSchema());

        var check = Assert.Single(project.GetCheckConstraints(), c => c.Name == "CK_Project_Slug_Canonical");
        const string expected = "DATALENGTH([Slug]) BETWEEN 1 AND 120 " +
            "AND DATALENGTH([Slug]) = LEN([Slug]) " +
            "AND [Slug] COLLATE Latin1_General_100_BIN2 NOT LIKE '%[^a-z0-9-]%' " +
            "AND LEFT([Slug], 1) COLLATE Latin1_General_100_BIN2 LIKE '[a-z0-9]' " +
            "AND RIGHT([Slug], 1) COLLATE Latin1_General_100_BIN2 LIKE '[a-z0-9]' " +
            "AND [Slug] COLLATE Latin1_General_100_BIN2 NOT LIKE '%--%'";
        Assert.Equal(expected, string.Join(" ", check.Sql.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries)));
    }

    [Fact]
    public void Ordering_indexes_match_baseline_names_columns_and_directions()
    {
        using var db = CreateContext();
        var model = db.GetService<IDesignTimeModel>().Model;
        AssertIndex<ProfileLink>(model, "ProfileLink", "IX_ProfileLink_SortOrder_Id",
            new[] { "SortOrder", "Id" }, new[] { false, false });
        AssertIndex<Skill>(model, "Skill", "IX_Skill_SortOrder_Id",
            new[] { "SortOrder", "Id" }, new[] { false, false });
        AssertIndex<Experience>(model, "Experience", "IX_Experience_StartDate_Id",
            new[] { "StartDate", "Id" }, new[] { true, true });
        AssertIndex<Project>(model, "Project", "IX_Project_IsPublished_SortOrder_Id",
            new[] { "IsPublished", "SortOrder", "Id" }, new[] { false, false, false });
    }

    private static void AssertIndex<TEntity>(IModel model, string table, string name, string[] properties, bool[] descending)
    {
        var entity = model.FindEntityType(typeof(TEntity))!;
        Assert.Equal(table, entity.GetTableName());
        Assert.Equal("portfolio_demo", entity.GetSchema());
        var index = Assert.Single(entity.GetIndexes(), i => i.GetDatabaseName() == name);
        Assert.False(index.IsUnique);
        Assert.Equal(properties, index.Properties.Select(p => p.Name).ToArray());
        var actualDescending = index.IsDescending == null
            ? new bool[properties.Length]
            : index.IsDescending.Count == 0
                ? Enumerable.Repeat(true, properties.Length).ToArray()
                : index.IsDescending.ToArray();
        Assert.Equal(descending, actualDescending);
    }
}

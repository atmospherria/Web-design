using Microsoft.EntityFrameworkCore;

namespace Portfolio.Api;

public sealed class PortfolioDbContext(DbContextOptions<PortfolioDbContext> options) : DbContext(options)
{
    public DbSet<Profile> Profiles => Set<Profile>();
    public DbSet<ProfileLink> ProfileLinks => Set<ProfileLink>();
    public DbSet<Skill> Skills => Set<Skill>();
    public DbSet<Experience> Experiences => Set<Experience>();
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<ProjectTechnology> ProjectTechnologies => Set<ProjectTechnology>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.HasDefaultSchema("portfolio_demo");
        model.Entity<Profile>(e =>
        {
            e.ToTable("Profile", t => t.HasCheckConstraint("CK_Profile_Id", "[Id] = 1"));
            e.HasKey(x => x.Id); e.Property(x => x.Id).ValueGeneratedNever();
            e.Property(x => x.DisplayName).HasMaxLength(100).IsRequired();
            e.Property(x => x.Headline).HasMaxLength(150);
            e.Property(x => x.Bio).HasMaxLength(2000);
            e.Property(x => x.ContactEmail).HasMaxLength(254);
        });
        model.Entity<ProfileLink>(e =>
        {
            e.ToTable("ProfileLink"); e.HasKey(x => x.Id);
            e.Property(x => x.Label).HasMaxLength(50).IsRequired();
            e.Property(x => x.Url).HasMaxLength(2048).IsRequired();
            e.HasIndex(x => new { x.SortOrder, x.Id }).HasDatabaseName("IX_ProfileLink_SortOrder_Id");
        });
        model.Entity<Skill>(e =>
        {
            e.ToTable("Skill"); e.HasKey(x => x.Id);
            e.Property(x => x.Name).HasMaxLength(80).IsRequired();
            e.Property(x => x.Category).HasMaxLength(80).IsRequired();
            e.HasIndex(x => x.Name).IsUnique();
            e.HasIndex(x => new { x.SortOrder, x.Id }).HasDatabaseName("IX_Skill_SortOrder_Id");
        });
        model.Entity<Experience>(e =>
        {
            e.ToTable("Experience", t => t.HasCheckConstraint("CK_Experience_Dates", "[EndDate] IS NULL OR [EndDate] >= [StartDate]")); e.HasKey(x => x.Id);
            e.Property(x => x.Company).HasMaxLength(150).IsRequired();
            e.Property(x => x.RoleTitle).HasMaxLength(150).IsRequired();
            e.Property(x => x.Summary).HasMaxLength(1000).IsRequired();
            e.Property(x => x.StartDate).HasColumnType("date");
            e.Property(x => x.EndDate).HasColumnType("date");
            e.HasIndex(x => new { x.StartDate, x.Id }).HasDatabaseName("IX_Experience_StartDate_Id").IsDescending(true, true);
        });
        model.Entity<Project>(e =>
        {
            e.ToTable("Project", t =>
            {
                t.HasCheckConstraint("CK_Project_Description_Length", "[Description] IS NULL OR DATALENGTH([Description]) <= 20000");
                t.HasCheckConstraint("CK_Project_Slug_Canonical", """
                    DATALENGTH([Slug]) BETWEEN 1 AND 120
                    AND DATALENGTH([Slug]) = LEN([Slug])
                    AND [Slug] COLLATE Latin1_General_100_BIN2 NOT LIKE '%[^a-z0-9-]%'
                    AND LEFT([Slug], 1) COLLATE Latin1_General_100_BIN2 LIKE '[a-z0-9]'
                    AND RIGHT([Slug], 1) COLLATE Latin1_General_100_BIN2 LIKE '[a-z0-9]'
                    AND [Slug] COLLATE Latin1_General_100_BIN2 NOT LIKE '%--%'
                    """);
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Slug).IsUnicode(false).HasMaxLength(120).IsRequired();
            e.HasIndex(x => x.Slug).IsUnique();
            e.Property(x => x.Title).HasMaxLength(150).IsRequired();
            e.Property(x => x.Summary).HasMaxLength(300).IsRequired();
            e.Property(x => x.Description).HasColumnType("nvarchar(max)");
            e.Property(x => x.LiveUrl).HasMaxLength(2048);
            e.Property(x => x.SourceUrl).HasMaxLength(2048);
            e.Property(x => x.IsPublished).HasDefaultValue(false);
            e.HasIndex(x => new { x.IsPublished, x.SortOrder, x.Id }).HasDatabaseName("IX_Project_IsPublished_SortOrder_Id");
        });
        model.Entity<ProjectTechnology>(e =>
        {
            e.ToTable("ProjectTechnology"); e.HasKey(x => new { x.ProjectId, x.Name });
            e.Property(x => x.Name).HasMaxLength(80).IsRequired();
            e.HasOne(x => x.Project).WithMany(x => x.Technologies).HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.Cascade);
        });
    }
}

public sealed class Profile
{
    public int Id { get; set; }
    public string DisplayName { get; set; } = null!;
    public string? Headline { get; set; }
    public string? Bio { get; set; }
    public string? ContactEmail { get; set; }
}
public sealed class ProfileLink
{
    public int Id { get; set; }
    public string Label { get; set; } = null!;
    public string Url { get; set; } = null!;
    public int SortOrder { get; set; }
}
public sealed class Skill
{
    public int Id { get; set; }
    public string Name { get; set; } = null!;
    public string Category { get; set; } = null!;
    public int SortOrder { get; set; }
}
public sealed class Experience
{
    public int Id { get; set; }
    public string Company { get; set; } = null!;
    public string RoleTitle { get; set; } = null!;
    public string Summary { get; set; } = null!;
    public DateOnly StartDate { get; set; }
    public DateOnly? EndDate { get; set; }
}
public sealed class Project
{
    public int Id { get; set; }
    public string Slug { get; set; } = null!;
    public string Title { get; set; } = null!;
    public string Summary { get; set; } = null!;
    public string? Description { get; set; }
    public string? LiveUrl { get; set; }
    public string? SourceUrl { get; set; }
    public bool IsDemo { get; set; }
    public bool IsPublished { get; set; }
    public int SortOrder { get; set; }
    public ICollection<ProjectTechnology> Technologies { get; set; } = new List<ProjectTechnology>();
}
public sealed class ProjectTechnology
{
    public int ProjectId { get; set; }
    public Project Project { get; set; } = null!;
    public string Name { get; set; } = null!;
    public int SortOrder { get; set; }
}

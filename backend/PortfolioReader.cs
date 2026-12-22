using System.Net.Mail;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;

namespace Portfolio.Api;

public sealed class InvalidPublicContentException : InvalidOperationException
{
    public InvalidPublicContentException() : base("Invalid public content.") { }
}

public static partial class PublicContent
{
    [GeneratedRegex("\\A[a-z0-9]+(?:-[a-z0-9]+)*\\z", RegexOptions.CultureInvariant)]
    private static partial Regex SlugPattern();
    [GeneratedRegex(@"\A[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,}\z", RegexOptions.CultureInvariant)]
    private static partial Regex EmailPattern();
    public static bool ValidSlug(string? value) => value is { Length: > 0 and <= 120 } && SlugPattern().IsMatch(value);
    public static bool HttpsUrl(string? value) => value is { Length: > 0 and <= 2048 }
        && value == value.Trim() && !value.Any(char.IsControl) && !value.Contains('\\')
        && Uri.TryCreate(value, UriKind.Absolute, out var uri)
        && uri.Scheme == Uri.UriSchemeHttps && !string.IsNullOrEmpty(uri.Host) && string.IsNullOrEmpty(uri.UserInfo);
    public static bool Required(string? value, int max) => !string.IsNullOrWhiteSpace(value) && value.Length <= max;
    public static bool Optional(string? value, int max) => value is null || Required(value, max);
    public static bool Email(string? value)
    {
        if (value is null) return true;
        if (!Required(value, 254) || value != value.Trim() || value.Any(char.IsControl) || !EmailPattern().IsMatch(value)) return false;
        return MailAddress.TryCreate(value, out var address) && address.Address == value;
    }
    public static void Require(bool valid)
    {
        if (!valid) throw new InvalidPublicContentException();
    }
}

public sealed record ProfileDto(string DisplayName, string? Headline, string? Bio, string? ContactEmail);
public sealed record LinkDto(string Label, string Url);
public sealed record ProfileResponse(ProfileDto Profile, IReadOnlyList<LinkDto> Links);
public sealed record SkillDto(int Id, string Name, string Category);
public sealed record ExperienceDto(int Id, string Company, string RoleTitle, string Summary, DateOnly StartDate, DateOnly? EndDate);
public sealed record PortfolioResponse(ProfileDto Profile, IReadOnlyList<LinkDto> Links, IReadOnlyList<SkillDto> Skills, IReadOnlyList<ExperienceDto> Experience);
public sealed record ProjectDto(string Slug, string Title, string Summary, bool IsDemo, IReadOnlyList<string> Technologies);
public sealed record ProjectDetailDto(string Slug, string Title, string Summary, bool IsDemo, IReadOnlyList<string> Technologies, string? Description, string? LiveUrl, string? SourceUrl);

public sealed class PortfolioReader(PortfolioDbContext db)
{
    public async Task<ProfileResponse> Profile(CancellationToken ct)
    {
        var profile = await db.Profiles.AsNoTracking().SingleOrDefaultAsync(x => x.Id == 1, ct);
        PublicContent.Require(profile is not null);
        var p = profile!;
        PublicContent.Require(PublicContent.Required(p.DisplayName, 100) && PublicContent.Optional(p.Headline, 150)
            && PublicContent.Optional(p.Bio, 2000) && PublicContent.Email(p.ContactEmail));
        var links = await db.ProfileLinks.AsNoTracking().OrderBy(x => x.SortOrder).ThenBy(x => x.Id).ToListAsync(ct);
        PublicContent.Require(links.All(x => PublicContent.Required(x.Label, 50) && PublicContent.HttpsUrl(x.Url)));
        return new(new(p.DisplayName, p.Headline, p.Bio, p.ContactEmail), links.Select(x => new LinkDto(x.Label, x.Url)).ToArray());
    }
    public async Task<IReadOnlyList<SkillDto>> Skills(CancellationToken ct)
    {
        var rows = await db.Skills.AsNoTracking().OrderBy(x => x.SortOrder).ThenBy(x => x.Id).ToListAsync(ct);
        PublicContent.Require(rows.All(x => x.Id > 0 && PublicContent.Required(x.Name, 80) && PublicContent.Required(x.Category, 80)));
        return rows.Select(x => new SkillDto(x.Id, x.Name, x.Category)).ToArray();
    }
    public async Task<IReadOnlyList<ExperienceDto>> Experience(CancellationToken ct)
    {
        var rows = await db.Experiences.AsNoTracking().OrderByDescending(x => x.StartDate).ThenByDescending(x => x.Id).ToListAsync(ct);
        PublicContent.Require(rows.All(x => x.Id > 0 && PublicContent.Required(x.Company, 150) && PublicContent.Required(x.RoleTitle, 150)
            && PublicContent.Required(x.Summary, 1000) && x.StartDate != default && (x.EndDate is null || x.EndDate >= x.StartDate)));
        return rows.Select(x => new ExperienceDto(x.Id, x.Company, x.RoleTitle, x.Summary, x.StartDate, x.EndDate)).ToArray();
    }
    public async Task<PortfolioResponse> Portfolio(CancellationToken ct)
    {
        var p = await Profile(ct);
        var skills = await Skills(ct);
        var experience = await Experience(ct);
        return new(p.Profile, p.Links, skills, experience);
    }
    public async Task<IReadOnlyList<ProjectDto>> Projects(CancellationToken ct)
    {
        var rows = await db.Projects.AsNoTracking().Where(x => x.IsPublished).Include(x => x.Technologies)
            .OrderBy(x => x.SortOrder).ThenBy(x => x.Id).ToListAsync(ct);
        return rows.Select(x => { ValidateProject(x); return ToProject(x); }).ToArray();
    }
    public async Task<ProjectDetailDto?> Project(string slug, CancellationToken ct)
    {
        var x = await db.Projects.AsNoTracking().Include(x => x.Technologies)
            .SingleOrDefaultAsync(x => x.IsPublished && x.Slug == slug, ct);
        if (x is null) return null;
        ValidateProject(x);
        if (!string.Equals(x.Slug, slug, StringComparison.Ordinal)) return null;
        var p = ToProject(x);
        return new(p.Slug, p.Title, p.Summary, p.IsDemo, p.Technologies, x.Description, x.LiveUrl, x.SourceUrl);
    }
    private static void ValidateProject(Project x)
    {
        PublicContent.Require(PublicContent.ValidSlug(x.Slug) && PublicContent.Required(x.Title, 150)
            && PublicContent.Required(x.Summary, 300) && PublicContent.Optional(x.Description, 10000)
            && (x.LiveUrl is null || PublicContent.HttpsUrl(x.LiveUrl)) && (x.SourceUrl is null || PublicContent.HttpsUrl(x.SourceUrl))
            && x.Technologies.All(t => PublicContent.Required(t.Name, 80)));
    }
    private static ProjectDto ToProject(Project x) => new(x.Slug, x.Title, x.Summary, x.IsDemo,
        x.Technologies.OrderBy(t => t.SortOrder).ThenBy(t => t.Name, StringComparer.Ordinal).Select(t => t.Name).ToArray());
}

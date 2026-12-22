# Portfolio API

ASP.NET Core 10 and EF Core 10 SQL Server. Configure `ConnectionStrings__Portfolio` externally with a least-privilege SQL Server connection string; do not commit credentials. No data, database connection, migration, or deployment is performed at startup. An absent, unreachable, or incompatible database produces a sanitized 503 on queries. No migrations or snapshot are included; the model alone does not create or verify a schema. The EF migrations history table is configured as `portfolio_demo.__EFMigrationsHistory`. Schema provisioning and any migration generation, review, and application require separate authorization.

From the repository root, with the .NET 10 SDK and package restore available:

```sh
dotnet restore tests/backend/Portfolio.Tests.csproj
dotnet build backend/Portfolio.Api.csproj
dotnet test tests/backend/Portfolio.Tests.csproj
```

In-memory reader tests do not connect to SQL Server or execute SQL; one offline test inspects SQL Server design-time model constraint metadata without connecting. These tests do not verify actual SQL Server constraint enforcement, collation, schema, migrations, or provider behavior; relational integration validation requires separate authorization. To run the API once an independently provisioned database and connection string are available, use `dotnet run --project backend/Portfolio.Api.csproj`; requests will query the configured database.

The accepted slug format is lowercase ASCII alphanumeric groups separated by single hyphens (maximum 120 characters). Required text must be nonblank; optional public text must be null or nonblank. Links and project URLs must be absolute HTTPS URLs without credentials. Experience dates must be ordered. Malformed public records cause 503, rather than exposing partial output. Sort order is stable; experience is newest first.

Public email may be null. A non-null email must be at most 254 UTF-16 code units, contain no whitespace or controls, match the frontend `safeEmail` ASCII pattern (local characters `A-Z`, `a-z`, `0-9`, and ``.!#$%&'*+/=?^_`{|}~-``; domain matching the frontend pattern with a final dot followed by at least two ASCII letters), and pass .NET `MailAddress` parsing with the address exactly unchanged. This is a deliberately restricted intersection, not full RFC validation or mailbox verification. Valid quoted local parts, Unicode/EAI, domain literals, and single-label domains are unsupported and cause a sanitized 503 if present rather than silently hiding contact. The frontend regex alone may accept malformed values the backend rejects. Project descriptions may be null or nonblank and must not exceed 10,000 UTF-16 code units, counting trailing spaces and each surrogate pair as two units; blank or overly long descriptions cause a sanitized 503. SQL Server model constraints apply only when the schema is independently provisioned; do not assume an existing database has been updated.

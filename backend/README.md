# Portfolio API

ASP.NET Core 10 and EF Core 10 SQL Server. Configure `ConnectionStrings__Portfolio` externally with a least-privilege SQL Server connection string; do not commit credentials. No data, database connection, migration, or deployment is performed at startup. An absent, unreachable, or incompatible database produces a sanitized 503 on queries. No migrations or snapshot are included; the model alone does not create or verify a schema. The EF migrations history table is configured as `portfolio_demo.__EFMigrationsHistory`. Schema provisioning and any migration generation, review, and application require separate authorization.

From the repository root, with the .NET 10 SDK and package restore available:

```sh
dotnet restore tests/backend/Portfolio.Tests.csproj
dotnet build backend/Portfolio.Api.csproj
dotnet test tests/backend/Portfolio.Tests.csproj
```

Tests replace SQL Server with EF's in-memory provider; they do not connect to SQL Server, execute SQL, or validate SQL Server-specific mapping, constraints, collation, migrations, or behavior. Relational integration validation must be separately authorized. To run the API once an independently provisioned database and connection string are available, use `dotnet run --project backend/Portfolio.Api.csproj`; requests will query the configured database.

The accepted slug format is lowercase ASCII alphanumeric groups separated by single hyphens (maximum 120 characters). Required text must be nonblank; optional public text must be null or nonblank. Links and project URLs must be absolute HTTPS URLs without credentials. Experience dates must be ordered. Malformed public records cause 503, rather than exposing partial output. Sort order is stable; experience is newest first.

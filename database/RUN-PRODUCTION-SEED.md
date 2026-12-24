# Production Seed Run Instructions

## Overview

`production-seed.sql` updates Profile Id=1 and inserts Skills and Experience data for the portfolio owner. It is idempotent, transactional, and preserves unrelated existing rows. It does **not** delete, drop, or truncate any data.

**IMPORTANT**: This script does **not** execute automatically. An authorized operator must review all values, verify the target environment, and manually run the script after explicit approval.

## Target Environment

- **Intended server**: `webdesign.database.windows.net` (operator verifies endpoint independently using Azure portal or connection metadata)
- **Database**: `web_design`
- **Schema**: `portfolio_demo`
- **Authentication**: Operator connects using secrets stored outside Git

## Prerequisites

Before running this script, the operator must:

1. **Verify the target database**:
   - Confirm the server endpoint is `webdesign.database.windows.net`
   - Confirm the database name is `web_design`
   - Confirm `DB_ID() > 4` (not a system database)
   - Verify the `portfolio_demo` schema exists

2. **Verify permissions**:
   - Database `VIEW DEFINITION` permission is required
   - `UPDATE` permission on `portfolio_demo.Profile`
   - `INSERT` and `UPDATE` permissions on `portfolio_demo.Skill` and `portfolio_demo.Experience`
   - No active caller transaction (script will reject if `@@TRANCOUNT > 0`)

3. **Verify existing data**:
   - Profile Id=1 must exist (script will abort if missing)
   - Review existing Profile.DisplayName (script preserves it verbatim)
   - Review existing Skills and Experience (script merges/updates based on unique keys)

4. **Backup and recovery**:
   - Ensure a recent backup exists
   - Verify recovery plan and rollback strategy
   - Test restore procedure if not already verified

5. **Review values**:
   - Open `production-seed.sql` and review all data values:
     - Profile: Headline, Bio, ContactEmail
     - Skills: 39 skills with exact names, categories, and sort orders 1-39
     - Experience: 3 roles with company, title, summary, start/end dates
   - Confirm all values match owner's factual confirmations

6. **Obtain explicit approval**:
   - Owner's factual confirmations are **not** execution approval
   - Operator must obtain separate explicit approval to execute
   - Approval must be documented outside this repository

## Safety Features

The script includes multiple safety checks:

- **Fail-closed confirmation**: Both `@ExpectedDatabase` and `@ConfirmProductionSeed` must be explicitly set
- **Database name verification**: Binary collation and byte-length matching
- **System database protection**: Rejects `DB_ID() <= 4`
- **Transaction isolation**: Rejects active caller transactions, uses `XACT_ABORT ON`
- **Metadata visibility**: Requires `VIEW DEFINITION` permission
- **Object existence**: Verifies all target tables exist and are user tables
- **Column validation**: Verifies expected columns match baseline schema
- **Security policy detection**: Rejects row-level security predicates (can mask rows)
- **Trigger detection**: Rejects all DML triggers (including disabled)
- **Profile existence**: Aborts if Profile Id=1 does not exist
- **Concurrency protection**: Uses `UPDLOCK`, `HOLDLOCK` for safe merges
- **Transactional rollback**: `TRY/CATCH` with automatic rollback on error

## How to Run

1. **Connect to the target database**:
   ```
   Server: webdesign.database.windows.net
   Database: web_design
   Authentication: Use secrets stored outside Git
   ```

2. **Open `production-seed.sql` in a SQL client** (e.g., Azure Data Studio, SQL Server Management Studio, or `sqlcmd`)

3. **Edit the confirmation variables** (lines 18-19):
   ```sql
   DECLARE @ExpectedDatabase sysname = N'web_design';  -- Change from NULL
   DECLARE @ConfirmProductionSeed bit = 1;             -- Change from 0
   ```

4. **Review the entire script** one final time

5. **Execute the script** in a dedicated session with no active transaction

6. **Verify the output**:
   - Script should print: `Production seed completed successfully.`
   - Verify counts:
     - `Profile updates: 1`
     - `Skills present: 39 (expected 39)`
     - `Experience records present: 3 (expected 3)`

7. **Verify the data** using `database/verify.sql` or manual queries:
   ```sql
   SELECT * FROM [portfolio_demo].[Profile] WHERE [Id] = 1;
   SELECT COUNT(*) FROM [portfolio_demo].[Skill];
   SELECT COUNT(*) FROM [portfolio_demo].[Experience];
   ```

## What the Script Does

### Profile Update (Id=1)
- **Preserves**: `DisplayName` (unchanged per owner instruction)
- **Updates**:
  - `Headline`: `'Full-stack Software Engineer · ASP.NET Core and Creatio CRM'`
  - `Bio`: `'Full-stack software engineer with experience in ASP.NET Core, Creatio CRM, and microservices. I build web applications and automate business processes. I hold a master's degree in Software Engineering from National Aviation University.'`
  - `ContactEmail`: `'tnstp35@gmail.com'`

### Skills Insert/Update (39 skills)
- **Match key**: `Name` (unique index)
- **Idempotent**: Updates `Category` and `SortOrder` if skill already exists
- **Categories**:
  - Languages & Markup (8 skills, sort orders 1-8)
  - Frameworks & Libraries (13 skills, sort orders 9-21)
  - Databases (3 skills, sort orders 22-24)
  - Platforms & Tools (9 skills, sort orders 25-33)
  - Architecture & Practices (6 skills, sort orders 34-39)

### Experience Insert/Update (3 roles)
- **Match key**: `Company` + `StartDate` (stable composite key)
- **Idempotent**: Updates `RoleTitle`, `Summary`, `EndDate` if role already exists
- **Roles**:
  1. EPAM Systems | Full Stack Developer | 2022-05-01 to present (NULL end date)
  2. ITExpert | Full-stack CRM Developer | 2021-07-01 to 2022-02-01
  3. BanzaIT (TSI) | CRM Developer | 2019-03-01 to 2021-05-01

## Idempotency

The script is idempotent and can be run multiple times safely:
- Profile update always sets the same values for Id=1
- Skills use `MERGE` with `Name` as the unique key
- Experience uses `MERGE` with `Company` + `StartDate` as the composite key
- No data is deleted or truncated
- Unrelated existing rows are preserved

## Error Handling

If the script fails:
1. Transaction is automatically rolled back
2. No partial changes are committed
3. Review the error message (error numbers 51050-51059)
4. Investigate the cause before retrying
5. Do not force changes or modify the script without review

## Post-Execution

After successful execution:
1. Verify data using `database/verify.sql`
2. Test the backend API endpoints:
   - `GET /api/portfolio` (should return updated profile, skills, experience)
   - `GET /api/portfolio/profile` (should return updated profile)
   - `GET /api/portfolio/skills` (should return 39 skills)
   - `GET /api/portfolio/experience` (should return 3 roles)
3. Review frontend display for correctness
4. Document execution date, operator, and verification results

## Notes

- **No ProfileLink changes**: Script does not modify ProfileLinks (none supplied by owner)
- **No Project/ProjectTechnology changes**: Script does not touch these tables per instructions
- **DisplayName preserved**: Existing Profile.DisplayName remains unchanged
- **Unicode literals**: All string values use `N''` prefix for proper Unicode storage
- **Date format**: Uses ISO 8601 `YYYY-MM-DD` format for unambiguous parsing
- **NULL end dates**: Current role (EPAM Systems) has NULL EndDate per owner confirmation

## Security

- **No credentials in Git**: Connection strings and secrets must be managed outside this repository
- **No credential exposure**: Script does not log or expose any credentials
- **Operator verification**: Operator independently verifies server endpoint using Azure portal
- **Fail-closed**: Script refuses execution by default until explicitly confirmed

## Support

For questions or issues:
1. Review `database/README.md` for baseline context
2. Review `database/schema.sql` for table definitions
3. Review `backend/PortfolioReader.cs` for validation rules
4. Contact the repository owner or database administrator

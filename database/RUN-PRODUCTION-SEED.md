# Production Seed Run Instructions

## Overview

`production-seed.sql` updates Profile Id=1 and inserts Skills and Experience data for the portfolio owner. It is idempotent, transactional, and preserves unrelated existing rows. It does **not** delete, drop, or truncate any data.

**IMPORTANT**: This script does **not** execute automatically. An authorized operator must review all values, verify the target environment, and manually run the script after explicit approval.

## Target Environment

- **Server**: `webdesign.database.windows.net`
- **Database**: `web_design`
- **Schema**: `portfolio_demo`
- **Authentication**: Operator connects using secrets stored outside Git

## Prerequisites

Before running this script, the operator must:

1. **Verify the target database**:
   - Confirm server endpoint is `webdesign.database.windows.net` using Azure portal
   - Confirm database name is `web_design`
   - Confirm `DB_ID() > 4` (not a system database)
   - Verify `portfolio_demo` schema exists

2. **Verify permissions**:
   - `VIEW DEFINITION` permission on database
   - `SELECT` permission on `portfolio_demo.Profile`, `portfolio_demo.Skill`, `portfolio_demo.Experience`
   - `UPDATE` permission on `portfolio_demo.Profile`
   - `INSERT` and `UPDATE` permissions on `portfolio_demo.Skill` and `portfolio_demo.Experience`
   - No active caller transaction (`@@TRANCOUNT = 0`)

3. **Verify existing data**:
   - Profile Id=1 must exist (script will abort if missing)
   - Review existing Profile.DisplayName (script preserves it)
   - Review existing Skills and Experience (script merges based on unique keys)

4. **Backup and recovery**:
   - Ensure recent backup exists
   - Verify recovery plan and rollback strategy

5. **Review values**:
   - Open `production-seed.sql` and review all data values:
     - Profile: Headline, Bio, ContactEmail
     - Skills: 39 skills with exact names, categories, and sort orders
     - Experience: 3 roles with company, title, summary, start/end dates
   - Confirm all values match owner's factual confirmations

6. **Run preflight checks** (if `database/preflight.sql` exists):
   - Execute preflight validation script
   - Review output for warnings or blockers

7. **Obtain explicit approval**:
   - Owner's factual confirmations are **not** execution approval
   - Operator must obtain separate explicit approval to execute
   - Document approval outside this repository

## Safety Features

The script includes multiple safety checks:

- **Fail-closed confirmation**: Both `@ExpectedDatabase` and `@ConfirmProductionSeed` must be explicitly set
- **Database name verification**: Binary collation and byte-length matching
- **System database protection**: Rejects `DB_ID() <= 4`
- **Transaction isolation**: Rejects active caller transactions, uses `XACT_ABORT ON`
- **Object and column validation**: Verifies target tables and columns exist
- **Security policy detection**: Rejects row-level security predicates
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

2. **Open `production-seed.sql`** in a SQL client (Azure Data Studio, SSMS, or `sqlcmd`)

3. **Edit the confirmation variables** (lines 18-19):
   ```sql
   DECLARE @ExpectedDatabase sysname = N'web_design';  -- Change from NULL
   DECLARE @ConfirmProductionSeed bit = 1;             -- Change from 0
   ```

4. **Review the entire script** one final time

5. **Execute the script** in a dedicated session with no active transaction

6. **Verify the output**:
   - Script should print: `Production seed completed successfully.`
   - Review printed counts for Profile updates, Skills, and Experience records

## What the Script Does

### Profile Update (Id=1)
- **Preserves**: `DisplayName`
- **Updates**: `Headline`, `Bio`, `ContactEmail`

### Skills Insert/Update (39 skills)
- **Match key**: `Name` (unique index)
- **Idempotent**: Updates `Category` and `SortOrder` if skill already exists
- **Categories**: Languages & Markup (8), Frameworks & Libraries (13), Databases (3), Platforms & Tools (9), Architecture & Practices (6)

### Experience Insert/Update (3 roles)
- **Match key**: `Company` + `StartDate`
- **Idempotent**: Updates `RoleTitle`, `Summary`, `EndDate` if role already exists
- **Roles**: EPAM Systems (2022-05-01 to present), ITExpert (2021-07-01 to 2022-02-01), BanzaIT (2019-03-01 to 2021-05-01)

## Verification

After successful execution:

1. **Verify scoped data** (the specific rows inserted/updated):
   ```sql
   -- Verify Profile Id=1
   SELECT * FROM [portfolio_demo].[Profile] WHERE [Id] = 1;
   
   -- Verify specific skills inserted by seed
   SELECT * FROM [portfolio_demo].[Skill] 
   WHERE [Name] IN (N'C#', N'JavaScript', N'TypeScript') -- sample
   ORDER BY [SortOrder];
   
   -- Verify specific experience records
   SELECT * FROM [portfolio_demo].[Experience]
   WHERE [Company] IN (N'EPAM Systems', N'ITExpert', N'BanzaIT (TSI)')
   ORDER BY [StartDate] DESC;
   ```

2. **Test the backend API**:
   - `GET /api/v1/portfolio` (should return updated profile, skills, experience)

3. **Review frontend display** for correctness

4. **Document execution**: Record date, operator, and verification results

**Note**: Do not equate total table counts to seed counts. Other skills or experience records may exist. Verify only the scoped data inserted/updated by this seed.

## Idempotency

The script can be run multiple times safely:
- Profile update always sets the same values for Id=1
- Skills use `MERGE` with `Name` as unique key
- Experience uses `MERGE` with `Company` + `StartDate` as composite key
- No data is deleted or truncated
- Unrelated existing rows are preserved

## Error Handling

If the script fails:
1. Transaction is automatically rolled back
2. No partial changes are committed
3. Review the error message (error numbers 51050-51059)
4. Investigate the cause before retrying
5. Do not force changes or modify the script without review

## Notes

- **No ProfileLink changes**: Script does not modify ProfileLinks
- **No Project/ProjectTechnology changes**: Script does not touch these tables
- **DisplayName preserved**: Existing Profile.DisplayName remains unchanged
- **Unicode literals**: All string values use `N''` prefix for proper Unicode storage
- **Date format**: Uses ISO 8601 `YYYY-MM-DD` format
- **NULL end dates**: Current role (EPAM Systems) has NULL EndDate

## Security

- **No credentials in Git**: Connection strings and secrets must be managed outside this repository
- **Operator verification**: Operator independently verifies server endpoint using Azure portal
- **Fail-closed**: Script refuses execution by default until explicitly confirmed

## Support

For questions or issues:
1. Review `database/README.md` for baseline context
2. Review `database/schema.sql` for table definitions
3. Contact the repository owner or database administrator
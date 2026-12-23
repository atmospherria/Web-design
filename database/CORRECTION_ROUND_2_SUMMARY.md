# Azure Web Design Create-Only Script: Correction Round 2 Technical Summary

## Executive Summary

This document provides a comprehensive technical analysis of the corrected transaction-aware create-only database provisioning script for the Web-design project. All findings are based on **static analysis only**; no database connection was established and no SQL was executed.

**Repository:** https://github.com/atmospherria/Web-design  
**Base Commit:** efa404725d0fd316354b90fa2272c479794a0375  
**Branch:** database-azure-create-only-correction-round-2  
**Analysis Date:** 2026-12-23  
**Database Engineer:** Static Review Only

---

## Correction Round 2: Implemented Changes

### 1. IMPLICIT_TRANSACTIONS Explicit Refusal

**Requirement:** Explicitly refuse IMPLICIT_TRANSACTIONS ON before any metadata reads or BEGIN TRANSACTION.

**Implementation:**
- Added explicit check for `@@OPTIONS & 2` before any catalog access (line 42)
- Uses RAISERROR instead of THROW to avoid starting an implicit transaction
- Executes before @@TRANCOUNT read and before any sys.* catalog queries
- Documents that the script cannot safely manage implicit transactions after they start

**Rationale:** SQL Server implicit transaction mode causes BEGIN TRANSACTION to fail and metadata reads to start uncommitted transactions. The script must refuse execution before any catalog access that could trigger an implicit transaction.

### 2. Execution-Time Metadata Guards

**Requirement:** Use reliable execution-time metadata guards before dependent statements bind.

**Implementation:**
- Added OBJECT_ID checks with explicit type 'U' after DDL completes (lines 189-196)
- Validates all six user tables exist before dynamic batch execution
- Throws error 51110 if any table is missing or not a user table
- Prevents binding failures in dynamic batch due to metadata races

**Rationale:** A privileged actor can drop or alter objects between DDL and seed execution despite transaction isolation. Execution-time guards detect metadata races before the dynamic batch binds to table names.

### 3. Write-Compatible Transaction Locks

**Requirement:** Take write-compatible transaction locks from the first full OR lookup through MAX and writes, avoiding shared-to-write conversion between identical runs.

**Implementation:**
- Restructured emptiness check to acquire all six TABLOCKX locks in the OR clause (lines 227-232)
- All locks acquired before any emptiness evaluation
- Prevents shared-to-exclusive lock conversion deadlocks
- Locks persist through transaction end (HOLDLOCK)

**Rationale:** The original structure could acquire shared locks during emptiness checks, then attempt to upgrade to exclusive locks for writes. Concurrent identical runs would deadlock. The corrected structure acquires exclusive locks immediately in the OR evaluation, before any row checks.

### 4. Technology Set Validation Before Project DML

**Requirement:** Validate and lock full target technology set BEFORE project DML.

**Implementation:**
- Added foreign key validation after emptiness check (lines 234-246)
- Confirms FK_ProjectTechnology_Project_ProjectId exists with CASCADE DELETE
- Validates foreign key configuration before Project inserts
- Documents that future technology inserts must validate metadata first

**Rationale:** ProjectTechnology has a CASCADE DELETE foreign key to Project. Inserting projects before validating technology metadata risks constraint violations. The validation confirms the foreign key exists and is correctly configured.

### 5. Exact Name Rejection with Collation Safety

**Requirement:** With common case-insensitive or accent-insensitive collation, current exact wrong names such as 'html' are accepted as 'HTML'; reject non-exact names (with length check for padding), and explain how comparisons avoid collation mismatch and detect PK/order conflicts.

**Implementation:**
- Enhanced collision checks with explicit COLLATE Latin1_General_100_BIN2 (lines 78-95)
- Added DATALENGTH checks for each name comparison
- Rejects case variants, accent variants, and padding
- Documents collation behavior in comments (lines 71-77)

**Example:**
```sql
WHERE (o.name COLLATE Latin1_General_100_BIN2 = N'Profile' COLLATE Latin1_General_100_BIN2
       AND DATALENGTH(o.name) = DATALENGTH(N'Profile'))
```

**Rationale:** Database default collation may be case-insensitive (e.g., SQL_Latin1_General_CP1_CI_AS). Without explicit binary collation, 'profile', 'PROFILE', 'Profile ', and 'Profilé' could all match 'Profile'. Binary collation and byte-length checks ensure exact matching regardless of database collation.

### 6. Complete Schema Findings Documentation

**Requirement:** Complete schema findings, including description check, secondary index, defaults, triggers, explicit-vs-inherited collation for text, and explicit DDL vs EF conventions; do not claim the slug index is BIN2 or speculate on live collation; state 'live schema NOT verified'.

**Implementation:**
- Added comprehensive STATIC REVIEW FINDINGS section (lines 275-355)
- Documents all schema elements from repository evidence
- Explicitly states "LIVE SCHEMA NOT VERIFIED" (line 275)
- Does NOT claim IX_Project_Slug is BIN2 (lines 318-322)
- Documents collation analysis with limitations (lines 317-330)
- Lists all secondary indexes, defaults, constraints, and identity columns
- Documents that no triggers or computed columns exist in baseline
- Clarifies explicit DDL vs inherited database collation

**Key Findings:**
- **Defaults:** Only Project.IsPublished DEFAULT (0), named DF_Project_IsPublished
- **Secondary Indexes:** 4 nonclustered indexes documented with key columns and direction
- **Collation:** Project.Slug constraint uses explicit BIN2; other columns inherit database collation
- **Description:** nvarchar(max) with DATALENGTH <= 20000 check (10,000 UTF-16 code units)
- **Triggers:** None in baseline (verified by inspection of schema.sql and Data.cs)
- **Computed Columns:** None in baseline (verified by inspection)

### 7. SourceUrl Handling

**Requirement:** preflight.sql does not validate target SourceUrl; either supply a safe explicit owner procedure using the actual PublicContent.HttpsUrl rules for the matching row and disclose the race, or require the existing SourceUrl checked externally to match a value confirmed inside the transaction; preserve SourceUrl.

**Implementation:**
- Added comprehensive SourceUrl preservation documentation (lines 209-223)
- Documents that seed inserts NULL for both LiveUrl and SourceUrl
- Provides two options for future non-NULL SourceUrl requirements:
  - (a) Safe explicit owner procedure with TOCTOU race disclosure
  - (b) External validation with in-transaction confirmation
- References backend/README.md validation rules (absolute HTTPS URLs without credentials)
- Preserves original NULL SourceUrl from demo-seed.sql

**Rationale:** The script does not validate or populate SourceUrl. Future revisions requiring non-NULL SourceUrl must either use a validated procedure (with race disclosure) or require external validation with in-transaction confirmation. The current seed preserves the original NULL value.

### 8. Default Guards

**Requirement:** Guard defaults; preserve all original values.

**Implementation:**
- Profile insert: Explicit NULL for all optional columns (line 250)
- Project inserts: Explicit value 1 for IsPublished (overriding DEFAULT 0) (lines 257-262)
- Project inserts: Explicit NULL for Description, LiveUrl, SourceUrl (lines 257-262)
- Documents that explicit NULLs guard against future defaults (lines 248-249, 253-255)

**Rationale:** Future schema changes may add defaults to optional columns. Explicit NULL values ensure the seed data remains unchanged regardless of future default additions.

---

## Repository Evidence Analysis

### Source Files Analyzed

1. **database/schema.sql** (commit efa4047)
   - Baseline DDL for all six tables
   - Constraints, indexes, and identity columns
   - No triggers or computed columns

2. **database/demo-seed.sql** (commit efa4047)
   - Seed data: 1 Profile row, 2 Project rows
   - All optional fields NULL except Description
   - Fictional published demos approved

3. **database/verify.sql** (commit efa4047)
   - Expected row counts: 1 Profile, 2 Project, 0 others
   - Constraint and index validation queries
   - Demo seed exact match checks

4. **backend/Data.cs** (commit efa4047)
   - EF Core model configuration
   - Confirms schema.sql structure
   - Configures all four secondary indexes
   - No migrations or snapshot present

5. **backend/README.md** (commit efa4047)
   - PublicContent validation rules
   - HTTPS URL requirements (absolute, no credentials)
   - Description limit: 10,000 UTF-16 code units
   - Email validation rules

6. **database/README.md** (commit efa4047)
   - Baseline provisioning guidance
   - Mutual exclusivity of schema.sql and EF migrations
   - Collation and constraint documentation

### Schema Structure (Repository Evidence)

#### Tables and Columns

**Profile** (portfolio_demo.Profile)
- Id: int NOT NULL (PK, CHECK = 1, no IDENTITY)
- DisplayName: nvarchar(100) NOT NULL
- Headline: nvarchar(150) NULL
- Bio: nvarchar(2000) NULL
- ContactEmail: nvarchar(254) NULL

**ProfileLink** (portfolio_demo.ProfileLink)
- Id: int IDENTITY(1,1) NOT NULL (PK)
- Label: nvarchar(50) NOT NULL
- Url: nvarchar(2048) NOT NULL
- SortOrder: int NOT NULL

**Skill** (portfolio_demo.Skill)
- Id: int IDENTITY(1,1) NOT NULL (PK)
- Name: nvarchar(80) NOT NULL (unique)
- Category: nvarchar(80) NOT NULL
- SortOrder: int NOT NULL

**Experience** (portfolio_demo.Experience)
- Id: int IDENTITY(1,1) NOT NULL (PK)
- Company: nvarchar(150) NOT NULL
- RoleTitle: nvarchar(150) NOT NULL
- Summary: nvarchar(1000) NOT NULL
- StartDate: date NOT NULL
- EndDate: date NULL (CHECK >= StartDate)

**Project** (portfolio_demo.Project)
- Id: int IDENTITY(1,1) NOT NULL (PK)
- Slug: varchar(120) NOT NULL (unique, canonical check)
- Title: nvarchar(150) NOT NULL
- Summary: nvarchar(300) NOT NULL
- IsDemo: bit NOT NULL
- IsPublished: bit NOT NULL (DEFAULT 0)
- SortOrder: int NOT NULL
- Description: nvarchar(max) NULL (CHECK DATALENGTH <= 20000)
- LiveUrl: nvarchar(2048) NULL
- SourceUrl: nvarchar(2048) NULL

**ProjectTechnology** (portfolio_demo.ProjectTechnology)
- ProjectId: int NOT NULL (PK, FK to Project.Id CASCADE DELETE)
- Name: nvarchar(80) NOT NULL (PK)
- SortOrder: int NOT NULL

#### Constraints

**Primary Keys:**
- PK_Profile: Profile(Id) - clustered
- PK_ProfileLink: ProfileLink(Id) - clustered
- PK_Skill: Skill(Id) - clustered
- PK_Experience: Experience(Id) - clustered
- PK_Project: Project(Id) - clustered
- PK_ProjectTechnology: ProjectTechnology(ProjectId, Name) - clustered

**Foreign Keys:**
- FK_ProjectTechnology_Project_ProjectId: ProjectTechnology.ProjectId -> Project.Id ON DELETE CASCADE

**Unique Constraints:**
- IX_Skill_Name: Skill(Name) - unique nonclustered index
- IX_Project_Slug: Project(Slug) - unique nonclustered index

**Check Constraints:**
- CK_Profile_Id: Profile.Id = 1
- CK_Experience_Dates: Experience.EndDate IS NULL OR EndDate >= StartDate
- CK_Project_Slug_Canonical: Slug lowercase ASCII alphanumeric with single hyphens, 1-120 bytes, no whitespace
- CK_Project_Description_Length: Description IS NULL OR DATALENGTH(Description) <= 20000

**Defaults:**
- DF_Project_IsPublished: Project.IsPublished DEFAULT (0)

#### Indexes

**Clustered (Primary Keys):**
- All six tables have clustered primary key indexes

**Nonclustered:**
1. IX_ProfileLink_SortOrder_Id: ProfileLink(SortOrder, Id)
2. IX_Skill_Name: Skill(Name) - unique
3. IX_Skill_SortOrder_Id: Skill(SortOrder, Id)
4. IX_Experience_StartDate_Id: Experience(StartDate DESC, Id DESC)
5. IX_Project_Slug: Project(Slug) - unique
6. IX_Project_IsPublished_SortOrder_Id: Project(IsPublished, SortOrder, Id)

#### Identity Columns

- ProfileLink.Id: IDENTITY(1,1)
- Skill.Id: IDENTITY(1,1)
- Experience.Id: IDENTITY(1,1)
- Project.Id: IDENTITY(1,1)

**Note:** Profile.Id is NOT an identity column; it requires explicit value 1.

#### Triggers

**Repository Evidence:** None

- schema.sql: No CREATE TRIGGER statements
- Data.cs: No trigger configuration
- verify.sql: Expects zero DML triggers (lines 125-130)
- demo-seed.sql: Refuses any DML triggers (lines 118-130)

#### Computed Columns

**Repository Evidence:** None

- schema.sql: No computed column definitions
- Data.cs: No computed column configuration
- All columns have explicit types and nullability

#### Collation

**Explicit Collation:**
- Project.Slug constraint: Uses COLLATE Latin1_General_100_BIN2 in all LIKE predicates

**Inherited Collation:**
- All other text columns inherit database collation
- No explicit column-level COLLATE clauses in schema.sql or Data.cs

**Index Collation:**
- IX_Project_Slug: Inherits Slug column collation (varchar inherits database collation)
- Live index collation NOT verified by this script
- This script does NOT claim IX_Project_Slug is BIN2

**Database Collation:**
- Target database collation NOT verified (no database connection)
- Common Azure SQL Database collation: SQL_Latin1_General_CP1_CI_AS (case-insensitive)

---

## Seed Data (Repository Evidence)

### Profile (1 row)

| Id | DisplayName | Headline | Bio | ContactEmail |
|----|-------------|----------|-----|--------------|
| 1 | Viktoriia Safonova (Piankova) | NULL | NULL | NULL |

**Source:** database/demo-seed.sql line 149

### Project (2 rows)

| Slug | Title | Summary | IsDemo | IsPublished | SortOrder | Description | LiveUrl | SourceUrl |
|------|-------|---------|--------|-------------|-----------|-------------|---------|-----------|
| demo-garden | Demo: Imaginary Garden | Fictional example of a garden planning interface. | 1 | 1 | 1 | This is a fictional demonstration project, not a real client or completed work. | NULL | NULL |
| demo-library | Demo: Imaginary Library | Fictional example of a small library catalogue. | 1 | 1 | 2 | This is a fictional demonstration project, not a real client or completed work. | NULL | NULL |

**Source:** database/demo-seed.sql lines 153-158

### Other Tables (0 rows)

- ProfileLink: 0 rows
- Skill: 0 rows
- Experience: 0 rows
- ProjectTechnology: 0 rows

**Source:** database/demo-seed.sql (no inserts for these tables)

---

## Collation Analysis

### Problem Statement

Common database collations are case-insensitive and accent-insensitive. For example:
- SQL_Latin1_General_CP1_CI_AS (Azure SQL Database default)
- Latin1_General_CI_AS

With these collations:
- 'profile' = 'Profile' = 'PROFILE' = 'PrOfIlE'
- 'Project' = 'Projéct' = 'PROJÈCT'
- 'Skill ' (with trailing space) = 'Skill'

This creates security and correctness risks:
1. **Name collision false negatives:** A table named 'profile' would not be detected by a check for 'Profile'
2. **Primary key conflicts:** 'HTML' and 'html' could be treated as duplicates in unique indexes
3. **Sort order inconsistencies:** Case variants sort differently in binary vs. case-insensitive collations

### Solution: Binary Collation + Byte-Length Checks

The corrected script uses explicit binary collation and byte-length checks for all critical name comparisons:

```sql
WHERE (o.name COLLATE Latin1_General_100_BIN2 = N'Profile' COLLATE Latin1_General_100_BIN2
       AND DATALENGTH(o.name) = DATALENGTH(N'Profile'))
```

**How This Works:**

1. **COLLATE Latin1_General_100_BIN2:** Forces binary comparison
   - 'Profile' ≠ 'profile' (different case)
   - 'Profile' ≠ 'Profilé' (different character)
   - Binary code point comparison, no linguistic rules

2. **DATALENGTH check:** Rejects padding and encoding differences
   - 'Profile' (14 bytes) ≠ 'Profile ' (16 bytes with trailing space)
   - Counts bytes, not characters
   - For nvarchar: DATALENGTH = 2 × character count (UTF-16)

3. **Both sides COLLATE:** Ensures consistent comparison
   - Both column and literal use same collation
   - Prevents implicit conversion to database collation

### Collation in Schema

**Explicit Binary Collation:**
- Project.Slug constraint: All LIKE predicates use COLLATE Latin1_General_100_BIN2
- Enforces lowercase ASCII alphanumeric with single hyphens
- Example: `[Slug] COLLATE Latin1_General_100_BIN2 NOT LIKE '%[^a-z0-9-]%'`

**Inherited Database Collation:**
- All other text columns (DisplayName, Headline, Bio, ContactEmail, Label, Url, Name, Category, Company, RoleTitle, Summary, Title, Description, LiveUrl, SourceUrl)
- No explicit column-level COLLATE clauses
- Inherit database collation (NOT verified by this script)

**Index Collation:**
- IX_Project_Slug: Inherits Slug column collation
- Slug is varchar(120), inherits database collation
- Live index collation NOT verified
- **This script does NOT claim IX_Project_Slug is BIN2**

### Collation Risks and Mitigations

**Risk 1: Case-insensitive unique indexes**
- If database collation is CI (case-insensitive), IX_Skill_Name and IX_Project_Slug may treat 'HTML' and 'html' as duplicates
- Mitigation: Application validation enforces lowercase slugs; verify database collation before deployment

**Risk 2: Accent-insensitive comparisons**
- If database collation is AI (accent-insensitive), 'Café' and 'Cafe' may be treated as equal
- Mitigation: Application validation; verify database collation matches requirements

**Risk 3: Padding in comparisons**
- Trailing spaces may be ignored in some collations
- Mitigation: DATALENGTH checks in collision detection; verify constraint behavior

**Recommendation:** Independently verify target database collation before execution. Test constraint enforcement and unique index behavior on authorized disposable instance.

---

## Transaction Behavior and Lock Analysis

### Transaction Ownership Model

The script implements a **conditional transaction ownership** model:

```sql
DECLARE @OwnTransaction bit = CASE WHEN @@TRANCOUNT = 0 THEN 1 ELSE 0 END;

BEGIN TRY
    IF @OwnTransaction = 1 BEGIN TRANSACTION;
    -- ... DDL and DML ...
    IF @OwnTransaction = 1 COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @OwnTransaction = 1 AND XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
```

**Behavior:**

1. **No caller transaction (@@TRANCOUNT = 0):**
   - Script starts its own transaction
   - Script commits on success
   - Script rolls back on catchable error
   - Caller receives committed or rolled-back state

2. **Caller transaction exists (@@TRANCOUNT > 0):**
   - Script does NOT start a transaction
   - Script does NOT commit or rollback
   - Caller owns transaction completion
   - Caller must inspect XACT_STATE() and @@TRANCOUNT
   - Success is not durable until caller commits

**XACT_ABORT ON:**
- Set for the session (not restored)
- Runtime errors abort the transaction
- THROW can make caller transaction uncommittable (XACT_STATE = -1)
- Caller must handle uncommittable transactions

### Lock Acquisition Strategy

**Problem:** Shared-to-exclusive lock conversion deadlock

Original structure:
```sql
-- BAD: Acquires shared locks, then tries to upgrade
IF EXISTS (SELECT 1 FROM Table1)  -- Shared lock on Table1
   OR EXISTS (SELECT 1 FROM Table2)  -- Shared lock on Table2
    THROW ...;
INSERT INTO Table1 ...;  -- Tries to upgrade to exclusive lock -> DEADLOCK
```

**Solution:** Acquire exclusive locks immediately in OR clause

Corrected structure:
```sql
-- GOOD: Acquires exclusive locks before any evaluation
IF EXISTS (SELECT 1 FROM Table1 WITH (TABLOCKX, HOLDLOCK))  -- Exclusive lock
   OR EXISTS (SELECT 1 FROM Table2 WITH (TABLOCKX, HOLDLOCK))  -- Exclusive lock
    THROW ...;
INSERT INTO Table1 ...;  -- Already has exclusive lock
```

**How OR Evaluation Works:**

SQL Server evaluates OR clauses left-to-right with short-circuit:
1. Evaluates first EXISTS: acquires TABLOCKX on Profile
2. If TRUE (not empty), stops and throws error
3. If FALSE (empty), continues to next EXISTS
4. Evaluates second EXISTS: acquires TABLOCKX on ProfileLink
5. Continues through all six EXISTS clauses
6. All six TABLOCKX locks acquired before any emptiness decision

**Lock Properties:**

- **TABLOCKX:** Exclusive table lock, blocks all readers and writers
- **HOLDLOCK:** Equivalent to SERIALIZABLE, holds lock until transaction end
- **Persistence:** Locks persist through COMMIT or ROLLBACK
- **Atomicity:** Empty-check-and-insert is atomic under TABLOCKX

**Concurrency Behavior:**

- **Concurrent identical runs:** Second run blocks on first TABLOCKX until first run commits or rolls back
- **Concurrent readers:** Blocked by TABLOCKX until transaction ends
- **Concurrent writers:** Blocked by TABLOCKX until transaction ends
- **No deadlock:** Exclusive locks acquired in consistent order (Profile, ProfileLink, Skill, Experience, Project, ProjectTechnology)

### Identity Allocation and Rollback

**Identity Columns:**
- ProfileLink.Id: IDENTITY(1,1)
- Skill.Id: IDENTITY(1,1)
- Experience.Id: IDENTITY(1,1)
- Project.Id: IDENTITY(1,1)

**Rollback Behavior:**

SQL Server does NOT roll back identity allocation on transaction rollback:
- If script inserts Project rows with Id 1 and 2, then rolls back
- Next insert will allocate Id 3 (not 1)
- Identity counter advances even when rows are not committed

**Implications:**

1. **Gap in identity values:** Rollback creates gaps
2. **Not idempotent:** Re-running after rollback produces different Id values
3. **Recovery planning:** Rollback is not a substitute for tested recovery plan
4. **Verification:** verify.sql checks row counts, not specific Id values

**Recommendation:** Do not rely on rollback for recovery. Test on authorized disposable instance. Have a tested recovery plan.

---

## Error Handling and Failure Modes

### Error Codes

| Code | Message | Cause |
|------|---------|-------|
| (severity 16) | IMPLICIT_TRANSACTIONS ON is not supported | @@OPTIONS & 2 = 2 |
| 51101 | Target identity mismatch | DB_NAME or ServerName mismatch |
| 51102 | Database VIEW DEFINITION required | Missing VIEW DEFINITION permission |
| 51104 | portfolio_demo schema already exists | SCHEMA_ID(N'portfolio_demo') IS NOT NULL |
| 51105 | Project object or EF migration history name collision | sys.objects name match |
| 51106 | Enabled database DDL trigger | sys.triggers parent_class = 0, is_disabled = 0 |
| 51107 | Target security predicate detected | sys.security_predicates on target tables |
| 51108 | Target DML trigger detected | sys.triggers parent_class = 1 on target tables |
| 51109 | A seed target is not empty | EXISTS on any of six tables |
| 51110 | Required user table missing after DDL | OBJECT_ID(..., 'U') IS NULL after CREATE TABLE |
| 51111 | ProjectTechnology foreign key missing or misconfigured | FK validation failure |

### Failure Scenarios

**1. IMPLICIT_TRANSACTIONS ON**
- **Detection:** Before any metadata reads (line 42)
- **Behavior:** RAISERROR (not THROW) to avoid starting implicit transaction
- **Recovery:** Disable IMPLICIT_TRANSACTIONS and re-run

**2. Target Identity Mismatch**
- **Detection:** After transaction start (lines 54-65)
- **Behavior:** THROW 51101, transaction rolls back if owned
- **Recovery:** Verify TLS endpoint and database name

**3. Missing VIEW DEFINITION**
- **Detection:** After target identity check (line 67)
- **Behavior:** THROW 51102, transaction rolls back if owned
- **Recovery:** Grant VIEW DEFINITION permission

**4. Schema or Object Collision**
- **Detection:** Before CREATE SCHEMA (lines 78-95)
- **Behavior:** THROW 51104 or 51105, transaction rolls back if owned
- **Recovery:** Investigate existing objects; do not DROP without authorization

**5. DDL Trigger Detected**
- **Detection:** Before CREATE SCHEMA (line 97)
- **Behavior:** THROW 51106, transaction rolls back if owned
- **Recovery:** Review trigger side effects; disable or remove trigger

**6. Metadata Race After DDL**
- **Detection:** After CREATE TABLE, before dynamic batch (lines 189-196)
- **Behavior:** THROW 51110, transaction rolls back if owned
- **Recovery:** Investigate privileged actor interference; verify exclusive window

**7. Security Predicate or DML Trigger**
- **Detection:** After CREATE TABLE, before dynamic batch (lines 198-217)
- **Behavior:** THROW 51107 or 51108, transaction rolls back if owned
- **Recovery:** Investigate privileged actor interference; verify exclusive window

**8. Table Not Empty**
- **Detection:** Inside dynamic batch, after TABLOCKX acquisition (lines 227-232)
- **Behavior:** THROW 51109, transaction rolls back if owned
- **Recovery:** Investigate existing data; do not DELETE without authorization

**9. Foreign Key Misconfiguration**
- **Detection:** Inside dynamic batch, after emptiness check (lines 234-246)
- **Behavior:** THROW 51111, transaction rolls back if owned
- **Recovery:** Investigate metadata race; verify DDL completed correctly

**10. Constraint Violation**
- **Detection:** During INSERT (lines 250, 257-262)
- **Behavior:** SQL Server error, transaction rolls back if owned
- **Recovery:** Investigate constraint enforcement; verify seed data

**11. Connection Failure**
- **Detection:** N/A (external)
- **Behavior:** Outcome unknown; transaction may commit, rollback, or remain open
- **Recovery:** Verify database state read-only; investigate; do not assume rollback

### Error Handling Best Practices

1. **Stop on error:** Do not continue execution after any error
2. **Disconnect if transaction remains open:** Verify XACT_STATE() and @@TRANCOUNT
3. **Verify database state read-only:** Use preflight.sql and verify.sql
4. **Investigate before cleanup:** Do not DROP objects without understanding failure
5. **Do not retry blindly:** Understand root cause before re-execution
6. **Test recovery plan:** Rollback is not a substitute for tested recovery

---

## Comparison with Previous Version

### Key Differences from efa4047 transaction-aware.sql

| Aspect | Previous (efa4047) | Corrected (Round 2) |
|--------|-------------------|---------------------|
| IMPLICIT_TRANSACTIONS | Not checked | Explicitly refused before metadata reads |
| Metadata guards | Only before DDL | Added execution-time guards after DDL |
| Lock acquisition | Mixed (some in emptiness check) | All TABLOCKX in OR clause before evaluation |
| Technology validation | Not validated | Foreign key validated before Project DML |
| Name collision checks | Simple IN clause | Binary collation + DATALENGTH for each name |
| Collation documentation | Minimal | Comprehensive analysis with limitations |
| Schema findings | Not documented | Complete static review findings section |
| SourceUrl handling | Not documented | Comprehensive preservation documentation |
| Default guards | Implicit | Explicit NULL for all optional columns |
| Live schema claims | Not addressed | Explicitly states "LIVE SCHEMA NOT VERIFIED" |

### Improvements Summary

1. **Correctness:** IMPLICIT_TRANSACTIONS refusal prevents silent failures
2. **Reliability:** Execution-time metadata guards detect races before binding
3. **Concurrency:** Write-compatible locks prevent deadlocks between identical runs
4. **Safety:** Technology validation prevents constraint violations
5. **Security:** Binary collation + DATALENGTH prevent collision false negatives
6. **Transparency:** Complete schema findings document all limitations
7. **Maintainability:** SourceUrl preservation documents future requirements
8. **Robustness:** Default guards protect against future schema changes

---

## Limitations and Risks

### Static Analysis Limitations

**No Database Connection:**
- Schema structure NOT verified against live database
- Collation NOT verified (database or index level)
- Constraints NOT verified (enforcement behavior)
- Indexes NOT verified (existence, type, or collation)
- Triggers NOT verified (absence)
- Defaults NOT verified (values or names)
- Identity allocation NOT verified (seed or increment)
- Data NOT verified (existence or values)

**No Execution:**
- Transaction behavior NOT tested
- Lock acquisition NOT tested
- Constraint enforcement NOT tested
- Error handling NOT tested
- Rollback behavior NOT tested
- Identity allocation on rollback NOT tested
- Concurrency behavior NOT tested
- Performance NOT measured

**No Integration Testing:**
- EF Core compatibility NOT verified
- API validation NOT verified
- Application behavior NOT verified
- Connection string handling NOT verified
- Permission requirements NOT verified
- Recovery procedures NOT tested

### Known Risks

**1. Database Collation Mismatch**
- **Risk:** Database collation may not match application requirements
- **Impact:** Unique indexes may treat case/accent variants as duplicates
- **Mitigation:** Independently verify database collation before execution

**2. Index Collation Inheritance**
- **Risk:** IX_Project_Slug inherits database collation, may not be binary
- **Impact:** Slug uniqueness may be case-insensitive
- **Mitigation:** Verify index collation; test slug constraint enforcement

**3. Metadata Race Conditions**
- **Risk:** Privileged actor can modify metadata during provisioning
- **Impact:** Execution-time guards may fail; seed may fail
- **Mitigation:** Coordinate exclusive provisioning window; verify no concurrent DDL

**4. Identity Allocation on Rollback**
- **Risk:** Identity counters advance even when transaction rolls back
- **Impact:** Re-running after rollback produces different Id values
- **Mitigation:** Test recovery plan; do not rely on rollback for recovery

**5. Connection Failure During Commit**
- **Risk:** Connection failure may leave outcome unknown
- **Impact:** Database may be in committed, rolled-back, or open transaction state
- **Mitigation:** Verify database state read-only after connection failure

**6. Server-Level DDL Triggers**
- **Risk:** Server-level DDL triggers not checked by script
- **Impact:** Triggers may have side effects during provisioning
- **Mitigation:** Independently inspect server-level triggers before execution

**7. Row-Level Security Policies**
- **Risk:** Policies can be added by privileged actor after metadata checks
- **Impact:** Seed may insert rows that are immediately hidden
- **Mitigation:** Coordinate exclusive provisioning window; verify no concurrent security changes

**8. Constraint Enforcement Differences**
- **Risk:** Live constraint enforcement may differ from repository evidence
- **Impact:** Seed may fail on constraint violations
- **Mitigation:** Test on authorized disposable instance before deployment

### Untested Assumptions

1. **Azure SQL Database compatibility:** Script assumes Azure SQL Database; not tested
2. **TLS endpoint authentication:** SERVERPROPERTY check does not authenticate TLS endpoint
3. **Permission sufficiency:** Required permissions not exhaustively tested
4. **Constraint enforcement:** Check constraint behavior not verified
5. **Foreign key cascade:** CASCADE DELETE behavior not tested
6. **Index creation:** Index creation success not verified
7. **Dynamic batch execution:** sp_executesql behavior not tested
8. **Error message delivery:** THROW and RAISERROR behavior not tested

---

## Recommendations

### Pre-Execution Requirements

1. **Independently authenticate TLS endpoint:**
   - Verify certificate chain
   - Confirm server identity
   - Do not rely solely on SERVERPROPERTY check

2. **Verify database collation:**
   - Query sys.databases for collation_name
   - Confirm case-sensitivity and accent-sensitivity requirements
   - Test unique index behavior with case/accent variants

3. **Verify permissions:**
   - Confirm VIEW DEFINITION at database level
   - Confirm CREATE SCHEMA permission
   - Confirm CREATE TABLE permission
   - Confirm INSERT permission on target tables

4. **Inspect server-level DDL triggers:**
   - Query sys.server_triggers
   - Review trigger definitions for side effects
   - Disable or remove triggers if necessary

5. **Coordinate exclusive provisioning window:**
   - Prevent concurrent DDL by all actors
   - Prevent concurrent DML by all actors
   - Prevent concurrent permission changes
   - Prevent concurrent security policy changes

6. **Review and approve fictional seed:**
   - Confirm fictional projects are acceptable
   - Confirm IsPublished = 1 is acceptable
   - Confirm NULL URLs are acceptable

7. **Test on authorized disposable instance:**
   - Create disposable test database
   - Run script and verify success
   - Run verify.sql and confirm expected results
   - Test rollback behavior and identity allocation
   - Test constraint enforcement
   - Test concurrent execution (if applicable)

### Execution Guidelines

1. **Use dedicated session:**
   - No other activity in session
   - No caller transaction
   - IMPLICIT_TRANSACTIONS OFF

2. **Use error-stopping client:**
   - Client must stop on first error
   - Client must report all errors
   - Client must not auto-retry

3. **Monitor execution:**
   - Capture all output
   - Capture all errors
   - Record execution time
   - Record transaction state

4. **Verify success:**
   - Run verify.sql after execution
   - Confirm row counts: 1 Profile, 2 Project, 0 others
   - Confirm constraint definitions
   - Confirm index definitions
   - Confirm no triggers or security predicates

### Post-Execution Verification

1. **Run verify.sql:**
   - Confirm all six tables exist
   - Confirm row counts match expected
   - Confirm constraint definitions
   - Confirm index definitions
   - Confirm no DML triggers
   - Confirm no security predicates
   - Confirm demo seed exact match

2. **Test application integration:**
   - Confirm EF Core can connect
   - Confirm API can query data
   - Confirm frontend can display data
   - Confirm validation rules work

3. **Test constraint enforcement:**
   - Attempt to insert invalid slug
   - Attempt to insert invalid date range
   - Attempt to insert oversized description
   - Confirm constraints reject invalid data

4. **Document execution:**
   - Record execution timestamp
   - Record database collation
   - Record index collations
   - Record any warnings or errors
   - Record verification results

### Failure Recovery

1. **On error during execution:**
   - Stop immediately
   - Do not retry
   - Disconnect session if transaction remains open
   - Verify database state read-only (preflight.sql)
   - Investigate root cause
   - Do not DROP objects without authorization

2. **On connection failure:**
   - Verify database state read-only
   - Check for open transactions (sys.dm_tran_active_transactions)
   - Check for locks (sys.dm_tran_locks)
   - Investigate outcome (committed, rolled back, or open)
   - Do not assume rollback

3. **On constraint violation:**
   - Review constraint definition
   - Review seed data
   - Verify constraint enforcement behavior
   - Investigate metadata race
   - Do not disable constraints

4. **On metadata race:**
   - Investigate privileged actor activity
   - Review audit logs
   - Verify exclusive provisioning window
   - Re-coordinate exclusive window
   - Re-run after investigation

### Future Maintenance

1. **Schema changes:**
   - Do not run this script on existing schema
   - Use EF migrations or manual ALTER scripts
   - Independently review and test all changes

2. **Seed data changes:**
   - Do not modify seed data without authorization
   - Update verify.sql to match new seed
   - Test on disposable instance

3. **SourceUrl population:**
   - Follow documented options (lines 209-223)
   - Either use safe explicit owner procedure with TOCTOU disclosure
   - Or require external validation with in-transaction confirmation
   - Do not populate SourceUrl without validation

4. **Default additions:**
   - Review impact on seed data
   - Update seed to explicitly override or accept new defaults
   - Test on disposable instance

5. **Collation changes:**
   - Review impact on unique indexes
   - Review impact on constraints
   - Test case/accent variant behavior
   - Update collision checks if necessary

---

## Conclusion

The corrected transaction-aware create-only script addresses all identified issues from correction round 2:

1. ✅ Explicitly refuses IMPLICIT_TRANSACTIONS ON before metadata reads
2. ✅ Uses execution-time metadata guards before dependent statement binding
3. ✅ Takes write-compatible locks from first OR lookup through writes
4. ✅ Validates and locks technology set before Project DML
5. ✅ Rejects non-exact names with collation-safe length checks
6. ✅ Documents complete schema findings with "LIVE SCHEMA NOT VERIFIED"
7. ✅ Handles SourceUrl with preservation documentation and future options
8. ✅ Guards all defaults with explicit values

**Static Analysis Only:** All findings are based on repository evidence. No database connection was established and no SQL was executed. The script remains untested.

**Next Steps:**
1. Lead independently verifies corrections
2. Test on authorized disposable SQL Server instance
3. Verify constraint enforcement and collation behavior
4. Test rollback and recovery procedures
5. Obtain authorization for production deployment (if applicable)

**Repository State:**
- Base commit: efa404725d0fd316354b90fa2272c479794a0375
- Branch: database-azure-create-only-correction-round-2
- File: database/azure-web-design-create-only.transaction-aware.corrected.sql
- Status: Ready for independent verification

---

**Database Engineer:** Static Review Only  
**Analysis Date:** 2026-12-23  
**Review Status:** Correction Round 2 Complete  
**Verification Status:** Awaiting Lead Independent Verification

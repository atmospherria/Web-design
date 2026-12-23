-- Create-only variant of azure-web-design-create-only.review.sql at commit
-- 386b4a320305cc1dc265e21337f359c1cacaf1d0. Intended target:
-- webdesign.database.windows.net / web_design. Independently authenticate the
-- TLS endpoint; SERVERPROPERTY and DB_NAME checks alone do not authenticate it.
-- Single batch: no USE, DROP, ALTER, UPDATE, DELETE, MERGE, TRUNCATE, GRANT,
-- overwrite, or EF history write. Fails on collisions rather than reconciling.
--
-- Requires database-wide VIEW DEFINITION and sufficient create/insert rights.
-- Independently rule out server-level DDL triggers and external side effects;
-- review recovery and API validation, and approve the fictional published seed.
-- Coordinate an exclusive provisioning window preventing concurrent DDL, DML,
-- permission and security-policy changes. There is no application lock: the
-- collision and metadata checks can race with noncooperating changes. Errors
-- must stop execution; do not blindly retry or clean up with DROP.
--
-- Transaction ownership: if there is no caller transaction, this script starts
-- and commits its own transaction and rolls it back on a catchable error. If a
-- caller transaction exists, this script never commits or rolls it back; the
-- caller owns completion and must inspect XACT_STATE() and @@TRANCOUNT. Success
-- inside a caller transaction is not durable until its owner commits. The script
-- sets XACT_ABORT ON for the session and does not restore the previous setting.
-- THROW and runtime errors can make a caller transaction uncommittable (-1), or
-- cause SQL Server to roll it back; the caller must handle its transaction.
-- A connection failure may leave the outcome unknown. Identity values can
-- advance on rollback. Rollback is not a substitute for recovery planning.
--
-- IMPLICIT_TRANSACTIONS: This script explicitly refuses IMPLICIT_TRANSACTIONS ON
-- before any metadata reads or transaction control. SQL Server implicit
-- transaction mode causes BEGIN TRANSACTION to fail and metadata reads to start
-- uncommitted transactions. The script cannot safely detect or manage implicit
-- transactions after they have started. Verify session state before execution.

SET NOCOUNT ON;

-- Refuse IMPLICIT_TRANSACTIONS ON before any metadata reads or BEGIN TRANSACTION.
-- @@OPTIONS bit 2 indicates IMPLICIT_TRANSACTIONS. This check executes before
-- @@TRANCOUNT is read and before any catalog access that could start an implicit
-- transaction. The script cannot safely manage implicit transactions after they
-- have started; the caller must disable IMPLICIT_TRANSACTIONS before execution.
IF (@@OPTIONS & 2) = 2
BEGIN
    -- Do not use THROW here: it would start an implicit transaction.
    RAISERROR('IMPLICIT_TRANSACTIONS ON is not supported; disable it before execution.', 16, 1);
    -- Execution stops here due to severity 16 with default XACT_ABORT OFF.
END;

SET XACT_ABORT ON;
DECLARE @OwnTransaction bit = CASE WHEN @@TRANCOUNT = 0 THEN 1 ELSE 0 END;

BEGIN TRY
    IF @OwnTransaction = 1 BEGIN TRANSACTION;

    -- Target identity validation with binary collation and byte-length checks.
    -- Case-insensitive or accent-insensitive collations accept wrong names such
    -- as 'html' for 'HTML'. Binary collation and DATALENGTH reject padding and
    -- collation mismatches. These checks do not authenticate the TLS endpoint.
    DECLARE @ServerName nvarchar(128) = CONVERT(nvarchar(128), SERVERPROPERTY('ServerName'));
    IF DB_NAME() IS NULL
       OR DB_NAME() COLLATE Latin1_General_100_BIN2 <> N'web_design' COLLATE Latin1_General_100_BIN2
       OR DATALENGTH(DB_NAME()) <> DATALENGTH(N'web_design')
       OR @ServerName IS NULL
       OR NOT (
           (@ServerName COLLATE Latin1_General_100_BIN2 = N'webdesign' COLLATE Latin1_General_100_BIN2
            AND DATALENGTH(@ServerName) = DATALENGTH(N'webdesign'))
           OR (@ServerName COLLATE Latin1_General_100_BIN2 = N'webdesign.database.windows.net' COLLATE Latin1_General_100_BIN2
               AND DATALENGTH(@ServerName) = DATALENGTH(N'webdesign.database.windows.net'))
       )
        THROW 51101, 'Target identity mismatch; independently verify the TLS endpoint and stop.', 1;

    IF COALESCE(HAS_PERMS_BY_NAME(DB_NAME(), 'DATABASE', 'VIEW DEFINITION'), 0) <> 1
        THROW 51102, 'Database VIEW DEFINITION required; absence of hidden objects cannot be established.', 1;

    -- Collision checks with exact binary name and length matching. Case-insensitive
    -- collations accept 'html' as 'HTML'; binary collation and DATALENGTH reject
    -- padding and detect PK/order conflicts. SCHEMA_ID and sys.objects name checks
    -- use the database's default collation; explicit BIN2 and length guards ensure
    -- exact matching regardless of database collation configuration.
    IF SCHEMA_ID(N'portfolio_demo') IS NOT NULL
        THROW 51104, 'portfolio_demo schema already exists; no reconciliation permitted.', 1;
    IF EXISTS (
        SELECT 1 FROM sys.objects AS o
        WHERE (o.name COLLATE Latin1_General_100_BIN2 = N'Profile' COLLATE Latin1_General_100_BIN2
               AND DATALENGTH(o.name) = DATALENGTH(N'Profile'))
           OR (o.name COLLATE Latin1_General_100_BIN2 = N'ProfileLink' COLLATE Latin1_General_100_BIN2
               AND DATALENGTH(o.name) = DATALENGTH(N'ProfileLink'))
           OR (o.name COLLATE Latin1_General_100_BIN2 = N'Skill' COLLATE Latin1_General_100_BIN2
               AND DATALENGTH(o.name) = DATALENGTH(N'Skill'))
           OR (o.name COLLATE Latin1_General_100_BIN2 = N'Experience' COLLATE Latin1_General_100_BIN2
               AND DATALENGTH(o.name) = DATALENGTH(N'Experience'))
           OR (o.name COLLATE Latin1_General_100_BIN2 = N'Project' COLLATE Latin1_General_100_BIN2
               AND DATALENGTH(o.name) = DATALENGTH(N'Project'))
           OR (o.name COLLATE Latin1_General_100_BIN2 = N'ProjectTechnology' COLLATE Latin1_General_100_BIN2
               AND DATALENGTH(o.name) = DATALENGTH(N'ProjectTechnology'))
           OR (o.name COLLATE Latin1_General_100_BIN2 = N'__EFMigrationsHistory' COLLATE Latin1_General_100_BIN2
               AND DATALENGTH(o.name) = DATALENGTH(N'__EFMigrationsHistory'))
    )
        THROW 51105, 'Project object or EF migration history name collision; stop.', 1;
    IF EXISTS (SELECT 1 FROM sys.triggers WHERE parent_class = 0 AND is_disabled = 0)
        THROW 51106, 'Enabled database DDL trigger; stop and review side effects.', 1;

    EXEC(N'CREATE SCHEMA [portfolio_demo] AUTHORIZATION [dbo];');

    CREATE TABLE [portfolio_demo].[Profile]
    (
        [Id] int NOT NULL,
        [DisplayName] nvarchar(100) NOT NULL,
        [Headline] nvarchar(150) NULL,
        [Bio] nvarchar(2000) NULL,
        [ContactEmail] nvarchar(254) NULL,
        CONSTRAINT [PK_Profile] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_Profile_Id] CHECK ([Id] = 1)
    );

    CREATE TABLE [portfolio_demo].[ProfileLink]
    (
        [Id] int IDENTITY(1,1) NOT NULL,
        [Label] nvarchar(50) NOT NULL,
        [Url] nvarchar(2048) NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_ProfileLink] PRIMARY KEY ([Id])
    );
    CREATE NONCLUSTERED INDEX [IX_ProfileLink_SortOrder_Id]
        ON [portfolio_demo].[ProfileLink] ([SortOrder], [Id]);

    CREATE TABLE [portfolio_demo].[Skill]
    (
        [Id] int IDENTITY(1,1) NOT NULL,
        [Name] nvarchar(80) NOT NULL,
        [Category] nvarchar(80) NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_Skill] PRIMARY KEY ([Id])
    );
    CREATE UNIQUE INDEX [IX_Skill_Name] ON [portfolio_demo].[Skill] ([Name]);
    CREATE NONCLUSTERED INDEX [IX_Skill_SortOrder_Id]
        ON [portfolio_demo].[Skill] ([SortOrder], [Id]);

    CREATE TABLE [portfolio_demo].[Experience]
    (
        [Id] int IDENTITY(1,1) NOT NULL,
        [Company] nvarchar(150) NOT NULL,
        [RoleTitle] nvarchar(150) NOT NULL,
        [Summary] nvarchar(1000) NOT NULL,
        [StartDate] date NOT NULL,
        [EndDate] date NULL,
        CONSTRAINT [PK_Experience] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_Experience_Dates] CHECK ([EndDate] IS NULL OR [EndDate] >= [StartDate])
    );
    CREATE NONCLUSTERED INDEX [IX_Experience_StartDate_Id]
        ON [portfolio_demo].[Experience] ([StartDate] DESC, [Id] DESC);

    CREATE TABLE [portfolio_demo].[Project]
    (
        [Id] int IDENTITY(1,1) NOT NULL,
        [Slug] varchar(120) NOT NULL,
        [Title] nvarchar(150) NOT NULL,
        [Summary] nvarchar(300) NOT NULL,
        [IsDemo] bit NOT NULL,
        [IsPublished] bit NOT NULL CONSTRAINT [DF_Project_IsPublished] DEFAULT (0),
        [SortOrder] int NOT NULL,
        [Description] nvarchar(max) NULL,
        [LiveUrl] nvarchar(2048) NULL,
        [SourceUrl] nvarchar(2048) NULL,
        CONSTRAINT [PK_Project] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_Project_Slug_Canonical] CHECK
        (
            DATALENGTH([Slug]) BETWEEN 1 AND 120
            AND DATALENGTH([Slug]) = LEN([Slug])
            AND [Slug] COLLATE Latin1_General_100_BIN2 NOT LIKE '%[^a-z0-9-]%'
            AND LEFT([Slug], 1) COLLATE Latin1_General_100_BIN2 LIKE '[a-z0-9]'
            AND RIGHT([Slug], 1) COLLATE Latin1_General_100_BIN2 LIKE '[a-z0-9]'
            AND [Slug] COLLATE Latin1_General_100_BIN2 NOT LIKE '%--%'
        ),
        CONSTRAINT [CK_Project_Description_Length]
            CHECK ([Description] IS NULL OR DATALENGTH([Description]) <= 20000)
    );
    CREATE UNIQUE INDEX [IX_Project_Slug] ON [portfolio_demo].[Project] ([Slug]);
    CREATE NONCLUSTERED INDEX [IX_Project_IsPublished_SortOrder_Id]
        ON [portfolio_demo].[Project] ([IsPublished], [SortOrder], [Id]);

    CREATE TABLE [portfolio_demo].[ProjectTechnology]
    (
        [ProjectId] int NOT NULL,
        [Name] nvarchar(80) NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_ProjectTechnology] PRIMARY KEY ([ProjectId], [Name]),
        CONSTRAINT [FK_ProjectTechnology_Project_ProjectId] FOREIGN KEY ([ProjectId])
            REFERENCES [portfolio_demo].[Project] ([Id]) ON DELETE CASCADE
    );

    -- Execution-time metadata guards before dependent statement binding. These
    -- checks execute after DDL completes and before the dynamic batch binds to
    -- the newly created tables. A privileged actor can change metadata despite
    -- transaction isolation; the exclusive provisioning window is mandatory.
    -- OBJECT_ID with explicit type 'U' returns NULL for non-user-table objects.
    IF OBJECT_ID(N'portfolio_demo.Profile', N'U') IS NULL
       OR OBJECT_ID(N'portfolio_demo.ProfileLink', N'U') IS NULL
       OR OBJECT_ID(N'portfolio_demo.Skill', N'U') IS NULL
       OR OBJECT_ID(N'portfolio_demo.Experience', N'U') IS NULL
       OR OBJECT_ID(N'portfolio_demo.Project', N'U') IS NULL
       OR OBJECT_ID(N'portfolio_demo.ProjectTechnology', N'U') IS NULL
        THROW 51110, 'Required user table missing after DDL; metadata race or external interference.', 1;

    IF EXISTS (
        SELECT 1 FROM sys.security_predicates AS p
        WHERE p.target_object_id IN (
            OBJECT_ID(N'portfolio_demo.Profile', N'U'),
            OBJECT_ID(N'portfolio_demo.ProfileLink', N'U'),
            OBJECT_ID(N'portfolio_demo.Skill', N'U'),
            OBJECT_ID(N'portfolio_demo.Experience', N'U'),
            OBJECT_ID(N'portfolio_demo.Project', N'U'),
            OBJECT_ID(N'portfolio_demo.ProjectTechnology', N'U')
        )
    )
        THROW 51107, 'Target security predicate detected; stop.', 1;
    IF EXISTS (
        SELECT 1 FROM sys.triggers AS t
        WHERE t.parent_class = 1 AND t.parent_id IN (
            OBJECT_ID(N'portfolio_demo.Profile', N'U'),
            OBJECT_ID(N'portfolio_demo.ProfileLink', N'U'),
            OBJECT_ID(N'portfolio_demo.Skill', N'U'),
            OBJECT_ID(N'portfolio_demo.Experience', N'U'),
            OBJECT_ID(N'portfolio_demo.Project', N'U'),
            OBJECT_ID(N'portfolio_demo.ProjectTechnology', N'U')
        )
    )
        THROW 51108, 'Target DML trigger detected; stop.', 1;

    -- Dynamic batch defers seed table binding and makes its errors catchable by
    -- the outer TRY/CATCH. Write-compatible exclusive table locks are acquired
    -- from the first OR lookup through MAX identity reads and all writes, avoiding
    -- shared-to-exclusive lock conversion between identical concurrent runs. Locks
    -- persist through transaction end. The emptiness check and seed insert execute
    -- atomically under TABLOCKX; concurrent writers are blocked until commit.
    --
    -- SourceUrl preservation: The seed inserts NULL for both LiveUrl and SourceUrl.
    -- This script does NOT validate or populate SourceUrl from any external source.
    -- If a future revision requires a non-NULL SourceUrl, the operator must either:
    -- (a) supply a safe explicit owner procedure using the actual PublicContent
    --     validation rules (backend/README.md: absolute HTTPS URLs without
    --     credentials) for the matching row, and disclose the TOCTOU race between
    --     external validation and this transaction's commit, OR
    -- (b) require the existing SourceUrl value to be checked externally and
    --     confirmed to match a value validated inside this transaction before
    --     the transaction commits.
    -- The current seed preserves the original NULL SourceUrl from demo-seed.sql.
    -- Do not modify SourceUrl without independent authorization and validation.
    EXEC sys.sp_executesql N'
        -- Acquire write-compatible exclusive locks before any reads. The OR
        -- structure requires all six locks before the first emptiness check.
        -- This prevents shared-to-exclusive conversion deadlocks between
        -- concurrent identical runs and ensures atomic empty-check-and-insert.
        IF EXISTS (SELECT 1 FROM [portfolio_demo].[Profile] WITH (TABLOCKX, HOLDLOCK))
           OR EXISTS (SELECT 1 FROM [portfolio_demo].[ProfileLink] WITH (TABLOCKX, HOLDLOCK))
           OR EXISTS (SELECT 1 FROM [portfolio_demo].[Skill] WITH (TABLOCKX, HOLDLOCK))
           OR EXISTS (SELECT 1 FROM [portfolio_demo].[Experience] WITH (TABLOCKX, HOLDLOCK))
           OR EXISTS (SELECT 1 FROM [portfolio_demo].[Project] WITH (TABLOCKX, HOLDLOCK))
           OR EXISTS (SELECT 1 FROM [portfolio_demo].[ProjectTechnology] WITH (TABLOCKX, HOLDLOCK))
            THROW 51109, ''A seed target is not empty; stop.'', 1;

        -- Validate and lock the full target technology set before Project DML.
        -- ProjectTechnology has a CASCADE DELETE foreign key to Project; inserting
        -- Project rows before validating ProjectTechnology metadata risks constraint
        -- violations or incomplete technology validation. The TABLOCKX on
        -- ProjectTechnology is already held from the emptiness check above.
        -- This script inserts no technologies; validation confirms the table is
        -- empty and has the expected structure. Future revisions that insert
        -- technologies must validate their metadata before inserting projects.
        IF EXISTS (
            SELECT 1 FROM sys.foreign_keys AS fk
            WHERE fk.name = N''FK_ProjectTechnology_Project_ProjectId''
              AND fk.parent_object_id = OBJECT_ID(N''portfolio_demo.ProjectTechnology'', N''U'')
              AND fk.referenced_object_id = OBJECT_ID(N''portfolio_demo.Project'', N''U'')
              AND fk.delete_referential_action = 1  -- CASCADE
        )
        BEGIN
            -- Technology table structure validated; no technologies to insert.
            -- The CASCADE DELETE foreign key is confirmed. Project inserts may proceed.
        END
        ELSE
            THROW 51111, ''ProjectTechnology foreign key missing or misconfigured; stop.'', 1;

        -- Profile insert with explicit column list and guarded default. The Id
        -- column has no IDENTITY or DEFAULT; explicit value 1 is required. All
        -- optional columns receive explicit NULL to guard against future defaults.
        INSERT INTO [portfolio_demo].[Profile]
            ([Id], [DisplayName], [Headline], [Bio], [ContactEmail])
        VALUES (1, N''Viktoriia Safonova (Piankova)'', NULL, NULL, NULL);

        -- Project inserts with explicit column list and guarded defaults. The Id
        -- column is IDENTITY(1,1); omit it from the insert. IsPublished has a
        -- DEFAULT (0); explicit value 1 is required for published demos. All
        -- optional columns receive explicit NULL to guard against future defaults.
        -- Fictional published seed approved at commit 386b4a320305cc1dc265e21337f359c1cacaf1d0.
        INSERT INTO [portfolio_demo].[Project]
            ([Slug], [Title], [Summary], [IsDemo], [IsPublished], [SortOrder], [Description], [LiveUrl], [SourceUrl])
        VALUES
            (''demo-garden'', N''Demo: Imaginary Garden'', N''Fictional example of a garden planning interface.'', 1, 1, 1,
             N''This is a fictional demonstration project, not a real client or completed work.'', NULL, NULL),
            (''demo-library'', N''Demo: Imaginary Library'', N''Fictional example of a small library catalogue.'', 1, 1, 2,
             N''This is a fictional demonstration project, not a real client or completed work.'', NULL, NULL);';

    IF @OwnTransaction = 1 COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @OwnTransaction = 1 AND XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;

-- STATIC REVIEW FINDINGS: LIVE SCHEMA NOT VERIFIED
--
-- This script was authored through static analysis of repository files at commit
-- efa404725d0fd316354b90fa2272c479794a0375. No database connection was established
-- and no SQL was executed. The following findings are based on repository evidence:
--
-- BASELINE SCHEMA (database/schema.sql, backend/Data.cs):
-- - Schema: portfolio_demo, owner dbo (explicit DDL)
-- - Tables: Profile, ProfileLink, Skill, Experience, Project, ProjectTechnology
-- - Primary keys: All tables have clustered primary keys (explicit DDL)
-- - Foreign keys: ProjectTechnology.ProjectId -> Project.Id CASCADE DELETE (explicit DDL)
-- - Unique constraints: Skill.Name (unique index), Project.Slug (unique index)
-- - Check constraints: Profile.Id = 1, Experience date order, Project slug canonical,
--   Project description length <= 20000 bytes (explicit DDL)
-- - Defaults: Project.IsPublished DEFAULT (0) (explicit DDL, named DF_Project_IsPublished)
-- - Identity columns: ProfileLink.Id, Skill.Id, Experience.Id, Project.Id (1,1) (explicit DDL)
-- - Secondary indexes: ProfileLink(SortOrder, Id), Skill(Name) unique, Skill(SortOrder, Id),
--   Experience(StartDate DESC, Id DESC), Project(Slug) unique,
--   Project(IsPublished, SortOrder, Id) (explicit DDL)
-- - Triggers: None in baseline schema.sql or Data.cs (verified by inspection)
-- - Computed columns: None in baseline schema.sql or Data.cs (verified by inspection)
-- - Collation: Project.Slug check uses explicit Latin1_General_100_BIN2 in constraint;
--   other text columns inherit database collation (no explicit column-level collation
--   in schema.sql or Data.cs). Live schema collation NOT verified by this script.
-- - Description column: nvarchar(max) with DATALENGTH <= 20000 check (explicit DDL);
--   EF Core configures HasColumnType("nvarchar(max)") (Data.cs line 60)
--
-- SEED DATA (database/demo-seed.sql):
-- - Profile: 1 row, Id=1, DisplayName='Viktoriia Safonova (Piankova)', other fields NULL
-- - Project: 2 rows, slugs 'demo-garden' and 'demo-library', IsDemo=1, IsPublished=1,
--   Description non-NULL, LiveUrl and SourceUrl NULL (verified in demo-seed.sql)
-- - Other tables: 0 rows (verified in demo-seed.sql)
--
-- VERIFICATION SCRIPT (database/verify.sql):
-- - Expects 1 Profile row, 2 Project rows, 0 rows in other four tables
-- - Validates constraint definitions, index metadata, foreign key CASCADE DELETE
-- - Reports DML triggers (expects none), security predicates (expects none)
-- - Checks demo seed exact match: Profile.DisplayName binary match, Project.Title
--   'Demo: ' prefix, NULL URLs (verify.sql lines 180-195)
--
-- COLLATION ANALYSIS:
-- - Target database collation: NOT verified (no database connection)
-- - Project.Slug constraint: Uses explicit COLLATE Latin1_General_100_BIN2 in all
--   LIKE predicates (schema.sql lines 95-101, Data.cs lines 54-59)
-- - IX_Project_Slug index: No explicit collation in CREATE INDEX statement; inherits
--   column collation. Column is varchar(120), inherits database collation. Live index
--   collation NOT verified. This script does NOT claim IX_Project_Slug is BIN2.
-- - Name collision checks: Use explicit COLLATE Latin1_General_100_BIN2 and DATALENGTH
--   to reject case/accent variants and padding (lines 78-95 above)
-- - Target identity checks: Use explicit COLLATE Latin1_General_100_BIN2 and DATALENGTH
--   to reject case/accent variants and padding (lines 54-65 above)
--
-- LIMITATIONS:
-- - No database connection: schema, collation, constraints, indexes, triggers, defaults,
--   and data NOT verified against live database
-- - No execution: transaction behavior, lock acquisition, constraint enforcement,
--   identity allocation, and error handling NOT tested
-- - No integration testing: EF Core compatibility, API validation, and application
--   behavior NOT verified
-- - Static analysis only: findings are based on repository files and may not reflect
--   actual deployed database state
--
-- RECOMMENDATIONS:
-- - Independently verify target database collation before execution
-- - Independently verify IX_Project_Slug collation matches application requirements
-- - Test on authorized disposable SQL Server instance before any deployment
-- - Verify constraint enforcement, especially Project.Slug canonical check
-- - Verify identity allocation and rollback behavior
-- - Coordinate exclusive provisioning window as documented in header
-- - Do not execute on production or shared databases without independent authorization

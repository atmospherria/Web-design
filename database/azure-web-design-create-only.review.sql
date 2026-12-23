-- REVIEW DRAFT ONLY: DO NOT EXECUTE until independent backend review, target and
-- permissions reconfirmation, trigger review, recovery review, and approval.
-- Source: team-test-02 commit 14490a5b5bbf1ab7fc65299c9c81a784af49ca3d,
-- database/schema.sql and database/demo-seed.sql (neither modified).
-- Intended target: webdesign.database.windows.net / web_design. No USE, DROP,
-- ALTER, UPDATE, DELETE, MERGE, TRUNCATE, GRANT, or overwrite. Creates a fresh
-- namespace only; does not reconcile existing objects or write EF history.
-- This is a dedicated test project, NOT an assertion of disposability.
-- All DDL and seed inserts share one transaction. Run once, in a dedicated
-- session, with an error-stopping client. This script has not been executed.
--
-- Hard prerequisites: independently authenticate the TLS endpoint and database;
-- database-wide VIEW DEFINITION; sufficient create and insert permissions;
-- independently rule out server-level DDL triggers and external side effects;
-- coordinate an exclusive provisioning window preventing concurrent DDL, DML,
-- permission, and security-policy changes by all other actors. sp_getapplock
-- serializes only cooperating deployers and is not a substitute for that window.
-- Approve the fictional published content before execution: the project seed
-- explicitly sets IsPublished to 1. Do not execute before API validation review.
-- If an error occurs, stop; disconnect the session if a transaction remains open,
-- verify database state read-only, and investigate. Do not clean up with DROP.
-- Identity values can advance on rollback. Rollback is not a recovery strategy.

SET NOCOUNT ON;
IF @@TRANCOUNT <> 0
BEGIN
    SET XACT_ABORT OFF;
    THROW 51100, 'Dedicated session with no caller transaction required.', 1;
END;
SET XACT_ABORT ON;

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

BEGIN TRY
    BEGIN TRANSACTION;

    DECLARE @LockResult int;
    EXEC @LockResult = sys.sp_getapplock
        @Resource = N'portfolio_demo:create-only:web_design',
        @LockMode = N'Exclusive', @LockOwner = N'Transaction',
        @LockTimeout = 0, @DbPrincipal = N'public';
    IF @LockResult < 0
        THROW 51103, 'Cooperating deployment lock unavailable; stop.', 1;

    IF SCHEMA_ID(N'portfolio_demo') IS NOT NULL
        THROW 51104, 'portfolio_demo schema already exists; no reconciliation permitted.', 1;
    IF EXISTS (
        SELECT 1 FROM sys.objects AS o
        WHERE o.name IN (N'Profile', N'ProfileLink', N'Skill', N'Experience',
                         N'Project', N'ProjectTechnology', N'__EFMigrationsHistory')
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

    -- Newly created targets only. A noncooperating privileged actor can change
    -- metadata despite the application lock; the exclusive window is mandatory.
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
    -- the outer TRY/CATCH. Exclusive table locks persist through commit.
    EXEC sys.sp_executesql N'
        IF EXISTS (SELECT 1 FROM [portfolio_demo].[Profile] WITH (TABLOCKX, HOLDLOCK))
           OR EXISTS (SELECT 1 FROM [portfolio_demo].[ProfileLink] WITH (TABLOCKX, HOLDLOCK))
           OR EXISTS (SELECT 1 FROM [portfolio_demo].[Skill] WITH (TABLOCKX, HOLDLOCK))
           OR EXISTS (SELECT 1 FROM [portfolio_demo].[Experience] WITH (TABLOCKX, HOLDLOCK))
           OR EXISTS (SELECT 1 FROM [portfolio_demo].[Project] WITH (TABLOCKX, HOLDLOCK))
           OR EXISTS (SELECT 1 FROM [portfolio_demo].[ProjectTechnology] WITH (TABLOCKX, HOLDLOCK))
            THROW 51109, ''A seed target is not empty; stop.'', 1;

        INSERT INTO [portfolio_demo].[Profile]
            ([Id], [DisplayName], [Headline], [Bio], [ContactEmail])
        VALUES (1, N''Viktoriia Safonova (Piankova)'', NULL, NULL, NULL);

        INSERT INTO [portfolio_demo].[Project]
            ([Slug], [Title], [Summary], [IsDemo], [IsPublished], [SortOrder], [Description], [LiveUrl], [SourceUrl])
        VALUES
            (''demo-garden'', N''Demo: Imaginary Garden'', N''Fictional example of a garden planning interface.'', 1, 1, 1,
             N''This is a fictional demonstration project, not a real client or completed work.'', NULL, NULL),
            (''demo-library'', N''Demo: Imaginary Library'', N''Fictional example of a small library catalogue.'', 1, 1, 2,
             N''This is a fictional demonstration project, not a real client or completed work.'', NULL, NULL);';

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;

-- SQL Server baseline. Review database/README.md before use.
-- Require no caller transaction and database metadata visibility.
-- Refuse the namespace, project objects, or EF migration history; never reconcile in place.
SET NOCOUNT ON;

IF @@TRANCOUNT <> 0
BEGIN
    -- THROW honors XACT_ABORT; disable it to avoid aborting the caller's transaction.
    SET XACT_ABORT OFF;
    THROW 51002, 'Baseline requires no active transaction; caller transaction was not modified.', 1;
END;

SET XACT_ABORT ON;

-- In a dedicated session, an authorized operator must independently verify a disposable target.
-- Only after verification, edit BOTH values below to name and explicitly confirm that target.
DECLARE @ExpectedDatabase sysname = NULL;
DECLARE @ConfirmDisposableDatabase bit = 0;

IF @ExpectedDatabase IS NULL
    OR @ConfirmDisposableDatabase IS NULL
    OR @ConfirmDisposableDatabase <> 1
    OR DB_NAME() IS NULL
    OR DB_NAME() COLLATE Latin1_General_100_BIN2 <> @ExpectedDatabase COLLATE Latin1_General_100_BIN2
    OR DATALENGTH(DB_NAME()) <> DATALENGTH(@ExpectedDatabase)
    OR DB_ID() IS NULL
    OR DB_ID() <= 4
    THROW 51005, 'Target database mismatch or missing explicit disposable database confirmation.', 1;

IF ISNULL(HAS_PERMS_BY_NAME(DB_NAME(), 'DATABASE', 'VIEW DEFINITION'), 0) <> 1
    THROW 51003, 'Database VIEW DEFINITION permission is required for baseline preflight.', 1;

BEGIN TRY
    BEGIN TRANSACTION;

    IF SCHEMA_ID(N'portfolio_demo') IS NOT NULL
        THROW 51000, 'portfolio_demo already exists; baseline refused.', 1;
    IF EXISTS
    (
        SELECT 1
        FROM sys.objects AS o
        INNER JOIN sys.schemas AS s ON s.schema_id = o.schema_id
        WHERE o.name IN
        (
            N'Profile', N'ProfileLink', N'Skill', N'Experience',
            N'Project', N'ProjectTechnology', N'__EFMigrationsHistory'
        )
    )
        THROW 51001, 'A project object or EF migration history exists; baseline refused.', 1;

    -- Operator must also independently rule out server-level DDL triggers before use.
    IF EXISTS
    (
        SELECT 1
        FROM sys.triggers
        WHERE parent_class = 0 AND is_disabled = 0
    )
        THROW 51004, 'Enabled database DDL trigger exists; its side effects cannot be controlled.', 1;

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
    CREATE NONCLUSTERED INDEX [IX_ProfileLink_SortOrder_Id] ON [portfolio_demo].[ProfileLink] ([SortOrder], [Id]);

    CREATE TABLE [portfolio_demo].[Skill]
    (
        [Id] int IDENTITY(1,1) NOT NULL,
        [Name] nvarchar(80) NOT NULL,
        [Category] nvarchar(80) NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_Skill] PRIMARY KEY ([Id])
    );
    CREATE UNIQUE INDEX [IX_Skill_Name] ON [portfolio_demo].[Skill] ([Name]);
    CREATE NONCLUSTERED INDEX [IX_Skill_SortOrder_Id] ON [portfolio_demo].[Skill] ([SortOrder], [Id]);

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
    CREATE NONCLUSTERED INDEX [IX_Experience_StartDate_Id] ON [portfolio_demo].[Experience] ([StartDate] DESC, [Id] DESC);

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
        CONSTRAINT [CK_Project_Description_Length] CHECK ([Description] IS NULL OR DATALENGTH([Description]) <= 20000)
    );
    CREATE UNIQUE INDEX [IX_Project_Slug] ON [portfolio_demo].[Project] ([Slug]);
    CREATE NONCLUSTERED INDEX [IX_Project_IsPublished_SortOrder_Id] ON [portfolio_demo].[Project] ([IsPublished], [SortOrder], [Id]);

    CREATE TABLE [portfolio_demo].[ProjectTechnology]
    (
        [ProjectId] int NOT NULL,
        [Name] nvarchar(80) NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_ProjectTechnology] PRIMARY KEY ([ProjectId], [Name]),
        CONSTRAINT [FK_ProjectTechnology_Project_ProjectId] FOREIGN KEY ([ProjectId])
            REFERENCES [portfolio_demo].[Project] ([Id]) ON DELETE CASCADE
    );

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;

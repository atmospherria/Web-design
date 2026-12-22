-- SQL Server baseline. Review database/README.md before use.
-- Refuse an existing namespace or EF migration history; never reconcile in place.
SET NOCOUNT ON;
SET XACT_ABORT ON;

BEGIN TRY
    BEGIN TRANSACTION;

    IF SCHEMA_ID(N'portfolio_demo') IS NOT NULL
        THROW 51000, 'portfolio_demo already exists; baseline refused.', 1;
    IF OBJECT_ID(N'dbo.__EFMigrationsHistory', N'U') IS NOT NULL
        THROW 51001, 'EF migration history exists; review the target and choose one baseline path.', 1;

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

    CREATE TABLE [portfolio_demo].[Skill]
    (
        [Id] int IDENTITY(1,1) NOT NULL,
        [Name] nvarchar(80) NOT NULL,
        [Category] nvarchar(80) NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_Skill] PRIMARY KEY ([Id])
    );
    CREATE UNIQUE INDEX [IX_Skill_Name] ON [portfolio_demo].[Skill] ([Name]);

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
        CONSTRAINT [CK_Project_Description_Length] CHECK ([Description] IS NULL OR DATALENGTH([Description]) <= 20000)
    );
    CREATE UNIQUE INDEX [IX_Project_Slug] ON [portfolio_demo].[Project] ([Slug]);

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

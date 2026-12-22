-- SQL Server demo data only; review database/README.md before use.
-- Requires all six portfolio tables to be empty. Never merges or overwrites data.
SET NOCOUNT ON;

-- Reject caller-owned transactions without allowing THROW to roll them back.
IF @@TRANCOUNT > 0
BEGIN
    SET XACT_ABORT OFF;
    THROW 51016, 'Seed requires no active caller transaction.', 1;
END;

SET XACT_ABORT ON;

-- In a dedicated session, a future authorized operator must independently
-- verify a disposable target before editing BOTH values below.
DECLARE @ExpectedDatabase sysname = NULL;
DECLARE @ConfirmDisposableDatabase bit = 0;

IF @ExpectedDatabase IS NULL
   OR @ConfirmDisposableDatabase IS NULL
   OR @ConfirmDisposableDatabase <> 1
   OR DB_NAME() IS NULL
   OR DB_ID() IS NULL
   OR DB_NAME() COLLATE Latin1_General_100_BIN2 <> @ExpectedDatabase COLLATE Latin1_General_100_BIN2
   OR DATALENGTH(DB_NAME()) <> DATALENGTH(@ExpectedDatabase)
   OR DB_ID() <= 4
    THROW 51027, 'Target database mismatch or missing explicit disposable database confirmation.', 1;

-- Metadata visibility is required to verify tables and their triggers.
IF COALESCE(HAS_PERMS_BY_NAME(DB_NAME(), 'DATABASE', 'VIEW DEFINITION'), 0) <> 1
    THROW 51017, 'Database VIEW DEFINITION permission is required.', 1;

-- Reject missing objects and objects that are not user tables.
IF OBJECT_ID(N'[portfolio_demo].[Profile]', N'U') IS NULL
    THROW 51018, 'Profile is missing or is not a user table.', 1;
IF OBJECT_ID(N'[portfolio_demo].[ProfileLink]', N'U') IS NULL
    THROW 51019, 'ProfileLink is missing or is not a user table.', 1;
IF OBJECT_ID(N'[portfolio_demo].[Skill]', N'U') IS NULL
    THROW 51020, 'Skill is missing or is not a user table.', 1;
IF OBJECT_ID(N'[portfolio_demo].[Experience]', N'U') IS NULL
    THROW 51021, 'Experience is missing or is not a user table.', 1;
IF OBJECT_ID(N'[portfolio_demo].[Project]', N'U') IS NULL
    THROW 51022, 'Project is missing or is not a user table.', 1;
IF OBJECT_ID(N'[portfolio_demo].[ProjectTechnology]', N'U') IS NULL
    THROW 51023, 'ProjectTechnology is missing or is not a user table.', 1;

BEGIN TRY
    BEGIN TRANSACTION;

    -- Reject all security predicates: enabled policies can mask existing rows.
    IF EXISTS (
        SELECT 1
        FROM sys.security_predicates AS sp
        INNER JOIN sys.security_policies AS policy ON policy.object_id = sp.object_id
        WHERE sp.target_object_id IN (
            OBJECT_ID(N'[portfolio_demo].[Profile]', N'U'),
            OBJECT_ID(N'[portfolio_demo].[ProfileLink]', N'U'),
            OBJECT_ID(N'[portfolio_demo].[Skill]', N'U'),
            OBJECT_ID(N'[portfolio_demo].[Experience]', N'U'),
            OBJECT_ID(N'[portfolio_demo].[Project]', N'U'),
            OBJECT_ID(N'[portfolio_demo].[ProjectTechnology]', N'U')
        )
    )
        THROW 51025, 'A target table has a security policy predicate; filtered rows are unsafe.', 1;

    -- Reject unexpected insert-target columns and Project Id generation.
    IF (SELECT COUNT(*) FROM sys.columns
        WHERE object_id = OBJECT_ID(N'[portfolio_demo].[Profile]', N'U')) <> 5
       OR EXISTS (
           SELECT name
           FROM (VALUES (N'Id'), (N'DisplayName'), (N'Headline'), (N'Bio'), (N'ContactEmail')) AS expected(name)
           EXCEPT
           SELECT name FROM sys.columns
           WHERE object_id = OBJECT_ID(N'[portfolio_demo].[Profile]', N'U')
       )
       OR (SELECT COUNT(*) FROM sys.columns
           WHERE object_id = OBJECT_ID(N'[portfolio_demo].[Project]', N'U')) <> 10
       OR EXISTS (
           SELECT name
           FROM (VALUES (N'Id'), (N'Slug'), (N'Title'), (N'Summary'), (N'IsDemo'),
                        (N'IsPublished'), (N'SortOrder'), (N'Description'), (N'LiveUrl'), (N'SourceUrl')) AS expected(name)
           EXCEPT
           SELECT name FROM sys.columns
           WHERE object_id = OBJECT_ID(N'[portfolio_demo].[Project]', N'U')
       )
       OR NOT EXISTS (
           SELECT 1 FROM sys.columns
           WHERE object_id = OBJECT_ID(N'[portfolio_demo].[Project]', N'U')
             AND name = N'Id'
             AND is_identity = 1
             AND default_object_id = 0
       )
        THROW 51026, 'Insert target columns or Project Id generation do not match the baseline; seed refused.', 1;

    -- Exclusive serializable table locks protect the empty checks through commit.
    IF EXISTS (SELECT 1 FROM [portfolio_demo].[Profile] WITH (TABLOCKX, HOLDLOCK))
        THROW 51010, 'Profile is not empty; seed refused.', 1;
    IF EXISTS (SELECT 1 FROM [portfolio_demo].[ProfileLink] WITH (TABLOCKX, HOLDLOCK))
        THROW 51011, 'ProfileLink is not empty; seed refused.', 1;
    IF EXISTS (SELECT 1 FROM [portfolio_demo].[Skill] WITH (TABLOCKX, HOLDLOCK))
        THROW 51012, 'Skill is not empty; seed refused.', 1;
    IF EXISTS (SELECT 1 FROM [portfolio_demo].[Experience] WITH (TABLOCKX, HOLDLOCK))
        THROW 51013, 'Experience is not empty; seed refused.', 1;
    IF EXISTS (SELECT 1 FROM [portfolio_demo].[Project] WITH (TABLOCKX, HOLDLOCK))
        THROW 51014, 'Project is not empty; seed refused.', 1;
    IF EXISTS (SELECT 1 FROM [portfolio_demo].[ProjectTechnology] WITH (TABLOCKX, HOLDLOCK))
        THROW 51015, 'ProjectTechnology is not empty; seed refused.', 1;

-- Table locks are already held; reject all DML triggers, including disabled ones.
IF EXISTS (
    SELECT 1
    FROM sys.triggers
    WHERE parent_class = 1
      AND parent_id IN (
          OBJECT_ID(N'[portfolio_demo].[Profile]', N'U'),
          OBJECT_ID(N'[portfolio_demo].[ProfileLink]', N'U'),
          OBJECT_ID(N'[portfolio_demo].[Skill]', N'U'),
          OBJECT_ID(N'[portfolio_demo].[Experience]', N'U'),
          OBJECT_ID(N'[portfolio_demo].[Project]', N'U'),
          OBJECT_ID(N'[portfolio_demo].[ProjectTechnology]', N'U')
      )
)
    THROW 51024, 'A target table has a DML trigger; seed refused.', 1;

    INSERT INTO [portfolio_demo].[Profile] ([Id], [DisplayName], [Headline], [Bio], [ContactEmail])
    VALUES (1, N'Viktoriia Safonova (Piankova)', NULL, NULL, NULL);

    -- These published examples are entirely fictional, not claims of real work.
    INSERT INTO [portfolio_demo].[Project]
        ([Slug], [Title], [Summary], [IsDemo], [IsPublished], [SortOrder], [Description], [LiveUrl], [SourceUrl])
    VALUES
        ('demo-garden', N'Demo: Imaginary Garden', N'Fictional example of a garden planning interface.', 1, 1, 1,
         N'This is a fictional demonstration project, not a real client or completed work.', NULL, NULL),
        ('demo-library', N'Demo: Imaginary Library', N'Fictional example of a small library catalogue.', 1, 1, 2,
         N'This is a fictional demonstration project, not a real client or completed work.', NULL, NULL);

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;

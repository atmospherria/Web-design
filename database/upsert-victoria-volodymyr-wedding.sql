-- Upsert Victoria & Volodymyr wedding invitation portfolio record.
-- Review database/README.md before use. Safe to rerun.
--
-- IMPORTANT LIMITATIONS AND REQUIREMENTS:
--
-- 1. This script preserves existing SourceUrl values on update without validation.
--    If an existing row has an invalid SourceUrl (not a valid HTTPS URL), the script
--    will preserve that invalid value, and PortfolioReader will throw
--    InvalidPublicContentException when reading the row. Before running this script,
--    use database/preflight.sql to inspect existing Project rows and verify that any
--    existing SourceUrl values are either NULL or valid HTTPS URLs. If invalid values
--    exist, manually correct them before running this upsert script.
--
-- 2. Column validation checks for the presence and count of expected column names but
--    does not verify data types, lengths, nullability, constraints, indexes, or the
--    absence of unexpected additional columns. The validation is a baseline name check
--    only, not a complete schema verification. Independently verify that the actual
--    schema matches database/schema.sql before use.
--
-- 3. This script assumes IMPLICIT_TRANSACTIONS is OFF (the SQL Server default). If
--    IMPLICIT_TRANSACTIONS is ON, the script's transaction logic may behave incorrectly.
--    Run this script in a dedicated session with default transaction settings.
--
-- 4. The final verification output will show this record in the "All published non-demo
--    projects" query. The verify.sql script's DemoProjectMismatchCount will count this
--    row because it is not a demo project (IsDemo = 0) and has a LiveUrl. This is
--    expected and correct behavior; DemoProjectMismatchCount is an informational check
--    for the shipped demo seed, not a validation failure for real projects.

SET NOCOUNT ON;

-- Reject caller-owned transactions without allowing THROW to roll them back.
IF @@TRANCOUNT > 0
BEGIN
    SET XACT_ABORT OFF;
    THROW 51050, 'Upsert requires no active caller transaction.', 1;
END;

SET XACT_ABORT ON;

-- In a dedicated session, an authorized operator must independently verify the target
-- before editing BOTH values below to name and explicitly confirm that target.
DECLARE @ExpectedDatabase sysname = NULL;
DECLARE @ConfirmTargetDatabase bit = 0;

IF @ExpectedDatabase IS NULL
   OR @ConfirmTargetDatabase IS NULL
   OR @ConfirmTargetDatabase <> 1
   OR DB_NAME() IS NULL
   OR DB_ID() IS NULL
   OR DB_NAME() COLLATE Latin1_General_100_BIN2 <> @ExpectedDatabase COLLATE Latin1_General_100_BIN2
   OR DATALENGTH(DB_NAME()) <> DATALENGTH(@ExpectedDatabase)
    THROW 51051, 'Target database mismatch or missing explicit target database confirmation.', 1;

-- Metadata visibility is required to verify tables and columns.
IF COALESCE(HAS_PERMS_BY_NAME(DB_NAME(), 'DATABASE', 'VIEW DEFINITION'), 0) <> 1
    THROW 51052, 'Database VIEW DEFINITION permission is required.', 1;

-- Verify required tables exist and are user tables.
IF OBJECT_ID(N'[portfolio_demo].[Project]', N'U') IS NULL
    THROW 51053, 'portfolio_demo.Project is missing or is not a user table.', 1;
IF OBJECT_ID(N'[portfolio_demo].[ProjectTechnology]', N'U') IS NULL
    THROW 51054, 'portfolio_demo.ProjectTechnology is missing or is not a user table.', 1;

-- Verify Project table has the expected columns by name and count.
-- This check does NOT verify data types, lengths, nullability, constraints, or indexes.
-- It only confirms that exactly these 10 named columns exist; it does not detect
-- unexpected additional columns or verify that these columns have the correct definitions.
IF NOT EXISTS (
    SELECT 1
    FROM sys.columns
    WHERE object_id = OBJECT_ID(N'[portfolio_demo].[Project]', N'U')
      AND name IN (N'Id', N'Slug', N'Title', N'Summary', N'IsDemo', N'IsPublished', 
                   N'SortOrder', N'Description', N'LiveUrl', N'SourceUrl')
    GROUP BY object_id
    HAVING COUNT(*) = 10
)
    THROW 51055, 'Project table column set does not match baseline; upsert refused.', 1;

-- Verify ProjectTechnology table has the expected columns by name and count.
-- This check does NOT verify data types, lengths, nullability, constraints, or indexes.
-- It only confirms that exactly these 3 named columns exist; it does not detect
-- unexpected additional columns or verify that these columns have the correct definitions.
IF NOT EXISTS (
    SELECT 1
    FROM sys.columns
    WHERE object_id = OBJECT_ID(N'[portfolio_demo].[ProjectTechnology]', N'U')
      AND name IN (N'ProjectId', N'Name', N'SortOrder')
    GROUP BY object_id
    HAVING COUNT(*) = 3
)
    THROW 51056, 'ProjectTechnology table column set does not match baseline; upsert refused.', 1;

BEGIN TRY
    BEGIN TRANSACTION;

    -- Project data to upsert. N-prefix used for all text literals per task requirements.
    DECLARE @Slug varchar(120) = N'victoria-volodymyr-wedding';
    DECLARE @Title nvarchar(150) = N'Victoria & Volodymyr – Wedding Invitation';
    DECLARE @Summary nvarchar(300) = N'Multilingual (EN/RU/UA) wedding invitation website with event timeline, venue map, photo gallery and RSVP form.';
    DECLARE @Description nvarchar(max) = N'A wedding invitation website built with HTML, CSS and JavaScript and hosted on GitHub Pages.';
    DECLARE @LiveUrl nvarchar(2048) = N'https://atmospherria.github.io/victoria-volodymyr-wedding/';
    DECLARE @IsDemo bit = 0;
    DECLARE @IsPublished bit = 1;

    -- Technologies to insert (Name, SortOrder).
    DECLARE @Technologies TABLE (Name nvarchar(80) NOT NULL, SortOrder int NOT NULL);
    INSERT INTO @Technologies (Name, SortOrder) VALUES
        (N'HTML', 1),
        (N'CSS', 2),
        (N'JavaScript', 3);

    -- Use SERIALIZABLE isolation to prevent phantom reads and ensure consistent duplicate
    -- detection and technology validation throughout the transaction. This prevents
    -- concurrent inserts from creating duplicates or conflicts between our validation
    -- checks and our writes.
    SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;

    DECLARE @ExistingProjectId int = NULL;
    DECLARE @ExistingSlug varchar(120) = NULL;
    DECLARE @ExistingSourceUrl nvarchar(2048) = NULL;
    DECLARE @ExistingSortOrder int = NULL;
    DECLARE @MatchCount int = 0;

    -- Lock and count the entire OR-match set to detect multiple matches across distinct
    -- categories (slug-only vs URL-only). HOLDLOCK with SERIALIZABLE prevents phantoms.
    SELECT @MatchCount = COUNT(*)
    FROM [portfolio_demo].[Project] WITH (HOLDLOCK)
    WHERE [Slug] = @Slug OR [LiveUrl] = @LiveUrl;

    -- Reject multiple matches before attempting to select a single row.
    IF @MatchCount > 1
        THROW 51057, 'Multiple projects match Slug or LiveUrl; cannot determine unique record to update.', 1;

    -- Now that we've verified at most one match exists, retrieve that single row if present.
    -- UPDLOCK prevents concurrent modifications to the matched row.
    IF @MatchCount = 1
    BEGIN
        SELECT @ExistingProjectId = p.[Id],
               @ExistingSlug = p.[Slug],
               @ExistingSourceUrl = p.[SourceUrl],
               @ExistingSortOrder = p.[SortOrder]
        FROM [portfolio_demo].[Project] AS p WITH (UPDLOCK)
        WHERE p.[Slug] = @Slug OR p.[LiveUrl] = @LiveUrl;
    END;

    -- If a match exists but has a different Slug, reject the operation.
    -- Use explicit BIN2 collation to ensure exact binary comparison, since the column's
    -- inherited collation (database default, likely Latin1_General_CI_AS) is case-insensitive,
    -- while the unique index and constraint enforce binary uniqueness (Latin1_General_100_BIN2).
    IF @ExistingProjectId IS NOT NULL 
       AND (@ExistingSlug COLLATE Latin1_General_100_BIN2 <> @Slug COLLATE Latin1_General_100_BIN2
            OR DATALENGTH(@ExistingSlug) <> DATALENGTH(@Slug))
        THROW 51058, 'Matched project has a different Slug; cannot safely update.', 1;

    IF @ExistingProjectId IS NOT NULL
    BEGIN
        -- UPDATE existing record, preserving SourceUrl and SortOrder.
        -- IMPORTANT: This preserves the existing SourceUrl value without validation.
        -- If the existing SourceUrl is invalid (not NULL and not a valid HTTPS URL),
        -- PortfolioReader will throw InvalidPublicContentException when reading this row.
        -- The operator must verify existing SourceUrl validity using preflight.sql before
        -- running this script, and manually correct any invalid values.
        UPDATE [portfolio_demo].[Project]
        SET [Title] = @Title,
            [Summary] = @Summary,
            [Description] = @Description,
            [LiveUrl] = @LiveUrl,
            [IsDemo] = @IsDemo,
            [IsPublished] = @IsPublished
            -- SourceUrl and SortOrder are intentionally NOT updated.
        WHERE [Id] = @ExistingProjectId;

        -- Verify existing technologies do not conflict with the new set.
        -- SERIALIZABLE isolation prevents phantom inserts during this validation.
        
        -- Check if there are any existing technologies not in the new set.
        IF EXISTS (
            SELECT 1
            FROM [portfolio_demo].[ProjectTechnology] WITH (HOLDLOCK)
            WHERE [ProjectId] = @ExistingProjectId
              AND [Name] NOT IN (SELECT [Name] FROM @Technologies)
        )
            THROW 51059, 'Existing project has technologies not in the new set; manual reconciliation required.', 1;

        -- Check if any of the new technologies already exist with different SortOrder values.
        IF EXISTS (
            SELECT 1
            FROM [portfolio_demo].[ProjectTechnology] AS pt WITH (HOLDLOCK)
            INNER JOIN @Technologies AS t ON pt.[Name] = t.[Name]
            WHERE pt.[ProjectId] = @ExistingProjectId
              AND pt.[SortOrder] <> t.[SortOrder]
        )
            THROW 51060, 'Existing technologies have conflicting SortOrder values; manual reconciliation required.', 1;

        -- Insert any new technologies that don't already exist.
        -- We've verified no conflicts exist, so we only need to insert missing technologies.
        -- MERGE is not necessary here since we've already validated that existing rows
        -- have correct SortOrder values.
        INSERT INTO [portfolio_demo].[ProjectTechnology] ([ProjectId], [Name], [SortOrder])
        SELECT @ExistingProjectId, t.[Name], t.[SortOrder]
        FROM @Technologies AS t
        WHERE NOT EXISTS (
            SELECT 1
            FROM [portfolio_demo].[ProjectTechnology] AS pt
            WHERE pt.[ProjectId] = @ExistingProjectId
              AND pt.[Name] = t.[Name]
        );
    END
    ELSE
    BEGIN
        -- INSERT new record.
        -- Calculate SortOrder as MAX(SortOrder) + 1, or 1 if table is empty.
        -- SERIALIZABLE isolation prevents concurrent inserts from causing SortOrder collisions.
        DECLARE @NewSortOrder int;
        SELECT @NewSortOrder = COALESCE(MAX([SortOrder]), 0) + 1
        FROM [portfolio_demo].[Project] WITH (HOLDLOCK);

        INSERT INTO [portfolio_demo].[Project]
            ([Slug], [Title], [Summary], [Description], [LiveUrl], [SourceUrl], 
             [IsDemo], [IsPublished], [SortOrder])
        VALUES
            (@Slug, @Title, @Summary, @Description, @LiveUrl, NULL,
             @IsDemo, @IsPublished, @NewSortOrder);

        SET @ExistingProjectId = SCOPE_IDENTITY();

        -- Insert technologies for the new project.
        INSERT INTO [portfolio_demo].[ProjectTechnology] ([ProjectId], [Name], [SortOrder])
        SELECT @ExistingProjectId, [Name], [SortOrder]
        FROM @Technologies;
    END;

    COMMIT TRANSACTION;

    -- Read-only verification queries showing the upserted record and its technologies.
    PRINT 'Upsert completed successfully.';
    PRINT '';
    PRINT 'Project record:';
    SELECT [Id], [Slug], [Title], [Summary], [Description], [LiveUrl], [SourceUrl],
           [IsDemo], [IsPublished], [SortOrder]
    FROM [portfolio_demo].[Project]
    WHERE [Id] = @ExistingProjectId;

    PRINT '';
    PRINT 'Project technologies:';
    SELECT [ProjectId], [Name], [SortOrder]
    FROM [portfolio_demo].[ProjectTechnology]
    WHERE [ProjectId] = @ExistingProjectId
    ORDER BY [SortOrder], [Name];

    PRINT '';
    PRINT 'Verification: All published non-demo projects:';
    SELECT [Id], [Slug], [Title], [IsDemo], [IsPublished], [SortOrder]
    FROM [portfolio_demo].[Project]
    WHERE [IsPublished] = 1 AND [IsDemo] = 0
    ORDER BY [SortOrder], [Id];

END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;

-- Upsert Victoria & Volodymyr wedding invitation portfolio record.
-- Review database/README.md before use. Safe to rerun.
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

-- Verify Project table has the expected columns.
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

-- Verify ProjectTechnology table has the expected columns.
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

    -- Project data to upsert.
    DECLARE @Slug varchar(120) = 'victoria-volodymyr-wedding';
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

    -- Serializable isolation with table locks protects lookup and SortOrder calculation
    -- against concurrent inserts throughout the transaction.
    DECLARE @ExistingProjectId int = NULL;
    DECLARE @ExistingSlug varchar(120) = NULL;
    DECLARE @ExistingSourceUrl nvarchar(2048) = NULL;
    DECLARE @ExistingSortOrder int = NULL;

    -- Find existing record by Slug or LiveUrl with exclusive lock to prevent concurrent modifications.
    SELECT TOP 1
        @ExistingProjectId = p.[Id],
        @ExistingSlug = p.[Slug],
        @ExistingSourceUrl = p.[SourceUrl],
        @ExistingSortOrder = p.[SortOrder]
    FROM [portfolio_demo].[Project] AS p WITH (UPDLOCK, HOLDLOCK)
    WHERE p.[Slug] = @Slug OR p.[LiveUrl] = @LiveUrl;

    -- If more than one row matches, raise an error.
    IF EXISTS (
        SELECT 1
        FROM [portfolio_demo].[Project]
        WHERE ([Slug] = @Slug OR [LiveUrl] = @LiveUrl)
        GROUP BY CASE WHEN [Slug] = @Slug THEN 1 ELSE 0 END, CASE WHEN [LiveUrl] = @LiveUrl THEN 1 ELSE 0 END
        HAVING COUNT(*) > 1
    )
        THROW 51057, 'Multiple projects match Slug or LiveUrl; cannot determine unique record to update.', 1;

    -- If a match exists but has a different Slug, raise an error.
    IF @ExistingProjectId IS NOT NULL AND @ExistingSlug <> @Slug
        THROW 51058, 'Matched project has a different Slug; cannot safely update.', 1;

    IF @ExistingProjectId IS NOT NULL
    BEGIN
        -- UPDATE existing record, preserving SourceUrl and SortOrder.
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
        -- Check if there are any existing technologies not in the new set.
        IF EXISTS (
            SELECT 1
            FROM [portfolio_demo].[ProjectTechnology]
            WHERE [ProjectId] = @ExistingProjectId
              AND [Name] NOT IN (SELECT [Name] FROM @Technologies)
        )
            THROW 51059, 'Existing project has technologies not in the new set; manual reconciliation required.', 1;

        -- Check if any of the new technologies already exist with different SortOrder values.
        IF EXISTS (
            SELECT 1
            FROM [portfolio_demo].[ProjectTechnology] AS pt
            INNER JOIN @Technologies AS t ON pt.[Name] = t.[Name]
            WHERE pt.[ProjectId] = @ExistingProjectId
              AND pt.[SortOrder] <> t.[SortOrder]
        )
            THROW 51060, 'Existing technologies have conflicting SortOrder values; manual reconciliation required.', 1;

        -- Insert or update technologies (upsert pattern).
        -- Since we've verified no conflicts, we can safely merge.
        MERGE [portfolio_demo].[ProjectTechnology] AS target
        USING @Technologies AS source
        ON target.[ProjectId] = @ExistingProjectId AND target.[Name] = source.[Name]
        WHEN MATCHED THEN
            UPDATE SET [SortOrder] = source.[SortOrder]
        WHEN NOT MATCHED BY TARGET THEN
            INSERT ([ProjectId], [Name], [SortOrder])
            VALUES (@ExistingProjectId, source.[Name], source.[SortOrder]);
    END
    ELSE
    BEGIN
        -- INSERT new record.
        -- Calculate SortOrder as MAX(SortOrder) + 1, or 1 if table is empty.
        -- Table lock prevents concurrent inserts from causing SortOrder collisions.
        DECLARE @NewSortOrder int;
        SELECT @NewSortOrder = COALESCE(MAX([SortOrder]), 0) + 1
        FROM [portfolio_demo].[Project] WITH (TABLOCKX, HOLDLOCK);

        INSERT INTO [portfolio_demo].[Project]
            ([Slug], [Title], [Summary], [Description], [LiveUrl], [SourceUrl], 
             [IsDemo], [IsPublished], [SortOrder])
        VALUES
            (@Slug, @Title, @Summary, @Description, @LiveUrl, NULL,
             @IsDemo, @IsPublished, @NewSortOrder);

        SET @ExistingProjectId = SCOPE_IDENTITY();

        -- Insert technologies.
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

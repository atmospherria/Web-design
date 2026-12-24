-- SQL Server production data seed; review database/README.md and RUN-PRODUCTION-SEED.md before use.
-- Updates Profile Id=1 and inserts Skills and Experience. Idempotent, preserves unrelated rows.
-- Requires Profile Id=1 to exist; aborts if missing. Never deletes, drops, or truncates.
SET NOCOUNT ON;

-- Reject caller-owned transactions without allowing THROW to roll them back.
IF @@TRANCOUNT > 0
BEGIN
    SET XACT_ABORT OFF;
    THROW 51050, 'Production seed requires no active caller transaction.', 1;
END;

SET XACT_ABORT ON;

-- In a dedicated session, an authorized operator must independently verify the target
-- and review all values below before editing BOTH confirmation variables.
-- Intended target: webdesign.database.windows.net (operator verifies endpoint independently).
-- Database: web_design
-- Schema: portfolio_demo
DECLARE @ExpectedDatabase sysname = N'web_design';
DECLARE @ConfirmProductionSeed bit = 0;

IF @ExpectedDatabase IS NULL
   OR @ConfirmProductionSeed IS NULL
   OR @ConfirmProductionSeed <> 1
   OR DB_NAME() IS NULL
   OR DB_ID() IS NULL
   OR DB_NAME() COLLATE Latin1_General_100_BIN2 <> @ExpectedDatabase COLLATE Latin1_General_100_BIN2
   OR DATALENGTH(DB_NAME()) <> DATALENGTH(@ExpectedDatabase)
    THROW 51051, 'Target database mismatch or missing explicit production seed confirmation.', 1;

-- Metadata visibility is required to verify tables and their triggers.
IF COALESCE(HAS_PERMS_BY_NAME(DB_NAME(), 'DATABASE', 'VIEW DEFINITION'), 0) <> 1
    THROW 51052, 'Database VIEW DEFINITION permission is required.', 1;

-- Reject missing objects and objects that are not user tables.
IF OBJECT_ID(N'[portfolio_demo].[Profile]', N'U') IS NULL
    THROW 51053, 'Profile is missing or is not a user table.', 1;
IF OBJECT_ID(N'[portfolio_demo].[Skill]', N'U') IS NULL
    THROW 51054, 'Skill is missing or is not a user table.', 1;
IF OBJECT_ID(N'[portfolio_demo].[Experience]', N'U') IS NULL
    THROW 51055, 'Experience is missing or is not a user table.', 1;

BEGIN TRY
    BEGIN TRANSACTION;

    -- Reject all security predicates: enabled policies can mask existing rows.
    IF EXISTS (
        SELECT 1
        FROM sys.security_predicates AS sp
        INNER JOIN sys.security_policies AS policy ON policy.object_id = sp.object_id
        WHERE sp.target_object_id IN (
            OBJECT_ID(N'[portfolio_demo].[Profile]', N'U'),
            OBJECT_ID(N'[portfolio_demo].[Skill]', N'U'),
            OBJECT_ID(N'[portfolio_demo].[Experience]', N'U')
        )
    )
        THROW 51056, 'A target table has a security policy predicate; filtered rows are unsafe.', 1;

    -- Reject unexpected target columns.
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
           WHERE object_id = OBJECT_ID(N'[portfolio_demo].[Skill]', N'U')) <> 4
       OR EXISTS (
           SELECT name
           FROM (VALUES (N'Id'), (N'Name'), (N'Category'), (N'SortOrder')) AS expected(name)
           EXCEPT
           SELECT name FROM sys.columns
           WHERE object_id = OBJECT_ID(N'[portfolio_demo].[Skill]', N'U')
       )
       OR (SELECT COUNT(*) FROM sys.columns
           WHERE object_id = OBJECT_ID(N'[portfolio_demo].[Experience]', N'U')) <> 6
       OR EXISTS (
           SELECT name
           FROM (VALUES (N'Id'), (N'Company'), (N'RoleTitle'), (N'Summary'), (N'StartDate'), (N'EndDate')) AS expected(name)
           EXCEPT
           SELECT name FROM sys.columns
           WHERE object_id = OBJECT_ID(N'[portfolio_demo].[Experience]', N'U')
       )
        THROW 51057, 'Target columns do not match the baseline; production seed refused.', 1;

    -- Reject all DML triggers, including disabled ones.
    IF EXISTS (
        SELECT 1
        FROM sys.triggers
        WHERE parent_class = 1
          AND parent_id IN (
              OBJECT_ID(N'[portfolio_demo].[Profile]', N'U'),
              OBJECT_ID(N'[portfolio_demo].[Skill]', N'U'),
              OBJECT_ID(N'[portfolio_demo].[Experience]', N'U')
          )
    )
        THROW 51058, 'A target table has a DML trigger; production seed refused.', 1;

    -- Profile Id=1 must exist; abort if missing.
    IF NOT EXISTS (SELECT 1 FROM [portfolio_demo].[Profile] WITH (UPDLOCK, HOLDLOCK) WHERE [Id] = 1)
        THROW 51059, 'Profile Id=1 does not exist; production seed refused.', 1;

    -- Declare table variables to capture OUTPUT results.
    DECLARE @ProfileOutput TABLE ([Id] int);
    DECLARE @SkillOutput TABLE ([Action] nvarchar(10));
    DECLARE @ExperienceOutput TABLE ([Action] nvarchar(10));

    -- Update Profile Id=1: preserve DisplayName, update Headline, Bio, ContactEmail.
    -- DisplayName remains as-is per owner instruction.
    UPDATE [portfolio_demo].[Profile]
    SET
        [Headline] = N'Full-stack Software Engineer · ASP.NET Core and Creatio CRM',
        [Bio] = N'Full-stack software engineer with experience in ASP.NET Core, Creatio CRM, and microservices. I build web applications and automate business processes. I hold a master''s degree in Software Engineering from National Aviation University.',
        [ContactEmail] = N'tnstp35@gmail.com'
    OUTPUT INSERTED.[Id] INTO @ProfileOutput([Id])
    WHERE [Id] = 1;

    -- Insert or update Skills. Match on unique Name, preserve existing Id.
    -- Use MERGE for idempotent upsert with concurrency protection.
    MERGE [portfolio_demo].[Skill] WITH (HOLDLOCK) AS target
    USING (
        VALUES
            -- Languages & Markup (1-8)
            (N'C#', N'Languages & Markup', 1),
            (N'JavaScript', N'Languages & Markup', 2),
            (N'TypeScript', N'Languages & Markup', 3),
            (N'SQL', N'Languages & Markup', 4),
            (N'T-SQL', N'Languages & Markup', 5),
            (N'HTML', N'Languages & Markup', 6),
            (N'CSS', N'Languages & Markup', 7),
            (N'XML', N'Languages & Markup', 8),
            -- Frameworks & Libraries (9-21)
            (N'ASP.NET Core', N'Frameworks & Libraries', 9),
            (N'ASP.NET', N'Frameworks & Libraries', 10),
            (N'ASP.NET MVC', N'Frameworks & Libraries', 11),
            (N'ASP.NET Web API', N'Frameworks & Libraries', 12),
            (N'.NET Framework', N'Frameworks & Libraries', 13),
            (N'.NET', N'Frameworks & Libraries', 14),
            (N'Entity Framework Core', N'Frameworks & Libraries', 15),
            (N'Entity Framework', N'Frameworks & Libraries', 16),
            (N'Angular', N'Frameworks & Libraries', 17),
            (N'AngularJS', N'Frameworks & Libraries', 18),
            (N'jQuery', N'Frameworks & Libraries', 19),
            (N'WPF', N'Frameworks & Libraries', 20),
            (N'LINQ', N'Frameworks & Libraries', 21),
            -- Databases (22-24)
            (N'SQL Server', N'Databases', 22),
            (N'PostgreSQL', N'Databases', 23),
            (N'Oracle', N'Databases', 24),
            -- Platforms & Tools (25-33)
            (N'Creatio CRM', N'Platforms & Tools', 25),
            (N'Azure (fundamentals)', N'Platforms & Tools', 26),
            (N'Git', N'Platforms & Tools', 27),
            (N'GitHub', N'Platforms & Tools', 28),
            (N'GitLab', N'Platforms & Tools', 29),
            (N'Visual Studio', N'Platforms & Tools', 30),
            (N'Jira', N'Platforms & Tools', 31),
            (N'Jenkins', N'Platforms & Tools', 32),
            (N'TeamCity', N'Platforms & Tools', 33),
            -- Architecture & Practices (34-39)
            (N'REST API', N'Architecture & Practices', 34),
            (N'Microservices', N'Architecture & Practices', 35),
            (N'Unit Testing', N'Architecture & Practices', 36),
            (N'Integration Testing', N'Architecture & Practices', 37),
            (N'Async Programming', N'Architecture & Practices', 38),
            (N'Multithreading', N'Architecture & Practices', 39)
    ) AS source ([Name], [Category], [SortOrder])
    ON target.[Name] = source.[Name]
    WHEN MATCHED THEN
        UPDATE SET
            [Category] = source.[Category],
            [SortOrder] = source.[SortOrder]
    WHEN NOT MATCHED BY TARGET THEN
        INSERT ([Name], [Category], [SortOrder])
        VALUES (source.[Name], source.[Category], source.[SortOrder])
    OUTPUT $action INTO @SkillOutput([Action]);

    -- Check for ambiguous Experience records before MERGE.
    -- Detect multiple rows with same Company and StartDate (exact or year-month collision).
    IF EXISTS (
        SELECT [Company], CAST([StartDate] AS date)
        FROM [portfolio_demo].[Experience] WITH (UPDLOCK, HOLDLOCK)
        WHERE [Company] IN (N'EPAM Systems', N'ITExpert', N'BanzaIT (TSI)')
        GROUP BY [Company], CAST([StartDate] AS date)
        HAVING COUNT(*) > 1
    )
    OR EXISTS (
        SELECT [Company], YEAR([StartDate]), MONTH([StartDate])
        FROM [portfolio_demo].[Experience] WITH (UPDLOCK, HOLDLOCK)
        WHERE [Company] IN (N'EPAM Systems', N'ITExpert', N'BanzaIT (TSI)')
        GROUP BY [Company], YEAR([StartDate]), MONTH([StartDate])
        HAVING COUNT(*) > 1
    )
    OR EXISTS (
        SELECT 1
        FROM [portfolio_demo].[Experience] WITH (UPDLOCK, HOLDLOCK)
        WHERE ([Company] = N'EPAM Systems' AND [StartDate] >= '2022-05-01' AND [StartDate] < '2022-06-01' AND [StartDate] <> '2022-05-01')
           OR ([Company] = N'ITExpert' AND [StartDate] >= '2021-07-01' AND [StartDate] < '2021-08-01' AND [StartDate] <> '2021-07-01')
           OR ([Company] = N'BanzaIT (TSI)' AND [StartDate] >= '2019-03-01' AND [StartDate] < '2019-04-01' AND [StartDate] <> '2019-03-01')
    )
        THROW 51060, 'Experience table contains ambiguous rows with same Company and StartDate; manual review required.', 1;

    -- Insert or update Experience. Match on Company and StartDate as stable key.
    -- Use MERGE for idempotent upsert with concurrency protection.
    MERGE [portfolio_demo].[Experience] WITH (HOLDLOCK) AS target
    USING (
        VALUES
            (N'EPAM Systems', N'Full Stack Developer', N'Developed and supported a document review portal and a .NET add-in for Microsoft Word. Created and updated XML schemas, built WPF features, and fixed defects.', '2022-05-01', NULL),
            (N'ITExpert', N'Full-stack CRM Developer', N'Developed Creatio CRM features and automated business processes. Designed parts of the architecture, built microservices, wrote unit tests, and fixed defects.', '2021-07-01', '2022-02-01'),
            (N'BanzaIT (TSI)', N'CRM Developer', N'Helped integrate Creatio CRM with a banking system. Developed customer profile features and automated internal processes. Wrote SQL scripts and reports, built microservices, and fixed defects.', '2019-03-01', '2021-05-01')
    ) AS source ([Company], [RoleTitle], [Summary], [StartDate], [EndDate])
    ON target.[Company] = source.[Company] AND target.[StartDate] = source.[StartDate]
    WHEN MATCHED THEN
        UPDATE SET
            [RoleTitle] = source.[RoleTitle],
            [Summary] = source.[Summary],
            [EndDate] = source.[EndDate]
    WHEN NOT MATCHED BY TARGET THEN
        INSERT ([Company], [RoleTitle], [Summary], [StartDate], [EndDate])
        VALUES (source.[Company], source.[RoleTitle], source.[Summary], source.[StartDate], source.[EndDate])
    OUTPUT $action INTO @ExperienceOutput([Action]);

    COMMIT TRANSACTION;

    -- Compute counts from OUTPUT results after successful commit.
    DECLARE @ProfileUpdateCount int = (SELECT COUNT(*) FROM @ProfileOutput);
    DECLARE @SkillInsertCount int = (SELECT COUNT(*) FROM @SkillOutput WHERE [Action] = 'INSERT');
    DECLARE @SkillUpdateCount int = (SELECT COUNT(*) FROM @SkillOutput WHERE [Action] = 'UPDATE');
    DECLARE @SkillTotalCount int = (SELECT COUNT(*) FROM [portfolio_demo].[Skill] WHERE [Name] IN (
        N'C#', N'JavaScript', N'TypeScript', N'SQL', N'T-SQL', N'HTML', N'CSS', N'XML',
        N'ASP.NET Core', N'ASP.NET', N'ASP.NET MVC', N'ASP.NET Web API', N'.NET Framework', N'.NET',
        N'Entity Framework Core', N'Entity Framework', N'Angular', N'AngularJS', N'jQuery', N'WPF', N'LINQ',
        N'SQL Server', N'PostgreSQL', N'Oracle',
        N'Creatio CRM', N'Azure (fundamentals)', N'Git', N'GitHub', N'GitLab', N'Visual Studio', N'Jira', N'Jenkins', N'TeamCity',
        N'REST API', N'Microservices', N'Unit Testing', N'Integration Testing', N'Async Programming', N'Multithreading'
    ));
    DECLARE @ExperienceInsertCount int = (SELECT COUNT(*) FROM @ExperienceOutput WHERE [Action] = 'INSERT');
    DECLARE @ExperienceUpdateCount int = (SELECT COUNT(*) FROM @ExperienceOutput WHERE [Action] = 'UPDATE');
    DECLARE @ExperienceTotalCount int = (SELECT COUNT(*) FROM [portfolio_demo].[Experience] WHERE
        ([Company] = N'EPAM Systems' AND [StartDate] = '2022-05-01')
        OR ([Company] = N'ITExpert' AND [StartDate] = '2021-07-01')
        OR ([Company] = N'BanzaIT (TSI)' AND [StartDate] = '2019-03-01')
    );

    -- Report counts for operator verification.
    -- Operator should verify: @ProfileUpdateCount = 1, @SkillTotalCount = 39, @ExperienceTotalCount = 3
    PRINT 'Production seed completed successfully.';
    PRINT 'Profile updates: ' + CAST(@ProfileUpdateCount AS nvarchar(10)) + ' (expected 1)';
    PRINT 'Skills inserted: ' + CAST(@SkillInsertCount AS nvarchar(10));
    PRINT 'Skills updated: ' + CAST(@SkillUpdateCount AS nvarchar(10));
    PRINT 'Skills present: ' + CAST(@SkillTotalCount AS nvarchar(10)) + ' (expected 39)';
    PRINT 'Experience inserted: ' + CAST(@ExperienceInsertCount AS nvarchar(10));
    PRINT 'Experience updated: ' + CAST(@ExperienceUpdateCount AS nvarchar(10));
    PRINT 'Experience records present: ' + CAST(@ExperienceTotalCount AS nvarchar(10)) + ' (expected 3)';

END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
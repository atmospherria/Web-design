-- Read-only inspection, not a schema migration or an automated pass/fail certification.
-- Review all result sets against schema.sql and the application contract.
SET NOCOUNT ON;

SELECT DB_NAME() AS [DatabaseName], SCHEMA_ID(N'portfolio_demo') AS [PortfolioSchemaId];

-- A missing table appears with NULL object_id; expect all six.
SELECT expected.[TableName], t.[object_id]
FROM (VALUES (N'Profile'), (N'ProfileLink'), (N'Skill'), (N'Experience'),
             (N'Project'), (N'ProjectTechnology')) AS expected([TableName])
LEFT JOIN sys.tables AS t
    ON t.[name] = expected.[TableName] AND t.[schema_id] = SCHEMA_ID(N'portfolio_demo')
ORDER BY expected.[TableName];

-- max_length is in bytes (-1 means max); identity and nullability are explicit.
SELECT t.[name] AS [TableName], c.[column_id], c.[name] AS [ColumnName],
       ty.[name] AS [TypeName], c.[max_length], c.[is_nullable], c.[is_identity],
       dc.[definition] AS [DefaultDefinition]
FROM sys.tables AS t
JOIN sys.columns AS c ON c.[object_id] = t.[object_id]
JOIN sys.types AS ty ON ty.[user_type_id] = c.[user_type_id]
LEFT JOIN sys.default_constraints AS dc ON dc.[object_id] = c.[default_object_id]
WHERE t.[schema_id] = SCHEMA_ID(N'portfolio_demo')
ORDER BY t.[name], c.[column_id];

SELECT t.[name] AS [TableName], ic.[name] AS [ColumnName],
       ic.[seed_value], ic.[increment_value]
FROM sys.tables AS t
JOIN sys.identity_columns AS ic ON ic.[object_id] = t.[object_id]
WHERE t.[schema_id] = SCHEMA_ID(N'portfolio_demo')
ORDER BY t.[name], ic.[column_id];

-- Manually inspect index key direction; baseline indexes must be unfiltered because filtered unique indexes do not enforce uniqueness across all rows.
SELECT t.[name] AS [TableName], i.[name] AS [IndexName], i.[is_primary_key], i.[is_unique],
       i.[type_desc], i.[has_filter], i.[filter_definition],
       i.[is_disabled], ic.[key_ordinal], ic.[is_descending_key], c.[name] AS [ColumnName]
FROM sys.tables AS t
JOIN sys.indexes AS i ON i.[object_id] = t.[object_id]
JOIN sys.index_columns AS ic ON ic.[object_id] = i.[object_id] AND ic.[index_id] = i.[index_id]
JOIN sys.columns AS c ON c.[object_id] = ic.[object_id] AND c.[column_id] = ic.[column_id]
WHERE t.[schema_id] = SCHEMA_ID(N'portfolio_demo') AND ic.[key_ordinal] > 0
ORDER BY t.[name], i.[name], ic.[key_ordinal];

SELECT t.[name] AS [TableName], ck.[name], ck.[definition], ck.[is_disabled], ck.[is_not_trusted]
FROM sys.check_constraints AS ck
JOIN sys.tables AS t ON t.[object_id] = ck.[parent_object_id]
WHERE t.[schema_id] = SCHEMA_ID(N'portfolio_demo')
ORDER BY t.[name], ck.[name];

SELECT fk.[name], OBJECT_SCHEMA_NAME(fk.[parent_object_id]) AS [ChildSchema],
       OBJECT_NAME(fk.[parent_object_id]) AS [ChildTable], pc.[name] AS [ChildColumn],
       OBJECT_SCHEMA_NAME(fk.[referenced_object_id]) AS [ParentSchema],
       OBJECT_NAME(fk.[referenced_object_id]) AS [ParentTable], rc.[name] AS [ParentColumn],
       fk.[delete_referential_action_desc], fk.[is_disabled], fk.[is_not_trusted]
FROM sys.foreign_keys AS fk
JOIN sys.foreign_key_columns AS fkc ON fkc.[constraint_object_id] = fk.[object_id]
JOIN sys.columns AS pc ON pc.[object_id] = fkc.[parent_object_id] AND pc.[column_id] = fkc.[parent_column_id]
JOIN sys.columns AS rc ON rc.[object_id] = fkc.[referenced_object_id] AND rc.[column_id] = fkc.[referenced_column_id]
WHERE OBJECT_SCHEMA_NAME(fk.[parent_object_id]) = N'portfolio_demo'
ORDER BY fk.[name], fkc.[constraint_column_id];

-- Report all DML triggers on portfolio tables, including disabled triggers.
SELECT t.[name] AS [TableName], tr.[name] AS [TriggerName],
       tr.[is_disabled], tr.[is_instead_of_trigger]
FROM sys.tables AS t
JOIN sys.triggers AS tr ON tr.[parent_id] = t.[object_id] AND tr.[parent_class] = 1
WHERE t.[schema_id] = SCHEMA_ID(N'portfolio_demo')
ORDER BY t.[name], tr.[name];

-- Even disabled policy predicates cause seed refusal; row counts may be filtered.
SELECT t.[name] AS [TableName], sp.[name] AS [PolicyName], sp.[is_enabled],
       pred.[predicate_type_desc], pred.[operation_desc], pred.[predicate_definition]
FROM sys.security_predicates AS pred
JOIN sys.security_policies AS sp ON sp.[object_id] = pred.[object_id]
JOIN sys.tables AS t ON t.[object_id] = pred.[target_object_id]
WHERE t.[schema_id] = SCHEMA_ID(N'portfolio_demo')
ORDER BY t.[name], sp.[name], pred.[security_predicate_id];

-- Enabled database-level DDL triggers may have side effects requiring operator review.
SELECT tr.[name] AS [TriggerName], tr.[is_disabled]
FROM sys.triggers AS tr
WHERE tr.[parent_class] = 0 AND tr.[is_disabled] = 0
ORDER BY tr.[name];

-- Dynamic SQL avoids name binding failures when a table is missing. Counts do not expose PII.
IF OBJECT_ID(N'portfolio_demo.Profile', N'U') IS NOT NULL
   AND OBJECT_ID(N'portfolio_demo.ProfileLink', N'U') IS NOT NULL
   AND OBJECT_ID(N'portfolio_demo.Skill', N'U') IS NOT NULL
   AND OBJECT_ID(N'portfolio_demo.Experience', N'U') IS NOT NULL
   AND OBJECT_ID(N'portfolio_demo.Project', N'U') IS NOT NULL
   AND OBJECT_ID(N'portfolio_demo.ProjectTechnology', N'U') IS NOT NULL
BEGIN
    EXEC sys.sp_executesql N'
        SELECT N''Profile'' AS [TableName], COUNT_BIG(*) AS [RowCount] FROM [portfolio_demo].[Profile]
        UNION ALL SELECT N''ProfileLink'', COUNT_BIG(*) FROM [portfolio_demo].[ProfileLink]
        UNION ALL SELECT N''Skill'', COUNT_BIG(*) FROM [portfolio_demo].[Skill]
        UNION ALL SELECT N''Experience'', COUNT_BIG(*) FROM [portfolio_demo].[Experience]
        UNION ALL SELECT N''Project'', COUNT_BIG(*) FROM [portfolio_demo].[Project]
        UNION ALL SELECT N''ProjectTechnology'', COUNT_BIG(*) FROM [portfolio_demo].[ProjectTechnology];

        SELECT
            (SELECT COUNT_BIG(*) FROM [portfolio_demo].[Profile] WHERE [Id] <> 1) AS [InvalidProfileIds],
            (SELECT COUNT_BIG(*) FROM [portfolio_demo].[Experience] WHERE [EndDate] < [StartDate]) AS [InvalidExperienceDates],
            (SELECT COUNT_BIG(*) FROM [portfolio_demo].[Project] WHERE DATALENGTH([Description]) > 20000) AS [OversizeDescriptions],
            (SELECT COUNT_BIG(*) FROM [portfolio_demo].[Project]
             WHERE [Slug] IS NULL
                OR DATALENGTH([Slug]) NOT BETWEEN 1 AND 120
                OR DATALENGTH([Slug]) <> LEN([Slug])
                OR [Slug] COLLATE Latin1_General_100_BIN2 LIKE ''%[^a-z0-9-]%'' COLLATE Latin1_General_100_BIN2
                OR [Slug] COLLATE Latin1_General_100_BIN2 NOT LIKE ''[a-z0-9]%'' COLLATE Latin1_General_100_BIN2
                OR [Slug] COLLATE Latin1_General_100_BIN2 NOT LIKE ''%[a-z0-9]'' COLLATE Latin1_General_100_BIN2
                OR [Slug] COLLATE Latin1_General_100_BIN2 LIKE ''%--%'' COLLATE Latin1_General_100_BIN2) AS [InvalidCanonicalSlugs],
            (SELECT COUNT_BIG(*) FROM [portfolio_demo].[ProjectTechnology] AS pt
             WHERE NOT EXISTS (SELECT 1 FROM [portfolio_demo].[Project] AS p WHERE p.[Id] = pt.[ProjectId])) AS [OrphanTechnologies],
            (SELECT COUNT_BIG(*) FROM [portfolio_demo].[Project] WHERE [IsDemo] = 1 AND [IsPublished] = 1) AS [PublishedDemoProjects];

        -- Seed-specific informational checks, not a public-content certification; meaningful only when reviewing the shipped demo dataset.
        SELECT
            (SELECT COUNT_BIG(*) FROM [portfolio_demo].[Profile]
             WHERE [Id] <> 1 OR [DisplayName] IS NULL
                OR CONVERT(nvarchar(max), [DisplayName]) COLLATE Latin1_General_100_BIN2 <> N''Viktoriia Safonova (Piankova)''
                OR DATALENGTH(CONVERT(nvarchar(max), [DisplayName])) <> DATALENGTH(N''Viktoriia Safonova (Piankova)'')
                OR [Headline] IS NOT NULL OR [Bio] IS NOT NULL OR [ContactEmail] IS NOT NULL) AS [DemoProfileMismatchCount],
            (SELECT COUNT_BIG(*) FROM [portfolio_demo].[Project]
             WHERE [IsDemo] <> 1 OR [Title] IS NULL
                OR LEFT(CONVERT(nvarchar(max), [Title]), 6) COLLATE Latin1_General_100_BIN2 <> N''Demo: ''
                OR DATALENGTH(LEFT(CONVERT(nvarchar(max), [Title]), 6)) <> DATALENGTH(N''Demo: '')
                OR [LiveUrl] IS NOT NULL OR [SourceUrl] IS NOT NULL) AS [DemoProjectMismatchCount];';
END
ELSE
    PRINT 'Data inspection skipped: one or more portfolio tables are missing.';

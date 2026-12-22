-- Read-only inventory of the currently selected SQL Server database.
-- This is a review aid, not a pass/fail decision or a substitute for a backup.
-- Review database/README.md before use. Run with adequate metadata visibility.
SET NOCOUNT ON;

SELECT DB_NAME() AS [DatabaseName], DB_ID() AS [DatabaseId],
       SCHEMA_ID(N'portfolio_demo') AS [PortfolioSchemaId],
       HAS_PERMS_BY_NAME(DB_NAME(), 'DATABASE', 'VIEW DEFINITION') AS [CanViewDatabaseDefinition],
       HAS_PERMS_BY_NAME(NULL, NULL, 'VIEW ANY DEFINITION') AS [CanViewAnyServerDefinition];

-- Review all schemas, not just portfolio_demo. An existing portfolio_demo schema
-- always makes schema.sql refuse the target, regardless of its contents.
SELECT s.[name] AS [SchemaName], USER_NAME(s.[principal_id]) AS [OwnerName]
FROM sys.schemas AS s
ORDER BY s.[name];

-- Inventory all visible user objects, including differently named project objects,
-- synonyms and migration histories. Check definitions and ownership separately.
-- Missing rows cannot prove absence when metadata visibility is restricted.
SELECT s.[name] AS [SchemaName], o.[name] AS [ObjectName], o.[type_desc],
       o.[object_id], o.[parent_object_id],
       CASE WHEN o.[name] IN (N'Profile', N'ProfileLink', N'Skill', N'Experience',
                              N'Project', N'ProjectTechnology', N'__EFMigrationsHistory')
            THEN 1 ELSE 0 END AS [BaselineNameCollision]
FROM sys.objects AS o
JOIN sys.schemas AS s ON s.[schema_id] = o.[schema_id]
WHERE o.[is_ms_shipped] = 0
ORDER BY s.[name], o.[name], o.[object_id];

-- Types are not covered by the schema.sql sys.objects name check.
SELECT s.[name] AS [SchemaName], ty.[name] AS [TypeName], ty.[is_table_type],
       ty.[is_assembly_type]
FROM sys.types AS ty
JOIN sys.schemas AS s ON s.[schema_id] = ty.[schema_id]
WHERE ty.[is_user_defined] = 1
ORDER BY s.[name], ty.[name];

-- Review synonyms and their destinations; they may point outside this database.
SELECT s.[name] AS [SchemaName], sy.[name] AS [SynonymName], sy.[base_object_name]
FROM sys.synonyms AS sy
JOIN sys.schemas AS s ON s.[schema_id] = sy.[schema_id]
ORDER BY s.[name], sy.[name];

-- Database DDL triggers can cause side effects during provisioning.
SELECT tr.[name] AS [TriggerName], tr.[is_disabled]
FROM sys.triggers AS tr
WHERE tr.[parent_class] = 0
ORDER BY tr.[name];

-- Policies may hide rows from emptiness checks. Includes disabled policies.
SELECT OBJECT_SCHEMA_NAME(pred.[target_object_id]) AS [TargetSchema],
       OBJECT_NAME(pred.[target_object_id]) AS [TargetObject],
       policy.[name] AS [PolicyName], policy.[is_enabled],
       pred.[predicate_type_desc], pred.[operation_desc]
FROM sys.security_predicates AS pred
JOIN sys.security_policies AS policy ON policy.[object_id] = pred.[object_id]
ORDER BY [TargetSchema], [TargetObject], policy.[name], pred.[security_predicate_id];

-- Server-scoped DDL triggers and external effects are not checked here. An
-- authorized administrator must inspect them independently before provisioning.

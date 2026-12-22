-- SQL Server demo data only; review database/README.md before use.
-- Requires all six portfolio tables to be empty. Never merges or overwrites data.
SET NOCOUNT ON;
SET XACT_ABORT ON;

BEGIN TRY
    BEGIN TRANSACTION;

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

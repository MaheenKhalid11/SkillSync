-- ============================================================
-- SkillSync Views
-- Run after 01_schema.sql
-- Provides pre-built views used by Flask queries
-- ============================================================

USE skillsync;
GO

-- ============================================================
-- VIEW: v_profile_full
-- Complete profile with comma-separated skills string
-- Used for listing and search
-- ============================================================
IF OBJECT_ID('dbo.v_profile_full', 'V') IS NOT NULL
    DROP VIEW dbo.v_profile_full;
GO

CREATE VIEW dbo.v_profile_full AS
SELECT
    p.id,
    p.user_id,
    p.slug,
    p.full_name,
    p.email,
    p.university,
    p.bio,
    p.city,
    p.linkedin,
    p.photo_url,
    p.available_for_mentoring,
    p.created_at,
    p.updated_at,
    ISNULL(
        STUFF((
            SELECT ',' + s.name
            FROM profile_skills ps
            JOIN skills s ON s.id = ps.skill_id
            WHERE ps.profile_id = p.id
            ORDER BY s.name
            FOR XML PATH(''), TYPE
        ).value('.', 'NVARCHAR(MAX)'), 1, 1, ''),
        ''
    ) AS skills_csv
FROM profiles p;
GO

-- ============================================================
-- VIEW: v_skill_usage
-- How many profiles use each skill (for filter dropdowns)
-- ============================================================
IF OBJECT_ID('dbo.v_skill_usage', 'V') IS NOT NULL
    DROP VIEW dbo.v_skill_usage;
GO

CREATE VIEW dbo.v_skill_usage AS
SELECT
    s.id,
    s.name,
    COUNT(ps.profile_id) AS profile_count
FROM skills s
LEFT JOIN profile_skills ps ON ps.skill_id = s.id
GROUP BY s.id, s.name;
GO

PRINT 'Views created successfully.';
GO

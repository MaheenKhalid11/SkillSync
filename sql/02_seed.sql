-- ============================================================
-- SkillSync Seed Data
-- Run after 01_schema.sql
-- Populates common skills and sample profiles for development
-- ============================================================

USE skillsync;
GO

-- ============================================================
-- Seed: skills master list
-- ============================================================
SET IDENTITY_INSERT skills ON;

MERGE skills AS target
USING (VALUES
    (1,  'Python'),
    (2,  'JavaScript'),
    (3,  'TypeScript'),
    (4,  'React'),
    (5,  'Node.js'),
    (6,  'Flask'),
    (7,  'Django'),
    (8,  'FastAPI'),
    (9,  'SQL'),
    (10, 'PostgreSQL'),
    (11, 'MySQL'),
    (12, 'MongoDB'),
    (13, 'Redis'),
    (14, 'Docker'),
    (15, 'Kubernetes'),
    (16, 'AWS'),
    (17, 'Azure'),
    (18, 'GCP'),
    (19, 'Git'),
    (20, 'Linux'),
    (21, 'Machine Learning'),
    (22, 'Deep Learning'),
    (23, 'Data Science'),
    (24, 'Data Analysis'),
    (25, 'TensorFlow'),
    (26, 'PyTorch'),
    (27, 'NLP'),
    (28, 'Computer Vision'),
    (29, 'UI/UX Design'),
    (30, 'Figma'),
    (31, 'Product Management'),
    (32, 'Agile / Scrum'),
    (33, 'Java'),
    (34, 'C++'),
    (35, 'C#'),
    (36, '.NET'),
    (37, 'Go'),
    (38, 'Rust'),
    (39, 'Mobile Development'),
    (40, 'iOS / Swift'),
    (41, 'Android / Kotlin'),
    (42, 'Flutter'),
    (43, 'React Native'),
    (44, 'Cybersecurity'),
    (45, 'DevOps'),
    (46, 'CI/CD'),
    (47, 'REST APIs'),
    (48, 'GraphQL'),
    (49, 'Blockchain'),
    (50, 'Cloud Architecture')
) AS source (id, name)
ON target.id = source.id
WHEN NOT MATCHED THEN
    INSERT (id, name) VALUES (source.id, source.name);

SET IDENTITY_INSERT skills OFF;
GO

-- ============================================================
-- Seed: sample users (password = "password123" bcrypt hashed)
-- These are for development only — change in production
-- ============================================================
-- Hash below corresponds to: password123
DECLARE @dev_hash NVARCHAR(255) = '$2b$12$LQv3c1yqBWVHxkd0LQ1Tc.IFYr3rFQaXH3Gf2B/4BrDFBxIJmz0Gy';

INSERT INTO users (email, password_hash, has_profile)
SELECT email, @dev_hash, 1
FROM (VALUES
    ('sarah.chen@example.com'),
    ('marcus.obi@example.com'),
    ('priya.nair@example.com')
) AS t(email)
WHERE NOT EXISTS (
    SELECT 1 FROM users u WHERE u.email = t.email
);
GO

-- ============================================================
-- Seed: sample profiles
-- ============================================================
DECLARE @user1_id INT = (SELECT id FROM users WHERE email = 'sarah.chen@example.com');
DECLARE @user2_id INT = (SELECT id FROM users WHERE email = 'marcus.obi@example.com');
DECLARE @user3_id INT = (SELECT id FROM users WHERE email = 'priya.nair@example.com');

IF @user1_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM profiles WHERE user_id = @user1_id)
BEGIN
    INSERT INTO profiles (user_id, slug, full_name, email, university, bio, city, linkedin, available_for_mentoring)
    VALUES (
        @user1_id,
        'sarah-chen-u1',
        'Sarah Chen',
        'sarah.chen@example.com',
        'MIT',
        'Machine learning engineer with 5 years of experience building production ML systems. Passionate about making AI accessible and mentoring early-career engineers.',
        'San Francisco',
        'https://linkedin.com/in/sarahchen',
        1
    );

    DECLARE @p1 INT = SCOPE_IDENTITY();
    INSERT INTO profile_skills (profile_id, skill_id)
    SELECT @p1, id FROM skills WHERE name IN ('Python', 'Machine Learning', 'TensorFlow', 'AWS', 'Docker');
END

IF @user2_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM profiles WHERE user_id = @user2_id)
BEGIN
    INSERT INTO profiles (user_id, slug, full_name, email, university, bio, city, linkedin, available_for_mentoring)
    VALUES (
        @user2_id,
        'marcus-obi-u2',
        'Marcus Obi',
        'marcus.obi@example.com',
        'University of Lagos',
        'Full-stack developer focused on scalable web applications. Currently exploring distributed systems and event-driven architecture.',
        'Lagos',
        NULL,
        0
    );

    DECLARE @p2 INT = SCOPE_IDENTITY();
    INSERT INTO profile_skills (profile_id, skill_id)
    SELECT @p2, id FROM skills WHERE name IN ('JavaScript', 'React', 'Node.js', 'PostgreSQL', 'Docker');
END

IF @user3_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM profiles WHERE user_id = @user3_id)
BEGIN
    INSERT INTO profiles (user_id, slug, full_name, email, university, bio, city, linkedin, available_for_mentoring)
    VALUES (
        @user3_id,
        'priya-nair-u3',
        'Priya Nair',
        'priya.nair@example.com',
        'IIT Bombay',
        'Data scientist with deep experience in NLP and text analytics. Working on multilingual models for low-resource languages.',
        'Bangalore',
        'https://linkedin.com/in/priyanair',
        1
    );

    DECLARE @p3 INT = SCOPE_IDENTITY();
    INSERT INTO profile_skills (profile_id, skill_id)
    SELECT @p3, id FROM skills WHERE name IN ('Python', 'NLP', 'Deep Learning', 'PyTorch', 'Data Science');
END

PRINT 'Seed data inserted successfully.';
GO

-- ============================================================
-- SkillSync Database Schema
-- Microsoft SQL Server
-- Run this file first before any seed or migration scripts
-- ============================================================

USE master;
GO

-- Create database if it doesn't exist
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'skillsync')
BEGIN
    CREATE DATABASE skillsync
    COLLATE SQL_Latin1_General_CP1_CI_AS;
END
GO

USE skillsync;
GO

-- ============================================================
-- TABLE: users
-- Stores authentication credentials only
-- ============================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'users')
BEGIN
    CREATE TABLE users (
        id            INT IDENTITY(1,1)     NOT NULL,
        email         NVARCHAR(255)         NOT NULL,
        password_hash NVARCHAR(255)         NOT NULL,
        has_profile   BIT                   NOT NULL DEFAULT 0,
        is_active     BIT                   NOT NULL DEFAULT 1,
        created_at    DATETIME2             NOT NULL DEFAULT GETUTCDATE(),
        updated_at    DATETIME2             NOT NULL DEFAULT GETUTCDATE(),

        CONSTRAINT pk_users PRIMARY KEY (id),
        CONSTRAINT uq_users_email UNIQUE (email)
    );
END
GO

-- ============================================================
-- TABLE: profiles
-- One profile per user
-- ============================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'profiles')
BEGIN
    CREATE TABLE profiles (
        id                      INT IDENTITY(1,1)   NOT NULL,
        user_id                 INT                 NOT NULL,
        slug                    NVARCHAR(300)       NOT NULL,
        full_name               NVARCHAR(100)       NOT NULL,
        email                   NVARCHAR(255)       NOT NULL,
        university              NVARCHAR(150)       NULL,
        bio                     NVARCHAR(600)       NULL,
        city                    NVARCHAR(100)       NULL,
        linkedin                NVARCHAR(300)       NULL,
        photo_url               NVARCHAR(500)       NULL,
        available_for_mentoring BIT                 NOT NULL DEFAULT 0,
        created_at              DATETIME2           NOT NULL DEFAULT GETUTCDATE(),
        updated_at              DATETIME2           NOT NULL DEFAULT GETUTCDATE(),

        CONSTRAINT pk_profiles            PRIMARY KEY (id),
        CONSTRAINT uq_profiles_user_id    UNIQUE (user_id),
        CONSTRAINT uq_profiles_slug       UNIQUE (slug),
        CONSTRAINT fk_profiles_user_id    FOREIGN KEY (user_id)
            REFERENCES users (id) ON DELETE CASCADE
    );
END
GO

-- ============================================================
-- TABLE: skills
-- Master list of skill names (normalised)
-- ============================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'skills')
BEGIN
    CREATE TABLE skills (
        id         INT IDENTITY(1,1)   NOT NULL,
        name       NVARCHAR(100)       NOT NULL,
        created_at DATETIME2           NOT NULL DEFAULT GETUTCDATE(),

        CONSTRAINT pk_skills      PRIMARY KEY (id),
        CONSTRAINT uq_skills_name UNIQUE (name)
    );
END
GO

-- ============================================================
-- TABLE: profile_skills
-- Many-to-many join between profiles and skills
-- ============================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'profile_skills')
BEGIN
    CREATE TABLE profile_skills (
        profile_id INT NOT NULL,
        skill_id   INT NOT NULL,

        CONSTRAINT pk_profile_skills PRIMARY KEY (profile_id, skill_id),
        CONSTRAINT fk_ps_profile_id  FOREIGN KEY (profile_id)
            REFERENCES profiles (id) ON DELETE CASCADE,
        CONSTRAINT fk_ps_skill_id    FOREIGN KEY (skill_id)
            REFERENCES skills (id) ON DELETE CASCADE
    );
END
GO

-- ============================================================
-- INDEXES for search performance
-- ============================================================
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'ix_profiles_city')
    CREATE INDEX ix_profiles_city ON profiles (city);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'ix_profiles_available')
    CREATE INDEX ix_profiles_available ON profiles (available_for_mentoring);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'ix_profiles_full_name')
    CREATE INDEX ix_profiles_full_name ON profiles (full_name);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'ix_profile_skills_skill_id')
    CREATE INDEX ix_profile_skills_skill_id ON profile_skills (skill_id);
GO

-- Full-text search index (optional but recommended)
-- Uncomment if Full-Text Search feature is enabled on your SQL Server instance
/*
IF NOT EXISTS (SELECT * FROM sys.fulltext_catalogs WHERE name = 'skillsync_ft')
    CREATE FULLTEXT CATALOG skillsync_ft AS DEFAULT;
GO
CREATE FULLTEXT INDEX ON profiles (full_name, bio, university, city)
    KEY INDEX pk_profiles ON skillsync_ft;
GO
*/

PRINT 'Schema created successfully.';
GO

-- ============================================================================
-- Migration 0007: Discovery Sources, AIxploria Candidate Tracking & Audit Fix
-- ============================================================================

ALTER TABLE public.discovery_candidates
    DROP CONSTRAINT IF EXISTS discovery_candidates_status_check;

ALTER TABLE public.discovery_candidates
    ADD COLUMN IF NOT EXISTS external_source_id TEXT,
    ADD COLUMN IF NOT EXISTS normalized_name TEXT,
    ADD COLUMN IF NOT EXISTS source_category TEXT,
    ADD COLUMN IF NOT EXISTS mapped_category_slug TEXT,
    ADD COLUMN IF NOT EXISTS pricing_classification TEXT,
    ADD COLUMN IF NOT EXISTS is_source_verified BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS is_trending BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS is_latest BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS official_url TEXT,
    ADD COLUMN IF NOT EXISTS official_http_status INTEGER,
    ADD COLUMN IF NOT EXISTS official_verified_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS is_active_at_source BOOLEAN NOT NULL DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS content_hash TEXT,
    ADD COLUMN IF NOT EXISTS first_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ADD COLUMN IF NOT EXISTS last_checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE public.discovery_candidates
    ADD CONSTRAINT discovery_candidates_status_check
    CHECK (status IN (
        'discovered',
        'pending_verification',
        'verified',
        'published',
        'rejected',
        'inactive',
        'pending_review',
        'approved',
        'duplicate'
    ));

CREATE UNIQUE INDEX IF NOT EXISTS idx_discovery_candidates_source_url
    ON public.discovery_candidates (source_name, source_url);

CREATE INDEX IF NOT EXISTS idx_discovery_candidates_norm_name
    ON public.discovery_candidates (normalized_name);

CREATE TABLE IF NOT EXISTS public.discovery_sources (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_key          TEXT NOT NULL UNIQUE,
    source_name         TEXT NOT NULL,
    source_url          TEXT NOT NULL CHECK (source_url ~ '^https?://'),
    last_synced_at      TIMESTAMPTZ,
    last_success_at     TIMESTAMPTZ,
    last_status         TEXT NOT NULL DEFAULT 'idle' CHECK (last_status IN ('idle', 'running', 'succeeded', 'failed')),
    total_discovered    INTEGER NOT NULL DEFAULT 0,
    newly_discovered    INTEGER NOT NULL DEFAULT 0,
    updated_count       INTEGER NOT NULL DEFAULT 0,
    duplicate_count     INTEGER NOT NULL DEFAULT 0,
    failed_count        INTEGER NOT NULL DEFAULT 0,
    error_message       TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.discovery_sources ENABLE ROW LEVEL SECURITY;

CREATE POLICY discovery_sources_staff_read ON public.discovery_sources
    FOR SELECT TO authenticated
    USING (private.is_staff());

CREATE POLICY discovery_sources_staff_insert ON public.discovery_sources
    FOR INSERT TO authenticated
    WITH CHECK (private.is_staff());

CREATE POLICY discovery_sources_staff_update ON public.discovery_sources
    FOR UPDATE TO authenticated
    USING (private.is_staff())
    WITH CHECK (private.is_staff());

ALTER TABLE public.automation_job_runs
    ADD COLUMN IF NOT EXISTS run_metrics JSONB NOT NULL DEFAULT '{}'::jsonb;

INSERT INTO public.discovery_sources (source_key, source_name, source_url, last_status)
VALUES (
    'aixploria_ultimate_list',
    'AIxploria Ultimate AI List',
    'https://www.aixploria.com/en/ultimate-list-ai/',
    'idle'
)
ON CONFLICT (source_key) DO NOTHING;

-- ============================================================================
-- Migration 0001: Initial Hardened AI Tools Directory Schema
-- Follows Supabase & Postgres Best Practices:
--   - SECURITY DEFINER helpers live in non-exposed `private` schema
--   - RLS enabled on 100% of public tables
--   - Explicit TO anon / TO authenticated roles + (select auth.uid()) initPlan
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS citext;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

-- 1. ENUM TYPES
DO $$ BEGIN
    CREATE TYPE public.user_role AS ENUM ('user', 'vendor', 'moderator', 'admin', 'super_admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE public.pricing_model_type AS ENUM (
        'free_forever', 'free_no_card', 'free_trial', 'freemium', 'paid', 'open_source_byok', 'contact_sales'
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE public.tool_status AS ENUM (
        'draft', 'pending_review', 'published', 'stale_warning', 'archived_dead', 'rejected'
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE public.verification_state AS ENUM ('unverified', 'auto_checked', 'verified');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE public.deployment_type AS ENUM (
        'web', 'api', 'desktop_mac', 'desktop_win', 'desktop_linux',
        'mobile_ios', 'mobile_android', 'browser_extension', 'self_hosted', 'local_cli', 'mcp_server'
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE public.submission_status AS ENUM ('pending_fetch', 'pending_review', 'approved', 'rejected', 'duplicate');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE public.claim_status AS ENUM ('pending_verification', 'pending_review', 'approved', 'rejected', 'revoked');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE public.revision_type AS ENUM ('initial_ingest', 'vendor_edit', 'ai_enrichment', 'moderator_edit');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE public.revision_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE public.placement_slot_type AS ENUM ('home_spotlight', 'category_top', 'newsletter_sponsor');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. TRIGGER FUNCTION (Pinned search_path)
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

-- 3. CORE TABLES
CREATE TABLE IF NOT EXISTS public.profiles (
    id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email           CITEXT NOT NULL UNIQUE,
    display_name    TEXT CHECK (char_length(display_name) <= 80),
    avatar_url      TEXT,
    role            public.user_role NOT NULL DEFAULT 'user',
    is_suspended    BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Non-exposed SECURITY DEFINER helpers (explicit auth.uid() guard)
CREATE OR REPLACE FUNCTION private.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
    SELECT CASE
        WHEN (SELECT auth.uid()) IS NULL THEN 'user'::public.user_role
        ELSE COALESCE(
            (SELECT role FROM public.profiles WHERE id = (SELECT auth.uid())),
            'user'::public.user_role
        )
    END;
$$;

CREATE OR REPLACE FUNCTION private.is_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
    SELECT (SELECT auth.uid()) IS NOT NULL
       AND private.current_user_role() IN ('moderator', 'admin', 'super_admin');
$$;

REVOKE ALL ON FUNCTION private.current_user_role() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_staff() FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;
GRANT EXECUTE ON FUNCTION private.current_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_staff() TO authenticated;

CREATE TABLE IF NOT EXISTS public.categories (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id       UUID REFERENCES public.categories(id) ON DELETE RESTRICT,
    slug            CITEXT NOT NULL UNIQUE,
    name            TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 80),
    description     TEXT NOT NULL DEFAULT '',
    icon_name       TEXT,
    sort_order      INTEGER NOT NULL DEFAULT 0,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT categories_no_self_parent CHECK (parent_id IS NULL OR parent_id <> id)
);

CREATE TABLE IF NOT EXISTS public.tags (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug            CITEXT NOT NULL UNIQUE,
    name            TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 60),
    tag_group       TEXT NOT NULL CHECK (tag_group IN ('use_case', 'integration', 'compliance', 'model', 'audience')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.tools (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug                    CITEXT NOT NULL UNIQUE,
    name                    TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 100),
    tagline                 TEXT NOT NULL CHECK (char_length(tagline) BETWEEN 10 AND 180),
    summary                 TEXT NOT NULL CHECK (char_length(summary) BETWEEN 20 AND 4000),
    limitations             TEXT,
    website_url             TEXT NOT NULL CHECK (website_url ~ '^https?://'),
    canonical_domain        CITEXT NOT NULL,
    pricing_url             TEXT CHECK (pricing_url IS NULL OR pricing_url ~ '^https?://'),
    privacy_policy_url      TEXT CHECK (privacy_policy_url IS NULL OR privacy_policy_url ~ '^https?://'),
    docs_url                TEXT CHECK (docs_url IS NULL OR docs_url ~ '^https?://'),
    repo_url                TEXT CHECK (repo_url IS NULL OR repo_url ~ '^https?://'),
    logo_storage_path       TEXT,
    pricing_model           public.pricing_model_type NOT NULL,
    starting_price_usd      NUMERIC(10, 2) CHECK (starting_price_usd IS NULL OR starting_price_usd >= 0),
    free_tier_summary       TEXT,
    requires_card_for_free  BOOLEAN,
    requires_signup         BOOLEAN,
    is_open_source          BOOLEAN NOT NULL DEFAULT FALSE,
    open_source_license     TEXT,
    has_api                 BOOLEAN NOT NULL DEFAULT FALSE,
    mcp_compatible          BOOLEAN NOT NULL DEFAULT FALSE,
    no_training_claim       BOOLEAN NOT NULL DEFAULT FALSE,
    deployments             public.deployment_type[] NOT NULL DEFAULT ARRAY['web']::public.deployment_type[],
    status                  public.tool_status NOT NULL DEFAULT 'pending_review',
    verification_status     public.verification_state NOT NULL DEFAULT 'unverified',
    source_origin           TEXT NOT NULL DEFAULT 'submission'
                                CHECK (source_origin IN ('submission', 'editorial', 'rss_discovery', 'github_discovery', 'api_feed')),
    claimed_by_user_id      UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    last_verified_at        TIMESTAMPTZ,
    last_http_status        INTEGER,
    consecutive_failures    INTEGER NOT NULL DEFAULT 0 CHECK (consecutive_failures >= 0),
    bookmarks_count         INTEGER NOT NULL DEFAULT 0 CHECK (bookmarks_count >= 0),
    upvotes_count           INTEGER NOT NULL DEFAULT 0 CHECK (upvotes_count >= 0),
    outbound_clicks_count   INTEGER NOT NULL DEFAULT 0 CHECK (outbound_clicks_count >= 0),
    trending_score          NUMERIC(12, 4) NOT NULL DEFAULT 0,
    version                 INTEGER NOT NULL DEFAULT 1,
    published_at            TIMESTAMPTZ,
    archived_at             TIMESTAMPTZ,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_tools_active_canonical_domain
    ON public.tools (canonical_domain)
    WHERE status IN ('pending_review', 'published', 'stale_warning');

CREATE TABLE IF NOT EXISTS public.tool_categories (
    tool_id         UUID NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
    category_id     UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
    is_primary      BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (tool_id, category_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_tool_categories_one_primary
    ON public.tool_categories (tool_id)
    WHERE is_primary = TRUE;

CREATE TABLE IF NOT EXISTS public.tool_tags (
    tool_id         UUID NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
    tag_id          UUID NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
    PRIMARY KEY (tool_id, tag_id)
);

CREATE TABLE IF NOT EXISTS public.tool_pricing_tiers (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tool_id             UUID NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
    plan_name           TEXT NOT NULL CHECK (char_length(plan_name) BETWEEN 1 AND 80),
    billing_period      TEXT NOT NULL CHECK (billing_period IN ('free', 'monthly', 'yearly', 'one_time', 'usage_based', 'custom')),
    price_amount        NUMERIC(10, 2) CHECK (price_amount IS NULL OR price_amount >= 0),
    currency            CHAR(3) NOT NULL DEFAULT 'USD',
    limits_summary      TEXT,
    source_url          TEXT NOT NULL CHECK (source_url ~ '^https?://'),
    verified_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    sort_order          INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.tool_media (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tool_id         UUID NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
    media_type      TEXT NOT NULL CHECK (media_type IN ('screenshot', 'demo_video')),
    storage_path    TEXT,
    external_url    TEXT CHECK (external_url IS NULL OR external_url ~ '^https?://'),
    alt_text        TEXT NOT NULL DEFAULT '',
    sort_order      INTEGER NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT tool_media_source_chk CHECK (storage_path IS NOT NULL OR external_url IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS public.tool_translations (
    tool_id         UUID NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
    locale          VARCHAR(10) NOT NULL CHECK (locale ~ '^[a-z]{2}(-[A-Z]{2})?$'),
    tagline         TEXT NOT NULL,
    summary         TEXT NOT NULL,
    limitations     TEXT,
    seo_title       TEXT,
    seo_description TEXT,
    is_machine_tr   BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (tool_id, locale)
);

CREATE TABLE IF NOT EXISTS public.category_translations (
    category_id     UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
    locale          VARCHAR(10) NOT NULL,
    name            TEXT NOT NULL,
    description     TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (category_id, locale)
);

CREATE TABLE IF NOT EXISTS public.tool_submissions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submitted_by        UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    submitter_email     CITEXT NOT NULL,
    tool_name           TEXT NOT NULL CHECK (char_length(tool_name) BETWEEN 2 AND 100),
    website_url         TEXT NOT NULL CHECK (website_url ~ '^https?://'),
    canonical_domain    CITEXT NOT NULL,
    pricing_url         TEXT CHECK (pricing_url IS NULL OR pricing_url ~ '^https?://'),
    pricing_model       public.pricing_model_type NOT NULL,
    primary_category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
    deployments         public.deployment_type[] NOT NULL DEFAULT ARRAY['web']::public.deployment_type[],
    description         TEXT NOT NULL CHECK (char_length(description) BETWEEN 20 AND 2000),
    status              public.submission_status NOT NULL DEFAULT 'pending_fetch',
    matched_tool_id     UUID REFERENCES public.tools(id) ON DELETE SET NULL,
    rejection_reason    TEXT,
    reviewed_by         UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reviewed_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.tool_revisions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tool_id             UUID NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
    submitted_by        UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reviewed_by         UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    revision_type       public.revision_type NOT NULL,
    status              public.revision_status NOT NULL DEFAULT 'pending',
    proposed_payload    JSONB NOT NULL,
    evidence_snippets   JSONB NOT NULL DEFAULT '[]'::jsonb,
    review_notes        TEXT,
    reviewed_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.tool_claims (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tool_id             UUID NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
    user_id             UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    verification_method TEXT NOT NULL CHECK (verification_method IN ('domain_email', 'dns_txt', 'meta_tag')),
    verification_token  TEXT NOT NULL,
    verified_email      CITEXT,
    status              public.claim_status NOT NULL DEFAULT 'pending_verification',
    reviewed_by         UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    verified_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.tool_bookmarks (
    user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    tool_id         UUID NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, tool_id)
);

CREATE TABLE IF NOT EXISTS public.tool_upvotes (
    user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    tool_id         UUID NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, tool_id)
);

CREATE TABLE IF NOT EXISTS public.collections (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    slug            CITEXT NOT NULL UNIQUE,
    title           TEXT NOT NULL CHECK (char_length(title) BETWEEN 2 AND 100),
    description     TEXT NOT NULL DEFAULT '',
    is_public       BOOLEAN NOT NULL DEFAULT FALSE,
    is_editorial    BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.collection_items (
    collection_id   UUID NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
    tool_id         UUID NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
    note            TEXT CHECK (char_length(note) <= 300),
    sort_order      INTEGER NOT NULL DEFAULT 0,
    added_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (collection_id, tool_id)
);

CREATE TABLE IF NOT EXISTS public.tool_watchlists (
    user_id             UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    tool_id             UUID NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
    notify_pricing      BOOLEAN NOT NULL DEFAULT TRUE,
    notify_status       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, tool_id)
);

CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email               CITEXT NOT NULL UNIQUE,
    user_id             UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    status              TEXT NOT NULL CHECK (status IN ('pending_confirm', 'active', 'unsubscribed', 'bounced')),
    confirm_token_hash  TEXT,
    unsubscribe_token   UUID NOT NULL DEFAULT gen_random_uuid(),
    confirmed_at        TIMESTAMPTZ,
    unsubscribed_at     TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.sponsored_placements (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tool_id         UUID NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
    placement_slot  public.placement_slot_type NOT NULL,
    category_id     UUID REFERENCES public.categories(id) ON DELETE CASCADE,
    sponsor_label   TEXT NOT NULL DEFAULT 'Sponsored',
    target_url      TEXT CHECK (target_url IS NULL OR target_url ~ '^https?://'),
    start_at        TIMESTAMPTZ NOT NULL,
    end_at          TIMESTAMPTZ NOT NULL,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_by      UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT sponsored_valid_window CHECK (end_at > start_at)
);

CREATE TABLE IF NOT EXISTS public.link_health_checks (
    id              BIGSERIAL PRIMARY KEY,
    tool_id         UUID NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
    checked_url     TEXT NOT NULL,
    http_status     INTEGER,
    final_url       TEXT,
    is_healthy      BOOLEAN NOT NULL,
    failure_reason  TEXT,
    latency_ms      INTEGER,
    checked_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.analytics_events (
    id              BIGSERIAL PRIMARY KEY,
    event_type      TEXT NOT NULL CHECK (event_type IN ('profile_view', 'outbound_click', 'search_query', 'compare_view', 'sponsored_impression', 'sponsored_click')),
    tool_id         UUID REFERENCES public.tools(id) ON DELETE SET NULL,
    placement_id    UUID REFERENCES public.sponsored_placements(id) ON DELETE SET NULL,
    user_id         UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    query_text      TEXT,
    result_count    INTEGER,
    referrer_path   TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.tool_daily_metrics (
    tool_id         UUID NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
    metric_date     DATE NOT NULL,
    views_count     INTEGER NOT NULL DEFAULT 0,
    clicks_count    INTEGER NOT NULL DEFAULT 0,
    saves_count     INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (tool_id, metric_date)
);

CREATE TABLE IF NOT EXISTS public.search_sync_outbox (
    id              BIGSERIAL PRIMARY KEY,
    tool_id         UUID NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
    operation       TEXT NOT NULL CHECK (operation IN ('upsert', 'delete')),
    processed_at    TIMESTAMPTZ,
    error_message   TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
    id              BIGSERIAL PRIMARY KEY,
    actor_id        UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    actor_role      public.user_role,
    entity_type     TEXT NOT NULL,
    entity_id       UUID,
    action          TEXT NOT NULL,
    diff_payload    JSONB NOT NULL DEFAULT '{}'::jsonb,
    ip_hash         TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Phase 6 Discovery, Inaccuracy & Job Monitoring Tables
CREATE TABLE IF NOT EXISTS public.discovery_candidates (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_name             TEXT NOT NULL,
    source_url              TEXT NOT NULL,
    canonical_domain        CITEXT NOT NULL,
    tool_name               TEXT NOT NULL,
    confidence_score        NUMERIC(4, 3) CHECK (confidence_score >= 0 AND confidence_score <= 1),
    extracted_payload       JSONB NOT NULL DEFAULT '{}'::jsonb,
    evidence_snippets       JSONB NOT NULL DEFAULT '[]'::jsonb,
    duplicate_of_tool_id    UUID REFERENCES public.tools(id) ON DELETE SET NULL,
    status                  TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'approved', 'rejected', 'duplicate')),
    reviewed_by             UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reviewed_at             TIMESTAMPTZ,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.tool_inaccuracy_reports (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tool_id             UUID NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
    reporter_user_id    UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    field_name          TEXT NOT NULL,
    reported_detail     TEXT NOT NULL CHECK (char_length(reported_detail) BETWEEN 10 AND 1500),
    evidence_url        TEXT CHECK (evidence_url IS NULL OR evidence_url ~ '^https?://'),
    status              TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
    reviewed_by         UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.automation_job_runs (
    id              BIGSERIAL PRIMARY KEY,
    job_name        TEXT NOT NULL,
    idempotency_key TEXT NOT NULL UNIQUE,
    status          TEXT NOT NULL CHECK (status IN ('running', 'succeeded', 'failed')),
    items_processed INTEGER NOT NULL DEFAULT 0,
    items_failed    INTEGER NOT NULL DEFAULT 0,
    error_summary   TEXT,
    started_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    finished_at     TIMESTAMPTZ
);

-- 4. INDEXES
CREATE INDEX IF NOT EXISTS idx_tools_status_published ON public.tools (status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_tools_status_trending ON public.tools (status, trending_score DESC) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_tools_pricing_model ON public.tools (pricing_model) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_tools_deployments_gin ON public.tools USING GIN (deployments);
CREATE INDEX IF NOT EXISTS idx_tools_name_trgm ON public.tools USING GIN (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_tools_last_verified ON public.tools (last_verified_at ASC NULLS FIRST) WHERE status IN ('published', 'stale_warning');
CREATE INDEX IF NOT EXISTS idx_tool_categories_cat ON public.tool_categories (category_id, tool_id);
CREATE INDEX IF NOT EXISTS idx_tool_tags_tag ON public.tool_tags (tag_id, tool_id);
CREATE INDEX IF NOT EXISTS idx_tool_pricing_tool ON public.tool_pricing_tiers (tool_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON public.tool_submissions (status, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_revisions_status ON public.tool_revisions (status, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_link_checks_tool_time ON public.link_health_checks (tool_id, checked_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_created ON public.analytics_events (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_tool_type ON public.analytics_events (tool_id, event_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_outbox_unprocessed ON public.search_sync_outbox (created_at ASC) WHERE processed_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_audit_entity ON public.audit_logs (entity_type, entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_discovery_status ON public.discovery_candidates (status, created_at DESC);

-- 5. UPDATED_AT TRIGGERS
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_categories_updated_at BEFORE UPDATE ON public.categories FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_tools_updated_at BEFORE UPDATE ON public.tools FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_submissions_updated_at BEFORE UPDATE ON public.tool_submissions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_claims_updated_at BEFORE UPDATE ON public.tool_claims FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_collections_updated_at BEFORE UPDATE ON public.collections FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. GRANTS FOR DATA API + RLS ENABLE ON ALL 28 TABLES
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.categories, public.tags, public.tools, public.tool_categories, public.tool_tags,
    public.tool_pricing_tiers, public.tool_media, public.tool_translations, public.category_translations,
    public.collections, public.collection_items, public.sponsored_placements TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_pricing_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.category_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_upvotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_watchlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsored_placements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.link_health_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_daily_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.search_sync_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discovery_candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_inaccuracy_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_job_runs ENABLE ROW LEVEL SECURITY;

-- 7. HARDENED RLS POLICIES (Explicit TO clauses + (select auth.uid()))
CREATE POLICY profiles_select_own_or_staff ON public.profiles FOR SELECT TO authenticated
    USING ((select auth.uid()) = id OR private.is_staff());
CREATE POLICY profiles_update_own ON public.profiles FOR UPDATE TO authenticated
    USING ((select auth.uid()) = id)
    WITH CHECK ((select auth.uid()) = id AND role = (SELECT role FROM public.profiles WHERE id = (select auth.uid())));

CREATE POLICY categories_public_read ON public.categories FOR SELECT TO anon, authenticated
    USING (is_active = TRUE OR private.is_staff());
CREATE POLICY categories_staff_write ON public.categories FOR ALL TO authenticated
    USING (private.is_staff()) WITH CHECK (private.is_staff());

CREATE POLICY tags_public_read ON public.tags FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY tags_staff_write ON public.tags FOR ALL TO authenticated
    USING (private.is_staff()) WITH CHECK (private.is_staff());

CREATE POLICY tools_public_read ON public.tools FOR SELECT TO anon, authenticated
    USING (status = 'published' OR claimed_by_user_id = (select auth.uid()) OR private.is_staff());
CREATE POLICY tools_staff_write ON public.tools FOR ALL TO authenticated
    USING (private.is_staff()) WITH CHECK (private.is_staff());

CREATE POLICY tool_categories_public_read ON public.tool_categories FOR SELECT TO anon, authenticated
    USING (EXISTS (SELECT 1 FROM public.tools t WHERE t.id = tool_id AND (t.status = 'published' OR private.is_staff())));
CREATE POLICY tool_categories_staff_write ON public.tool_categories FOR ALL TO authenticated
    USING (private.is_staff()) WITH CHECK (private.is_staff());

CREATE POLICY tool_tags_public_read ON public.tool_tags FOR SELECT TO anon, authenticated
    USING (EXISTS (SELECT 1 FROM public.tools t WHERE t.id = tool_id AND (t.status = 'published' OR private.is_staff())));
CREATE POLICY tool_tags_staff_write ON public.tool_tags FOR ALL TO authenticated
    USING (private.is_staff()) WITH CHECK (private.is_staff());

CREATE POLICY tool_pricing_public_read ON public.tool_pricing_tiers FOR SELECT TO anon, authenticated
    USING (EXISTS (SELECT 1 FROM public.tools t WHERE t.id = tool_id AND (t.status = 'published' OR private.is_staff())));
CREATE POLICY tool_pricing_staff_write ON public.tool_pricing_tiers FOR ALL TO authenticated
    USING (private.is_staff()) WITH CHECK (private.is_staff());

CREATE POLICY tool_media_public_read ON public.tool_media FOR SELECT TO anon, authenticated
    USING (EXISTS (SELECT 1 FROM public.tools t WHERE t.id = tool_id AND (t.status = 'published' OR private.is_staff())));
CREATE POLICY tool_media_staff_write ON public.tool_media FOR ALL TO authenticated
    USING (private.is_staff()) WITH CHECK (private.is_staff());

CREATE POLICY tool_translations_public_read ON public.tool_translations FOR SELECT TO anon, authenticated
    USING (EXISTS (SELECT 1 FROM public.tools t WHERE t.id = tool_id AND (t.status = 'published' OR private.is_staff())));
CREATE POLICY tool_translations_staff_write ON public.tool_translations FOR ALL TO authenticated
    USING (private.is_staff()) WITH CHECK (private.is_staff());

CREATE POLICY category_translations_public_read ON public.category_translations FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY category_translations_staff_write ON public.category_translations FOR ALL TO authenticated
    USING (private.is_staff()) WITH CHECK (private.is_staff());

CREATE POLICY submissions_own_or_staff_read ON public.tool_submissions FOR SELECT TO authenticated
    USING (submitted_by = (select auth.uid()) OR private.is_staff());
CREATE POLICY submissions_auth_insert ON public.tool_submissions FOR INSERT TO authenticated
    WITH CHECK (submitted_by = (select auth.uid()));
CREATE POLICY submissions_staff_update ON public.tool_submissions FOR UPDATE TO authenticated
    USING (private.is_staff()) WITH CHECK (private.is_staff());

CREATE POLICY revisions_owner_or_staff_read ON public.tool_revisions FOR SELECT TO authenticated
    USING (submitted_by = (select auth.uid()) OR private.is_staff());
CREATE POLICY revisions_claimed_vendor_insert ON public.tool_revisions FOR INSERT TO authenticated
    WITH CHECK (
        private.is_staff() OR (
            submitted_by = (select auth.uid()) AND
            EXISTS (SELECT 1 FROM public.tools t WHERE t.id = tool_id AND t.claimed_by_user_id = (select auth.uid()))
        )
    );
CREATE POLICY revisions_staff_update ON public.tool_revisions FOR UPDATE TO authenticated
    USING (private.is_staff()) WITH CHECK (private.is_staff());

CREATE POLICY claims_own_or_staff ON public.tool_claims FOR ALL TO authenticated
    USING (user_id = (select auth.uid()) OR private.is_staff())
    WITH CHECK (user_id = (select auth.uid()) OR private.is_staff());

CREATE POLICY bookmarks_own_rw ON public.tool_bookmarks FOR ALL TO authenticated
    USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY upvotes_own_rw ON public.tool_upvotes FOR ALL TO authenticated
    USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY collections_read_public_or_own ON public.collections FOR SELECT TO anon, authenticated
    USING (is_public = TRUE OR user_id = (select auth.uid()) OR private.is_staff());
CREATE POLICY collections_own_insert ON public.collections FOR INSERT TO authenticated
    WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY collections_own_update ON public.collections FOR UPDATE TO authenticated
    USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY collections_own_delete ON public.collections FOR DELETE TO authenticated
    USING (user_id = (select auth.uid()));

CREATE POLICY collection_items_read ON public.collection_items FOR SELECT TO anon, authenticated
    USING (EXISTS (SELECT 1 FROM public.collections c WHERE c.id = collection_id AND (c.is_public = TRUE OR c.user_id = (select auth.uid()) OR private.is_staff())));
CREATE POLICY collection_items_own_write ON public.collection_items FOR ALL TO authenticated
    USING (EXISTS (SELECT 1 FROM public.collections c WHERE c.id = collection_id AND c.user_id = (select auth.uid())))
    WITH CHECK (EXISTS (SELECT 1 FROM public.collections c WHERE c.id = collection_id AND c.user_id = (select auth.uid())));

CREATE POLICY watchlists_own_rw ON public.tool_watchlists FOR ALL TO authenticated
    USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY newsletter_staff_only ON public.newsletter_subscribers FOR ALL TO authenticated
    USING (private.is_staff()) WITH CHECK (private.is_staff());

CREATE POLICY sponsored_public_active_read ON public.sponsored_placements FOR SELECT TO anon, authenticated
    USING ((is_active = TRUE AND NOW() BETWEEN start_at AND end_at) OR private.is_staff());
CREATE POLICY sponsored_admin_write ON public.sponsored_placements FOR ALL TO authenticated
    USING (private.current_user_role() IN ('admin', 'super_admin'))
    WITH CHECK (private.current_user_role() IN ('admin', 'super_admin'));

CREATE POLICY link_health_staff_read ON public.link_health_checks FOR SELECT TO authenticated
    USING (private.is_staff());

CREATE POLICY analytics_staff_only ON public.analytics_events FOR SELECT TO authenticated
    USING (private.is_staff());

CREATE POLICY daily_metrics_owner_or_staff ON public.tool_daily_metrics FOR SELECT TO authenticated
    USING (
        private.is_staff() OR
        EXISTS (SELECT 1 FROM public.tools t WHERE t.id = tool_id AND t.claimed_by_user_id = (select auth.uid()))
    );

CREATE POLICY outbox_staff_only ON public.search_sync_outbox FOR ALL TO authenticated
    USING (private.is_staff()) WITH CHECK (private.is_staff());

CREATE POLICY audit_logs_admin_read ON public.audit_logs FOR SELECT TO authenticated
    USING (private.current_user_role() IN ('admin', 'super_admin'));

CREATE POLICY discovery_candidates_staff ON public.discovery_candidates FOR ALL TO authenticated
    USING (private.is_staff()) WITH CHECK (private.is_staff());

CREATE POLICY inaccuracy_reports_auth_insert ON public.tool_inaccuracy_reports FOR INSERT TO authenticated
    WITH CHECK (reporter_user_id = (select auth.uid()));
CREATE POLICY inaccuracy_reports_own_or_staff_read ON public.tool_inaccuracy_reports FOR SELECT TO authenticated
    USING (reporter_user_id = (select auth.uid()) OR private.is_staff());
CREATE POLICY inaccuracy_reports_staff_update ON public.tool_inaccuracy_reports FOR UPDATE TO authenticated
    USING (private.is_staff()) WITH CHECK (private.is_staff());

CREATE POLICY job_runs_staff_read ON public.automation_job_runs FOR SELECT TO authenticated
    USING (private.is_staff());

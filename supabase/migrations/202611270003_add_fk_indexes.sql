-- ============================================================================
-- Migration 0003: Add covering indexes for all 31 unindexed foreign keys
-- Applied to Supabase project pdwkenfxyaxfeflebedb as `add_fk_indexes`.
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_analytics_events_placement_id ON public.analytics_events (placement_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_user_id ON public.analytics_events (user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor_id ON public.audit_logs (actor_id);
CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON public.categories (parent_id);
CREATE INDEX IF NOT EXISTS idx_collection_items_tool_id ON public.collection_items (tool_id);
CREATE INDEX IF NOT EXISTS idx_collections_user_id ON public.collections (user_id);
CREATE INDEX IF NOT EXISTS idx_discovery_candidates_dup_tool_id ON public.discovery_candidates (duplicate_of_tool_id);
CREATE INDEX IF NOT EXISTS idx_discovery_candidates_reviewed_by ON public.discovery_candidates (reviewed_by);
CREATE INDEX IF NOT EXISTS idx_newsletter_subscribers_user_id ON public.newsletter_subscribers (user_id);
CREATE INDEX IF NOT EXISTS idx_search_sync_outbox_tool_id ON public.search_sync_outbox (tool_id);
CREATE INDEX IF NOT EXISTS idx_sponsored_placements_cat_id ON public.sponsored_placements (category_id);
CREATE INDEX IF NOT EXISTS idx_sponsored_placements_created_by ON public.sponsored_placements (created_by);
CREATE INDEX IF NOT EXISTS idx_sponsored_placements_tool_id ON public.sponsored_placements (tool_id);
CREATE INDEX IF NOT EXISTS idx_tool_bookmarks_tool_id ON public.tool_bookmarks (tool_id);
CREATE INDEX IF NOT EXISTS idx_tool_claims_reviewed_by ON public.tool_claims (reviewed_by);
CREATE INDEX IF NOT EXISTS idx_tool_claims_tool_id ON public.tool_claims (tool_id);
CREATE INDEX IF NOT EXISTS idx_tool_claims_user_id ON public.tool_claims (user_id);
CREATE INDEX IF NOT EXISTS idx_tool_inaccuracy_reporter_id ON public.tool_inaccuracy_reports (reporter_user_id);
CREATE INDEX IF NOT EXISTS idx_tool_inaccuracy_reviewed_by ON public.tool_inaccuracy_reports (reviewed_by);
CREATE INDEX IF NOT EXISTS idx_tool_inaccuracy_tool_id ON public.tool_inaccuracy_reports (tool_id);
CREATE INDEX IF NOT EXISTS idx_tool_media_tool_id ON public.tool_media (tool_id);
CREATE INDEX IF NOT EXISTS idx_tool_revisions_reviewed_by ON public.tool_revisions (reviewed_by);
CREATE INDEX IF NOT EXISTS idx_tool_revisions_submitted_by ON public.tool_revisions (submitted_by);
CREATE INDEX IF NOT EXISTS idx_tool_revisions_tool_id ON public.tool_revisions (tool_id);
CREATE INDEX IF NOT EXISTS idx_tool_submissions_matched_tool_id ON public.tool_submissions (matched_tool_id);
CREATE INDEX IF NOT EXISTS idx_tool_submissions_primary_cat_id ON public.tool_submissions (primary_category_id);
CREATE INDEX IF NOT EXISTS idx_tool_submissions_reviewed_by ON public.tool_submissions (reviewed_by);
CREATE INDEX IF NOT EXISTS idx_tool_submissions_submitted_by ON public.tool_submissions (submitted_by);
CREATE INDEX IF NOT EXISTS idx_tool_upvotes_tool_id ON public.tool_upvotes (tool_id);
CREATE INDEX IF NOT EXISTS idx_tool_watchlists_tool_id ON public.tool_watchlists (tool_id);
CREATE INDEX IF NOT EXISTS idx_tools_claimed_by_user_id ON public.tools (claimed_by_user_id);

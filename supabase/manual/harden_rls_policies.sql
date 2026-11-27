-- ============================================================================
-- Manual SQL Editor Hardening Script (Optional Performance Advisor Cleanup)
-- Run in Supabase Dashboard -> SQL Editor for project `pdwkenfxyaxfeflebedb`.
--
-- Purpose:
--   1. Split overlapping FOR ALL policies into INSERT/UPDATE/DELETE policies so
--      the `authenticated` role has only one permissive SELECT policy per table
--      (clears the 11 `multiple_permissive_policies` performance warnings).
--   2. Add explicit storage.objects RLS policies for the `tool-assets` bucket.
-- ============================================================================

DROP POLICY IF EXISTS categories_staff_write ON public.categories;
CREATE POLICY categories_staff_insert ON public.categories FOR INSERT TO authenticated WITH CHECK (private.is_staff());
CREATE POLICY categories_staff_update ON public.categories FOR UPDATE TO authenticated USING (private.is_staff()) WITH CHECK (private.is_staff());
CREATE POLICY categories_staff_delete ON public.categories FOR DELETE TO authenticated USING (private.is_staff());

DROP POLICY IF EXISTS tags_staff_write ON public.tags;
CREATE POLICY tags_staff_insert ON public.tags FOR INSERT TO authenticated WITH CHECK (private.is_staff());
CREATE POLICY tags_staff_update ON public.tags FOR UPDATE TO authenticated USING (private.is_staff()) WITH CHECK (private.is_staff());
CREATE POLICY tags_staff_delete ON public.tags FOR DELETE TO authenticated USING (private.is_staff());

DROP POLICY IF EXISTS tools_staff_write ON public.tools;
CREATE POLICY tools_staff_insert ON public.tools FOR INSERT TO authenticated WITH CHECK (private.is_staff());
CREATE POLICY tools_staff_update ON public.tools FOR UPDATE TO authenticated USING (private.is_staff()) WITH CHECK (private.is_staff());
CREATE POLICY tools_staff_delete ON public.tools FOR DELETE TO authenticated USING (private.is_staff());

DROP POLICY IF EXISTS tool_categories_staff_write ON public.tool_categories;
CREATE POLICY tool_categories_staff_insert ON public.tool_categories FOR INSERT TO authenticated WITH CHECK (private.is_staff());
CREATE POLICY tool_categories_staff_update ON public.tool_categories FOR UPDATE TO authenticated USING (private.is_staff()) WITH CHECK (private.is_staff());
CREATE POLICY tool_categories_staff_delete ON public.tool_categories FOR DELETE TO authenticated USING (private.is_staff());

DROP POLICY IF EXISTS tool_tags_staff_write ON public.tool_tags;
CREATE POLICY tool_tags_staff_insert ON public.tool_tags FOR INSERT TO authenticated WITH CHECK (private.is_staff());
CREATE POLICY tool_tags_staff_update ON public.tool_tags FOR UPDATE TO authenticated USING (private.is_staff()) WITH CHECK (private.is_staff());
CREATE POLICY tool_tags_staff_delete ON public.tool_tags FOR DELETE TO authenticated USING (private.is_staff());

DROP POLICY IF EXISTS tool_pricing_staff_write ON public.tool_pricing_tiers;
CREATE POLICY tool_pricing_staff_insert ON public.tool_pricing_tiers FOR INSERT TO authenticated WITH CHECK (private.is_staff());
CREATE POLICY tool_pricing_staff_update ON public.tool_pricing_tiers FOR UPDATE TO authenticated USING (private.is_staff()) WITH CHECK (private.is_staff());
CREATE POLICY tool_pricing_staff_delete ON public.tool_pricing_tiers FOR DELETE TO authenticated USING (private.is_staff());

DROP POLICY IF EXISTS tool_media_staff_write ON public.tool_media;
CREATE POLICY tool_media_staff_insert ON public.tool_media FOR INSERT TO authenticated WITH CHECK (private.is_staff());
CREATE POLICY tool_media_staff_update ON public.tool_media FOR UPDATE TO authenticated USING (private.is_staff()) WITH CHECK (private.is_staff());
CREATE POLICY tool_media_staff_delete ON public.tool_media FOR DELETE TO authenticated USING (private.is_staff());

DROP POLICY IF EXISTS tool_translations_staff_write ON public.tool_translations;
CREATE POLICY tool_translations_staff_insert ON public.tool_translations FOR INSERT TO authenticated WITH CHECK (private.is_staff());
CREATE POLICY tool_translations_staff_update ON public.tool_translations FOR UPDATE TO authenticated USING (private.is_staff()) WITH CHECK (private.is_staff());
CREATE POLICY tool_translations_staff_delete ON public.tool_translations FOR DELETE TO authenticated USING (private.is_staff());

DROP POLICY IF EXISTS category_translations_staff_write ON public.category_translations;
CREATE POLICY category_translations_staff_insert ON public.category_translations FOR INSERT TO authenticated WITH CHECK (private.is_staff());
CREATE POLICY category_translations_staff_update ON public.category_translations FOR UPDATE TO authenticated USING (private.is_staff()) WITH CHECK (private.is_staff());
CREATE POLICY category_translations_staff_delete ON public.category_translations FOR DELETE TO authenticated USING (private.is_staff());

DROP POLICY IF EXISTS collection_items_own_write ON public.collection_items;
CREATE POLICY collection_items_own_insert ON public.collection_items FOR INSERT TO authenticated
    WITH CHECK (EXISTS (SELECT 1 FROM public.collections c WHERE c.id = collection_id AND c.user_id = (select auth.uid())));
CREATE POLICY collection_items_own_update ON public.collection_items FOR UPDATE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.collections c WHERE c.id = collection_id AND c.user_id = (select auth.uid())))
    WITH CHECK (EXISTS (SELECT 1 FROM public.collections c WHERE c.id = collection_id AND c.user_id = (select auth.uid())));
CREATE POLICY collection_items_own_delete ON public.collection_items FOR DELETE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.collections c WHERE c.id = collection_id AND c.user_id = (select auth.uid())));

DROP POLICY IF EXISTS sponsored_admin_write ON public.sponsored_placements;
CREATE POLICY sponsored_admin_insert ON public.sponsored_placements FOR INSERT TO authenticated
    WITH CHECK (private.current_user_role() IN ('admin', 'super_admin'));
CREATE POLICY sponsored_admin_update ON public.sponsored_placements FOR UPDATE TO authenticated
    USING (private.current_user_role() IN ('admin', 'super_admin'))
    WITH CHECK (private.current_user_role() IN ('admin', 'super_admin'));
CREATE POLICY sponsored_admin_delete ON public.sponsored_placements FOR DELETE TO authenticated
    USING (private.current_user_role() IN ('admin', 'super_admin'));

-- Storage policies for tool-assets bucket
CREATE POLICY "Public read tool-assets" ON storage.objects
    FOR SELECT TO anon, authenticated
    USING (bucket_id = 'tool-assets');

CREATE POLICY "Staff manage tool-assets" ON storage.objects
    FOR ALL TO authenticated
    USING (bucket_id = 'tool-assets' AND private.is_staff())
    WITH CHECK (bucket_id = 'tool-assets' AND private.is_staff());

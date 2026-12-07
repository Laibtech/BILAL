-- ============================================================================
-- Supabase PostgreSQL Schema & RLS Policies
-- Project: Abdul Rauf Bilal Portfolio, CMS, SEO, Analytics & Admin Studio
-- ============================================================================

-- 1. Site Profile & Contact Channels
CREATE TABLE IF NOT EXISTS public.site_profile (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  full_name VARCHAR(150) NOT NULL,
  role_title VARCHAR(200) NOT NULL,
  availability VARCHAR(150) NOT NULL,
  bio TEXT NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  phone_href VARCHAR(40) NOT NULL,
  whatsapp_number VARCHAR(30) NOT NULL,
  linkedin VARCHAR(255) NOT NULL,
  linkedin_label VARCHAR(200) NOT NULL,
  location VARCHAR(150) NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Education Details
CREATE TABLE IF NOT EXISTS public.education_details (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  degree VARCHAR(160) NOT NULL,
  institution VARCHAR(200) NOT NULL,
  graduated VARCHAR(80) NOT NULL,
  cgpa VARCHAR(20) NOT NULL,
  location VARCHAR(150) NOT NULL,
  summary TEXT NOT NULL,
  focus_areas_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Verified Achievements / KPIs
CREATE TABLE IF NOT EXISTS public.achievements (
  id VARCHAR(64) PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  display VARCHAR(80) NOT NULL,
  label VARCHAR(200) NOT NULL,
  metric_value INTEGER NULL,
  suffix VARCHAR(20) NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_achievements_sort ON public.achievements (sort_order);

-- 4. Featured Case Studies
CREATE TABLE IF NOT EXISTS public.featured_work (
  id VARCHAR(64) PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  number VARCHAR(16) NOT NULL,
  category VARCHAR(100) NOT NULL,
  title VARCHAR(200) NOT NULL,
  summary TEXT NOT NULL,
  metric_label VARCHAR(120) NOT NULL,
  metric_value VARCHAR(120) NOT NULL,
  highlights_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  tools_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  preview_type VARCHAR(24) NOT NULL DEFAULT 'tacos'
);
CREATE INDEX IF NOT EXISTS idx_featured_work_sort ON public.featured_work (sort_order);

-- 5. Marketplace & QA Service Areas
CREATE TABLE IF NOT EXISTS public.service_areas (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  number VARCHAR(16) NOT NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(100) NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_service_areas_sort ON public.service_areas (sort_order, id);

-- 6. Experience Timeline
CREATE TABLE IF NOT EXISTS public.experience (
  id VARCHAR(64) PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  role VARCHAR(180) NOT NULL,
  company VARCHAR(160) NOT NULL,
  dates VARCHAR(100) NOT NULL,
  type VARCHAR(100) NOT NULL,
  description TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_experience_sort ON public.experience (sort_order);

-- 7. Skill Groups (E-Commerce & QA)
CREATE TABLE IF NOT EXISTS public.skill_groups (
  group_key VARCHAR(32) PRIMARY KEY,
  label VARCHAR(120) NOT NULL,
  tools_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  skills_json JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- 8. Portfolio Extras (working_process, practice_principles, cms_content)
CREATE TABLE IF NOT EXISTS public.portfolio_extras (
  section_key VARCHAR(64) PRIMARY KEY,
  payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. SEO Settings & Per-Page Metadata
CREATE TABLE IF NOT EXISTS public.seo_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  site_url VARCHAR(255) NOT NULL,
  site_name VARCHAR(150) NOT NULL,
  default_title VARCHAR(200) NOT NULL,
  title_template VARCHAR(120) NOT NULL,
  default_description TEXT NOT NULL,
  keywords_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  og_title VARCHAR(200) NOT NULL,
  og_description TEXT NOT NULL,
  twitter_handle VARCHAR(80) NOT NULL DEFAULT '',
  google_site_verification VARCHAR(160) NOT NULL DEFAULT '',
  bing_site_verification VARCHAR(160) NOT NULL DEFAULT '',
  allow_indexing BOOLEAN NOT NULL DEFAULT TRUE,
  pages_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Client Inquiries (CRM Inbox)
CREATE TABLE IF NOT EXISTS public.inquiries (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(40) NOT NULL DEFAULT '',
  service VARCHAR(200) NOT NULL,
  budget VARCHAR(160) NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'in_progress', 'replied', 'archived')),
  notes TEXT NOT NULL DEFAULT '',
  source VARCHAR(24) NOT NULL DEFAULT 'contact_form'
    CHECK (source IN ('contact_form', 'manual')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_inquiries_status ON public.inquiries (status);
CREATE INDEX IF NOT EXISTS idx_inquiries_created ON public.inquiries (created_at DESC);

-- 11. Admin Activity Logs
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id VARCHAR(64) PRIMARY KEY,
  action VARCHAR(64) NOT NULL,
  section VARCHAR(100) NOT NULL,
  detail TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_activity_created ON public.activity_logs (created_at DESC);

-- 12. Real Visitor & CTA Analytics Events
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_type VARCHAR(32) NOT NULL CHECK (event_type IN ('pageview', 'whatsapp_click')),
  path VARCHAR(255) NOT NULL,
  referrer VARCHAR(500) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_analytics_type_created ON public.analytics_events (event_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_path ON public.analytics_events (path);

-- 13. Admin Role Helper (checks Supabase Auth JWT app_metadata.role = 'admin')
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    FALSE
  );
$$;

-- ============================================================================
-- Enable Row Level Security (RLS) on all tables
-- ============================================================================
ALTER TABLE public.site_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.featured_work ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_extras ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- Public read access for published portfolio & SEO tables
DROP POLICY IF EXISTS "Public read site_profile" ON public.site_profile;
CREATE POLICY "Public read site_profile" ON public.site_profile FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Public read education_details" ON public.education_details;
CREATE POLICY "Public read education_details" ON public.education_details FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Public read achievements" ON public.achievements;
CREATE POLICY "Public read achievements" ON public.achievements FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Public read featured_work" ON public.featured_work;
CREATE POLICY "Public read featured_work" ON public.featured_work FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Public read service_areas" ON public.service_areas;
CREATE POLICY "Public read service_areas" ON public.service_areas FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Public read experience" ON public.experience;
CREATE POLICY "Public read experience" ON public.experience FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Public read skill_groups" ON public.skill_groups;
CREATE POLICY "Public read skill_groups" ON public.skill_groups FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Public read portfolio_extras" ON public.portfolio_extras;
CREATE POLICY "Public read portfolio_extras" ON public.portfolio_extras FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Public read seo_settings" ON public.seo_settings;
CREATE POLICY "Public read seo_settings" ON public.seo_settings FOR SELECT USING (TRUE);

-- Admin write policies for portfolio & SEO tables
DROP POLICY IF EXISTS "Admin write site_profile" ON public.site_profile;
CREATE POLICY "Admin write site_profile" ON public.site_profile FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin write education_details" ON public.education_details;
CREATE POLICY "Admin write education_details" ON public.education_details FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin write achievements" ON public.achievements;
CREATE POLICY "Admin write achievements" ON public.achievements FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin write featured_work" ON public.featured_work;
CREATE POLICY "Admin write featured_work" ON public.featured_work FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin write service_areas" ON public.service_areas;
CREATE POLICY "Admin write service_areas" ON public.service_areas FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin write experience" ON public.experience;
CREATE POLICY "Admin write experience" ON public.experience FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin write skill_groups" ON public.skill_groups;
CREATE POLICY "Admin write skill_groups" ON public.skill_groups FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin write portfolio_extras" ON public.portfolio_extras;
CREATE POLICY "Admin write portfolio_extras" ON public.portfolio_extras FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin write seo_settings" ON public.seo_settings;
CREATE POLICY "Admin write seo_settings" ON public.seo_settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Inquiries: public can insert leads; only admin can read/update/delete
DROP POLICY IF EXISTS "Public insert inquiries" ON public.inquiries;
CREATE POLICY "Public insert inquiries" ON public.inquiries FOR INSERT WITH CHECK (source = 'contact_form');

DROP POLICY IF EXISTS "Admin manage inquiries" ON public.inquiries;
CREATE POLICY "Admin manage inquiries" ON public.inquiries FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Activity logs: admin only
DROP POLICY IF EXISTS "Admin manage activity_logs" ON public.activity_logs;
CREATE POLICY "Admin manage activity_logs" ON public.activity_logs FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Analytics events: public can insert events; only admin can read/delete
DROP POLICY IF EXISTS "Public insert analytics_events" ON public.analytics_events;
CREATE POLICY "Public insert analytics_events" ON public.analytics_events FOR INSERT WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Admin manage analytics_events" ON public.analytics_events;
CREATE POLICY "Admin manage analytics_events" ON public.analytics_events FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ============================================================================
-- Supabase Storage Bucket & Policies (portfolio-media)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio-media', 'portfolio-media', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read portfolio-media" ON storage.objects;
CREATE POLICY "Public read portfolio-media" ON storage.objects
  FOR SELECT USING (bucket_id = 'portfolio-media');

DROP POLICY IF EXISTS "Admin manage portfolio-media" ON storage.objects;
CREATE POLICY "Admin manage portfolio-media" ON storage.objects
  FOR ALL USING (bucket_id = 'portfolio-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'portfolio-media' AND public.is_admin());

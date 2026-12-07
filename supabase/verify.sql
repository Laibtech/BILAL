-- Run in Supabase SQL Editor after schema.sql and seed-from-mysql.sql

SELECT 'site_profile' AS table_name, COUNT(*) AS row_count FROM public.site_profile
UNION ALL SELECT 'education_details', COUNT(*) FROM public.education_details
UNION ALL SELECT 'achievements', COUNT(*) FROM public.achievements
UNION ALL SELECT 'featured_work', COUNT(*) FROM public.featured_work
UNION ALL SELECT 'service_areas', COUNT(*) FROM public.service_areas
UNION ALL SELECT 'experience', COUNT(*) FROM public.experience
UNION ALL SELECT 'skill_groups', COUNT(*) FROM public.skill_groups
UNION ALL SELECT 'portfolio_extras', COUNT(*) FROM public.portfolio_extras
UNION ALL SELECT 'seo_settings', COUNT(*) FROM public.seo_settings
UNION ALL SELECT 'inquiries', COUNT(*) FROM public.inquiries
UNION ALL SELECT 'activity_logs', COUNT(*) FROM public.activity_logs
UNION ALL SELECT 'analytics_events', COUNT(*) FROM public.analytics_events
ORDER BY table_name;

-- Verify RLS is enabled on all public tables
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- Verify storage bucket exists
SELECT id, name, public FROM storage.buckets WHERE id = 'portfolio-media';

/**
 * One-shot setup helper after running supabase/schema.sql & supabase/seed-from-mysql.sql:
 *   1. Creates/confirms the Supabase Auth Admin user (app_metadata.role = 'admin')
 *   2. Uploads local public/uploads/* assets to Supabase Storage bucket 'portfolio-media'
 *   3. Updates cms_content media/logo URLs pointing to /uploads/* -> Supabase Storage URLs
 *   4. Verifies row counts across all 12 PostgreSQL tables
 *
 * Usage:
 *   node --env-file=.env.local scripts/setup-supabase.mjs
 */

import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const BUCKET = "portfolio-media";
const MIME_BY_EXT = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const adminEmail = process.env.ADMIN_EMAIL?.trim() || "admin@abdulraufbilal.com";
  const adminPassword = process.env.ADMIN_INITIAL_PASSWORD?.trim();

  if (!url || !serviceKey) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 1. Provision Supabase Auth Admin User
  if (adminPassword) {
    const { data: usersData, error: listErr } = await supabase.auth.admin.listUsers();
    if (listErr) throw listErr;
    const existing = usersData.users.find(
      (u) => u.email?.toLowerCase() === adminEmail.toLowerCase(),
    );

    if (existing) {
      const { error } = await supabase.auth.admin.updateUserById(existing.id, {
        password: adminPassword,
        email_confirm: true,
        app_metadata: { ...(existing.app_metadata ?? {}), role: "admin" },
      });
      if (error) throw error;
      console.log(`Updated Supabase Auth admin user: ${adminEmail}`);
    } else {
      const { error } = await supabase.auth.admin.createUser({
        email: adminEmail,
        password: adminPassword,
        email_confirm: true,
        user_metadata: { name: "Abdul Rauf Bilal" },
        app_metadata: { role: "admin" },
      });
      if (error) throw error;
      console.log(`Created Supabase Auth admin user: ${adminEmail}`);
    }
  } else {
    console.log("Skipped Admin user creation (ADMIN_INITIAL_PASSWORD not set).");
  }

  // 2. Ensure storage bucket & upload files from public/uploads/
  await supabase.storage.createBucket(BUCKET, { public: true }).catch(() => {});

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  const uploadedUrlMap = new Map();
  try {
    const entries = await fs.readdir(uploadsDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      const contentType = MIME_BY_EXT[ext];
      if (!contentType) continue;

      const bytes = await fs.readFile(path.join(uploadsDir, entry.name));
      const { error } = await supabase.storage.from(BUCKET).upload(entry.name, bytes, {
        contentType,
        upsert: true,
      });
      if (error) {
        console.warn(`Upload warning for ${entry.name}:`, error.message);
        continue;
      }
      const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(entry.name);
      uploadedUrlMap.set(`/uploads/${entry.name}`, pub.publicUrl);
      console.log(`Uploaded to Supabase Storage: ${entry.name} -> ${pub.publicUrl}`);
    }
  } catch {
    console.log("No local public/uploads directory found to migrate.");
  }

  // 3. Rewrite /uploads/* URLs inside cms_content if present
  if (uploadedUrlMap.size > 0) {
    const { data: cmsRow } = await supabase
      .from("portfolio_extras")
      .select("payload_json")
      .eq("section_key", "cms_content")
      .maybeSingle();

    if (cmsRow?.payload_json) {
      const cms = cmsRow.payload_json;
      let changed = false;
      if (cms.brand?.logoUrl && uploadedUrlMap.has(cms.brand.logoUrl)) {
        cms.brand.logoUrl = uploadedUrlMap.get(cms.brand.logoUrl);
        changed = true;
      }
      if (cms.media?.heroPortraitUrl && uploadedUrlMap.has(cms.media.heroPortraitUrl)) {
        cms.media.heroPortraitUrl = uploadedUrlMap.get(cms.media.heroPortraitUrl);
        changed = true;
      }
      if (cms.media?.aboutPortraitUrl && uploadedUrlMap.has(cms.media.aboutPortraitUrl)) {
        cms.media.aboutPortraitUrl = uploadedUrlMap.get(cms.media.aboutPortraitUrl);
        changed = true;
      }
      if (changed) {
        await supabase
          .from("portfolio_extras")
          .update({ payload_json: cms, updated_at: new Date().toISOString() })
          .eq("section_key", "cms_content");
        console.log("Updated cms_content media URLs to Supabase Storage public URLs.");
      }
    }
  }

  // 4. Verify table row counts
  const tables = [
    "site_profile",
    "education_details",
    "achievements",
    "featured_work",
    "service_areas",
    "experience",
    "skill_groups",
    "portfolio_extras",
    "seo_settings",
    "inquiries",
    "activity_logs",
    "analytics_events",
  ];
  for (const t of tables) {
    const { count, error } = await supabase
      .from(t)
      .select("*", { count: "exact", head: true });
    console.log(`Table ${t}: ${error ? `ERROR (${error.message})` : `${count} rows`}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

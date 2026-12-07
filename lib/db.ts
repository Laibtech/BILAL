import mysql, { type Pool } from "mysql2/promise";

export function getDbConfig() {
  return {
    host: process.env.MYSQL_HOST?.trim() || "127.0.0.1",
    port: Number(process.env.MYSQL_PORT || 3307),
    user: process.env.MYSQL_USER?.trim() || "root",
    password: process.env.MYSQL_PASSWORD ?? "",
    database: process.env.MYSQL_DATABASE?.trim() || "bilal",
  };
}

const SCHEMA_VERSION = 3;

const globalForDb = globalThis as typeof globalThis & {
  __arbMysqlPool?: Pool;
  __arbMysqlSchemaReady?: Promise<void>;
  __arbMysqlSchemaVersion?: number;
};

export function getDbPool(): Pool {
  if (!globalForDb.__arbMysqlPool) {
    const cfg = getDbConfig();
    globalForDb.__arbMysqlPool = mysql.createPool({
      host: cfg.host,
      port: cfg.port,
      user: cfg.user,
      password: cfg.password,
      database: cfg.database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      connectTimeout: 5000,
    });
  }
  return globalForDb.__arbMysqlPool;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS site_profile (
    id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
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
    updated_at DATETIME(3) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS education_details (
    id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
    degree VARCHAR(160) NOT NULL,
    institution VARCHAR(200) NOT NULL,
    graduated VARCHAR(80) NOT NULL,
    cgpa VARCHAR(20) NOT NULL,
    location VARCHAR(150) NOT NULL,
    summary TEXT NOT NULL,
    focus_areas_json JSON NOT NULL,
    updated_at DATETIME(3) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS achievements (
    id VARCHAR(64) NOT NULL PRIMARY KEY,
    sort_order INT NOT NULL DEFAULT 0,
    display VARCHAR(80) NOT NULL,
    label VARCHAR(200) NOT NULL,
    metric_value INT NULL,
    suffix VARCHAR(20) NOT NULL DEFAULT ''
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS featured_work (
    id VARCHAR(64) NOT NULL PRIMARY KEY,
    sort_order INT NOT NULL DEFAULT 0,
    number VARCHAR(16) NOT NULL,
    category VARCHAR(100) NOT NULL,
    title VARCHAR(200) NOT NULL,
    summary TEXT NOT NULL,
    metric_label VARCHAR(120) NOT NULL,
    metric_value VARCHAR(120) NOT NULL,
    highlights_json JSON NOT NULL,
    tools_json JSON NOT NULL,
    preview_type VARCHAR(24) NOT NULL DEFAULT 'tacos'
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS service_areas (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    sort_order INT NOT NULL DEFAULT 0,
    number VARCHAR(16) NOT NULL,
    title VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS experience (
    id VARCHAR(64) NOT NULL PRIMARY KEY,
    sort_order INT NOT NULL DEFAULT 0,
    role VARCHAR(180) NOT NULL,
    company VARCHAR(160) NOT NULL,
    dates VARCHAR(100) NOT NULL,
    type VARCHAR(100) NOT NULL,
    description TEXT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS skill_groups (
    group_key VARCHAR(32) NOT NULL PRIMARY KEY,
    label VARCHAR(120) NOT NULL,
    tools_json JSON NOT NULL,
    skills_json JSON NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS portfolio_extras (
    section_key VARCHAR(64) NOT NULL PRIMARY KEY,
    payload_json JSON NOT NULL,
    updated_at DATETIME(3) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS inquiries (
    id VARCHAR(64) NOT NULL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(254) NOT NULL,
    phone VARCHAR(40) NOT NULL DEFAULT '',
    service VARCHAR(200) NOT NULL,
    budget VARCHAR(160) NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'new',
    notes TEXT NOT NULL,
    source VARCHAR(24) NOT NULL DEFAULT 'contact_form',
    created_at DATETIME(3) NOT NULL,
    updated_at DATETIME(3) NOT NULL,
    INDEX idx_inquiries_status (status),
    INDEX idx_inquiries_created (created_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS activity_logs (
    id VARCHAR(64) NOT NULL PRIMARY KEY,
    action VARCHAR(64) NOT NULL,
    section VARCHAR(100) NOT NULL,
    detail TEXT NOT NULL,
    created_at DATETIME(3) NOT NULL,
    INDEX idx_activity_created (created_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS admin_users (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(191) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at DATETIME(3) NOT NULL,
    updated_at DATETIME(3) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS analytics_events (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    event_type VARCHAR(32) NOT NULL,
    path VARCHAR(255) NOT NULL,
    referrer VARCHAR(500) NOT NULL DEFAULT '',
    created_at DATETIME(3) NOT NULL,
    INDEX idx_analytics_type_created (event_type, created_at),
    INDEX idx_analytics_path (path)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS seo_settings (
    id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
    site_url VARCHAR(255) NOT NULL,
    site_name VARCHAR(150) NOT NULL,
    default_title VARCHAR(200) NOT NULL,
    title_template VARCHAR(120) NOT NULL,
    default_description TEXT NOT NULL,
    keywords_json JSON NOT NULL,
    og_title VARCHAR(200) NOT NULL,
    og_description TEXT NOT NULL,
    twitter_handle VARCHAR(80) NOT NULL DEFAULT '',
    google_site_verification VARCHAR(160) NOT NULL DEFAULT '',
    bing_site_verification VARCHAR(160) NOT NULL DEFAULT '',
    allow_indexing TINYINT(1) NOT NULL DEFAULT 1,
    pages_json JSON NOT NULL,
    updated_at DATETIME(3) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

export async function ensureDbSchema(): Promise<void> {
  if (
    !globalForDb.__arbMysqlSchemaReady ||
    globalForDb.__arbMysqlSchemaVersion !== SCHEMA_VERSION
  ) {
    globalForDb.__arbMysqlSchemaVersion = SCHEMA_VERSION;
    globalForDb.__arbMysqlSchemaReady = (async () => {
      const pool = getDbPool();
      for (const sql of SCHEMA_STATEMENTS) {
        await pool.query(sql);
      }
    })().catch((err) => {
      globalForDb.__arbMysqlSchemaReady = undefined;
      globalForDb.__arbMysqlSchemaVersion = undefined;
      throw err;
    });
  }
  return globalForDb.__arbMysqlSchemaReady;
}

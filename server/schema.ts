// สคีมาฐานข้อมูล (SQLite / libSQL / Turso) — ใช้ IF NOT EXISTS จึงรันซ้ำได้อย่างปลอดภัย
// ฟิลด์ที่เป็นอาร์เรย์/ออบเจ็กต์ (skills, gallery, attachments ฯลฯ) เก็บเป็น JSON text
export const SCANNED_DOCUMENTS_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS scanned_documents (
  scanned_document_id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  page_count  INTEGER NOT NULL CHECK (page_count > 0),
  size        INTEGER NOT NULL CHECK (size > 0 AND size <= 1048576),
  pdf         BLOB NOT NULL,
  created_by  TEXT NOT NULL REFERENCES staff(staff_id),
  created_at  TEXT NOT NULL
);
`;

export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS categories (
  category_id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  icon_name   TEXT NOT NULL DEFAULT '',
  color       TEXT NOT NULL DEFAULT '',
  sort_order  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS departments (
  department_id         TEXT PRIMARY KEY,
  code       TEXT NOT NULL,
  name       TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS project_types (
  name TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS authors (
  author_id              TEXT PRIMARY KEY,
  student_code    TEXT NOT NULL,
  name            TEXT NOT NULL,
  level           TEXT NOT NULL,
  classroom       TEXT NOT NULL DEFAULT '',
  department      TEXT NOT NULL DEFAULT '',
  bio             TEXT NOT NULL DEFAULT '',
  avatar_url      TEXT,
  skills          TEXT NOT NULL DEFAULT '[]',
  contacts        TEXT NOT NULL DEFAULT '{}',
  joined_at       TEXT NOT NULL,
  followers_count INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_authors_student_code ON authors(student_code);

CREATE TABLE IF NOT EXISTS projects (
  project_id              TEXT PRIMARY KEY,
  project_code    TEXT NOT NULL,
  title           TEXT NOT NULL,
  subtitle        TEXT NOT NULL DEFAULT '',
  type            TEXT NOT NULL DEFAULT '',
  category_id     TEXT NOT NULL DEFAULT '',
  department_name TEXT NOT NULL DEFAULT '',
  level           TEXT NOT NULL,
  academic_year   TEXT NOT NULL DEFAULT '',
  status          TEXT NOT NULL CHECK (status IN ('published','pending','revision','draft')),
  featured        INTEGER NOT NULL DEFAULT 0,
  cover_image     TEXT NOT NULL DEFAULT '',
  gallery         TEXT NOT NULL DEFAULT '[]',
  abstract        TEXT NOT NULL DEFAULT '',
  background      TEXT NOT NULL DEFAULT '',
  objectives      TEXT NOT NULL DEFAULT '[]',
  methodology     TEXT NOT NULL DEFAULT '[]',
  benefits        TEXT NOT NULL DEFAULT '[]',
  author_ids      TEXT NOT NULL DEFAULT '[]',
  advisor         TEXT NOT NULL DEFAULT '',
  technologies    TEXT NOT NULL DEFAULT '[]',
  attachments     TEXT NOT NULL DEFAULT '[]',
  views           INTEGER NOT NULL DEFAULT 0,
  stars_count     INTEGER NOT NULL DEFAULT 0,
  review_notes    TEXT NOT NULL DEFAULT '[]',
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_code   ON projects(project_code);

CREATE TABLE IF NOT EXISTS students (
  student_id               TEXT PRIMARY KEY,
  student_code     TEXT NOT NULL UNIQUE,
  password_hash    TEXT NOT NULL,
  name             TEXT NOT NULL,
  level            TEXT NOT NULL,
  classroom        TEXT NOT NULL DEFAULT '',
  department       TEXT NOT NULL DEFAULT '',
  bio              TEXT NOT NULL DEFAULT '',
  avatar_url       TEXT,
  contacts         TEXT NOT NULL DEFAULT '{}',
  linked_author_id TEXT,
  joined_at        TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS student_stars (
  student_id TEXT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  project_id TEXT NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
  PRIMARY KEY (student_id, project_id)
);

CREATE TABLE IF NOT EXISTS student_follows (
  student_id TEXT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  author_id  TEXT NOT NULL REFERENCES authors(author_id) ON DELETE CASCADE,
  PRIMARY KEY (student_id, author_id)
);

CREATE TABLE IF NOT EXISTS staff (
  staff_id            TEXT PRIMARY KEY,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name          TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('Admin','Reviewer','Staff')),
  role_label    TEXT NOT NULL,
  position      TEXT NOT NULL DEFAULT ''
);

${SCANNED_DOCUMENTS_SCHEMA_SQL}
`;

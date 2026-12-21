// สร้างตาราง + นำเข้าข้อมูลตั้งต้น (จาก src/data/seedData.ts) เข้า Turso
//   npm run db:setup                         สร้างตาราง และนำเข้าข้อมูลถ้าฐานข้อมูลยังว่าง
//   npm run db:setup -- --force              ล้างข้อมูลทั้งหมดแล้วนำเข้าใหม่
//   npm run db:setup -- --demo-students      เพิ่มบัญชีนักศึกษาตัวอย่าง (เฉพาะตอนพัฒนา)
import 'dotenv/config';
import { randomBytes } from 'node:crypto';
import { db, isRemote } from './db.js';
import { SCHEMA_SQL } from './schema.js';
import { hashPassword } from './auth.js';
import { j } from './mappers.js';
import {
  SEED_AUTHORS, SEED_CATEGORIES, SEED_DEPARTMENTS, SEED_PROJECTS, SEED_PROJECT_TYPES, SEED_STAFF, SEED_STUDENTS,
} from '../src/data/seedData';
import type { InStatement } from '@libsql/client';

const force = process.argv.includes('--force');
const demoStudents = process.argv.includes('--demo-students');

await db.executeMultiple(SCHEMA_SQL);

const existing = Number((await db.execute('SELECT COUNT(*) AS n FROM projects')).rows[0].n)
  + Number((await db.execute('SELECT COUNT(*) AS n FROM staff')).rows[0].n);
if (existing > 0 && !force) {
  console.log('ฐานข้อมูลมีข้อมูลอยู่แล้ว — ข้ามการนำเข้า (ใช้ --force ถ้าต้องการล้างแล้วนำเข้าใหม่)');
  process.exit(0);
}
if (force && isRemote && process.env.CONFIRM_WIPE !== 'yes') {
  console.error('--force กับฐานข้อมูล Turso จะลบข้อมูลจริงทั้งหมด หากแน่ใจให้ตั้ง CONFIRM_WIPE=yes');
  process.exit(1);
}

const stmts: InStatement[] = [];
if (force) {
  for (const t of ['scanned_documents', 'student_stars', 'student_follows', 'students', 'projects', 'authors', 'categories', 'departments', 'project_types', 'staff'])
    stmts.push(`DELETE FROM ${t}`);
}

SEED_CATEGORIES.forEach((c) => stmts.push({
  sql: 'INSERT INTO categories (id,name,slug,description,icon_name,color,sort_order) VALUES (?,?,?,?,?,?,?)',
  args: [c.id, c.name, c.slug, c.description, c.iconName, c.color, c.order],
}));
SEED_DEPARTMENTS.forEach((d) => stmts.push({
  sql: 'INSERT INTO departments (id,code,name,sort_order) VALUES (?,?,?,?)', args: [d.id, d.code, d.name, d.order],
}));
SEED_PROJECT_TYPES.forEach((t) => stmts.push({ sql: 'INSERT INTO project_types (name) VALUES (?)', args: [t] }));
SEED_AUTHORS.forEach((a) => stmts.push({
  sql: `INSERT INTO authors (id,student_code,name,level,classroom,department,bio,avatar_url,skills,contacts,joined_at,followers_count)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
  args: [a.id, a.studentCode, a.name, a.level, a.classroom, a.department, a.bio, a.avatarUrl ?? null, j(a.skills), j(a.contacts), a.joinedAt, a.followersCount],
}));
SEED_PROJECTS.forEach((p) => stmts.push({
  sql: `INSERT INTO projects (id,project_code,title,subtitle,type,category_id,department_name,level,academic_year,status,featured,cover_image,gallery,
          abstract,background,objectives,methodology,benefits,author_ids,advisor,technologies,attachments,views,stars_count,review_notes,created_at,updated_at)
        VALUES (${Array(27).fill('?').join(',')})`,
  args: [p.id, p.projectCode, p.title, p.subtitle, p.type, p.categoryId, p.departmentName, p.level, p.academicYear, p.status, p.featured ? 1 : 0,
    p.coverImage, j(p.gallery), p.abstract, p.background, j(p.objectives), j(p.methodology), j(p.benefits), j(p.authorIds), p.advisor,
    j(p.technologies), j(p.attachments), p.views, p.starsCount, j(p.reviewNotes), p.createdAt, p.updatedAt],
}));

// รหัสผ่านเจ้าหน้าที่: ใช้ SEED_STAFF_PASSWORD ถ้าตั้งไว้ ไม่เช่นนั้นสุ่มให้และแสดงครั้งเดียวด้านล่าง
const issued: string[] = [];
for (const st of SEED_STAFF) {
  const pw = process.env.SEED_STAFF_PASSWORD || randomBytes(9).toString('base64url');
  issued.push(`  ${st.username.padEnd(10)} (${st.role})  รหัสผ่าน: ${pw}`);
  stmts.push({
    sql: 'INSERT INTO staff (id,username,password_hash,name,role,role_label,position) VALUES (?,?,?,?,?,?,?)',
    args: [st.id, st.username, await hashPassword(pw), st.name, st.role, st.roleLabel, st.position],
  });
}

if (demoStudents) {
  for (const s of SEED_STUDENTS) {
    stmts.push({
      sql: `INSERT INTO students (id,student_code,password_hash,name,level,classroom,department,bio,avatar_url,contacts,linked_author_id,joined_at)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      args: [s.id, s.studentCode, await hashPassword(s.password), s.name, s.level, s.classroom, s.department, s.bio, s.avatarUrl ?? null,
        j(s.contacts), s.linkedAuthorId ?? null, s.joinedAt],
    });
    s.starredProjectIds.forEach((pid) => stmts.push({ sql: 'INSERT OR IGNORE INTO student_stars (student_id,project_id) VALUES (?,?)', args: [s.id, pid] }));
    s.followedAuthorIds.forEach((aid) => stmts.push({ sql: 'INSERT OR IGNORE INTO student_follows (student_id,author_id) VALUES (?,?)', args: [s.id, aid] }));
  }
}

await db.batch(stmts, 'write');
console.log(`นำเข้าข้อมูลสำเร็จ (${SEED_PROJECTS.length} โครงงาน, ${SEED_AUTHORS.length} ผู้จัดทำ)`);
console.log('\nบัญชีเจ้าหน้าที่ — จดไว้ตอนนี้ จะไม่แสดงอีก:\n' + issued.join('\n'));
if (demoStudents) console.log('\nเพิ่มบัญชีนักศึกษาตัวอย่างแล้ว (ห้ามใช้บน production)');

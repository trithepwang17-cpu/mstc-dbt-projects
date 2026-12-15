// นำเข้าข้อมูลเดิมที่เคยกรอกไว้ใน localStorage ของเบราว์เซอร์เครื่องเก่า เข้า Turso
//   1) เปิดเว็บเวอร์ชันเก่าในเครื่องที่มีข้อมูล → F12 → Console แล้วรันโค้ดใน README หัวข้อ "ย้ายข้อมูลเก่า"
//   2) npm run db:import -- mstc-export.json
// ข้อมูลที่มี id ซ้ำกับในฐานข้อมูลจะถูกเขียนทับ; บัญชีเจ้าหน้าที่ไม่ถูกนำเข้า
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import type { InStatement } from '@libsql/client';
import { db } from './db.js';
import { hashPassword } from './auth.js';
import { j } from './mappers.js';
import type { Author, Category, DepartmentItem, Project, StudentUser } from '../src/types';

const file = process.argv[2];
if (!file) { console.error('วิธีใช้: npm run db:import -- mstc-export.json'); process.exit(1); }
const d = JSON.parse(readFileSync(file, 'utf8')) as {
  projects?: Project[]; authors?: Author[]; categories?: Category[]; departments?: DepartmentItem[];
  projectTypes?: string[]; students?: StudentUser[];
};

const s: InStatement[] = [];
for (const c of d.categories ?? []) s.push({ sql: 'INSERT OR REPLACE INTO categories (id,name,slug,description,icon_name,color,sort_order) VALUES (?,?,?,?,?,?,?)', args: [c.id, c.name, c.slug, c.description, c.iconName, c.color, c.order] });
for (const x of d.departments ?? []) s.push({ sql: 'INSERT OR REPLACE INTO departments (id,code,name,sort_order) VALUES (?,?,?,?)', args: [x.id, x.code, x.name, x.order] });
for (const t of d.projectTypes ?? []) s.push({ sql: 'INSERT OR IGNORE INTO project_types (name) VALUES (?)', args: [t] });
for (const a of d.authors ?? []) s.push({ sql: 'INSERT OR REPLACE INTO authors (id,student_code,name,level,classroom,department,bio,avatar_url,skills,contacts,joined_at,followers_count) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)', args: [a.id, a.studentCode, a.name, a.level, a.classroom, a.department, a.bio, a.avatarUrl ?? null, j(a.skills), j(a.contacts), a.joinedAt, a.followersCount] });
for (const p of d.projects ?? []) s.push({ sql: `INSERT OR REPLACE INTO projects (id,project_code,title,subtitle,type,category_id,department_name,level,academic_year,status,featured,cover_image,gallery,abstract,background,objectives,methodology,benefits,author_ids,advisor,technologies,attachments,views,stars_count,review_notes,created_at,updated_at) VALUES (${Array(27).fill('?').join(',')})`, args: [p.id, p.projectCode, p.title, p.subtitle, p.type, p.categoryId, p.departmentName, p.level, p.academicYear, p.status, p.featured ? 1 : 0, p.coverImage, j(p.gallery), p.abstract, p.background, j(p.objectives), j(p.methodology), j(p.benefits), j(p.authorIds), p.advisor, j(p.technologies), j(p.attachments), p.views, p.starsCount, j(p.reviewNotes), p.createdAt, p.updatedAt] });

// นักศึกษา: รหัสผ่านเดิมเป็นข้อความธรรมดา → นำมา hash (เก็บรหัสเดิมไว้ใช้ต่อ); ถ้าว่างให้สุ่มและแจ้งท้ายสคริปต์
const issued: string[] = [];
for (const u of d.students ?? []) {
  const pw = u.password || randomBytes(6).toString('base64url');
  if (!u.password) issued.push(`${u.studentCode}: ${pw}`);
  s.push({ sql: 'INSERT OR REPLACE INTO students (id,student_code,password_hash,name,level,classroom,department,bio,avatar_url,contacts,linked_author_id,joined_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)', args: [u.id, u.studentCode, await hashPassword(pw), u.name, u.level, u.classroom, u.department, u.bio, u.avatarUrl ?? null, j(u.contacts), u.linkedAuthorId ?? null, u.joinedAt] });
  for (const pid of u.starredProjectIds ?? []) s.push({ sql: 'INSERT OR IGNORE INTO student_stars (student_id,project_id) VALUES (?,?)', args: [u.id, pid] });
  for (const aid of u.followedAuthorIds ?? []) s.push({ sql: 'INSERT OR IGNORE INTO student_follows (student_id,author_id) VALUES (?,?)', args: [u.id, aid] });
}
await db.batch(s, 'write');
console.log(`นำเข้าแล้ว: ${d.projects?.length ?? 0} โครงงาน, ${d.authors?.length ?? 0} ผู้จัดทำ, ${d.students?.length ?? 0} นักศึกษา`);
if (issued.length) console.log('รหัสผ่านที่สุ่มให้:\n' + issued.join('\n'));

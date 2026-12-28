import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { Hono, type Context } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { bodyLimit } from 'hono/body-limit';
import { secureHeaders } from 'hono/secure-headers';
import { db } from './db.js';
import { clearFails, createToken, hashPassword, isLocked, readToken, recordFail, verifyPassword, type SessionKind } from './auth.js';
import { j, toAuthor, toCategory, toDepartment, toProject, toScannedDocument, toStaff, toStudent } from './mappers.js';
import { SCANNED_DOCUMENTS_SCHEMA_SQL } from './schema.js';
import type { Row } from '@libsql/client';

const isProd = process.env.NODE_ENV === 'production';
// บทบาทที่อนุมัติเผยแพร่ / ส่งกลับแก้ไขโครงงานได้ (ปรับได้ที่นี่ที่เดียว)
const REVIEW_ROLES = ['Admin', 'Reviewer'];
const ADMIN_ROLES = ['Admin'];

const COOKIE = { student: 'mstc_student', staff: 'mstc_staff' } as const;
const TTL = { student: 60 * 60 * 24 * 14, staff: 60 * 60 * 8 } as const;

const app = new Hono();
const today = () => new Date().toISOString().slice(0, 10);

class HttpError extends Error {
  constructor(public status: 400 | 401 | 403 | 404 | 409 | 413 | 429, message: string) { super(message); }
}

// ---------- middleware ----------
app.use('*', secureHeaders({
  // รูปปก/อวาตาร์เป็น data: URL และ SVG ที่สร้างในเบราว์เซอร์
  contentSecurityPolicy: {
    defaultSrc: ["'self'"],
    imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
    styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
    scriptSrc: ["'self'"],
    connectSrc: ["'self'"],
  },
}));
app.use('/api/*', bodyLimit({ maxSize: 4 * 1024 * 1024, onError: (c) => c.json({ error: 'ข้อมูลที่ส่งมีขนาดใหญ่เกินไป' }, 413) }));
// ป้องกัน CSRF เบื้องต้น: คำขอที่เปลี่ยนข้อมูลต้องมาจาก origin เดียวกัน
app.use('/api/*', async (c, next) => {
  if (c.req.method !== 'GET') {
    const origin = c.req.header('origin');
    if (origin && new URL(origin).host !== c.req.header('host')) return c.json({ error: 'Origin ไม่ได้รับอนุญาต' }, 403);
  }
  await next();
});
app.onError((err, c) => {
  if (err instanceof HttpError) return c.json({ ok: false, error: err.message }, err.status);
  console.error('[api]', err);
  return c.json({ ok: false, error: 'เกิดข้อผิดพลาดภายในระบบ' }, 500);
});

// ---------- helpers ----------
async function body(c: Context): Promise<Record<string, unknown>> {
  const b = await c.req.json().catch(() => null);
  if (!b || typeof b !== 'object' || Array.isArray(b)) throw new HttpError(400, 'รูปแบบข้อมูลไม่ถูกต้อง');
  return b as Record<string, unknown>;
}
const s = (v: unknown, max = 5000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const arr = (v: unknown, max = 200) => (Array.isArray(v) ? v.slice(0, max) : []);
const strArr = (v: unknown) => arr(v).filter((x): x is string => typeof x === 'string').map((x) => x.slice(0, 2000));
const level = (v: unknown) => { if (v !== 'ปวช.' && v !== 'ปวส.') throw new HttpError(400, 'ระดับชั้นไม่ถูกต้อง'); return v; };
const contacts = (v: unknown) => {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const out: Record<string, string> = {};
  for (const k of ['facebook', 'line', 'github', 'portfolio']) if (s(o[k], 300)) out[k] = s(o[k], 300);
  return out;
};

function setSession(c: Context, kind: SessionKind, id: string) {
  setCookie(c, COOKIE[kind], createToken(id, kind, TTL[kind]), {
    httpOnly: true, sameSite: 'Lax', secure: isProd, path: '/', maxAge: TTL[kind],
  });
}

async function currentStudentRow(c: Context): Promise<Row | null> {
  const id = readToken(getCookie(c, COOKIE.student), 'student');
  if (!id) return null;
  return (await db.execute({ sql: 'SELECT * FROM students WHERE student_id = ?', args: [id] })).rows[0] ?? null;
}
async function currentStaffRow(c: Context): Promise<Row | null> {
  const id = readToken(getCookie(c, COOKIE.staff), 'staff');
  if (!id) return null;
  return (await db.execute({ sql: 'SELECT * FROM staff WHERE staff_id = ?', args: [id] })).rows[0] ?? null;
}
async function requireStudent(c: Context): Promise<Row> {
  const r = await currentStudentRow(c);
  if (!r) throw new HttpError(401, 'กรุณาเข้าสู่ระบบนักศึกษาก่อน');
  return r;
}
async function requireStaff(c: Context, roles?: string[]): Promise<Row> {
  const r = await currentStaffRow(c);
  if (!r) throw new HttpError(401, 'กรุณาเข้าสู่ระบบเจ้าหน้าที่ก่อน');
  if (roles && !roles.includes(String(r.role))) throw new HttpError(403, 'บทบาทของคุณไม่มีสิทธิ์ดำเนินการนี้');
  return r;
}

async function studentView(row: Row) {
  const id = String(row.student_id);
  const [st, fo] = await db.batch([
    { sql: 'SELECT project_id FROM student_stars WHERE student_id = ?', args: [id] },
    { sql: 'SELECT author_id FROM student_follows WHERE student_id = ?', args: [id] },
  ], 'read');
  return toStudent(row, st.rows.map((r) => String(r.project_id)), fo.rows.map((r) => String(r.author_id)));
}

async function loadTaxonomy() {
  const [cats, depts, types] = await db.batch([
    'SELECT * FROM categories ORDER BY sort_order, name',
    'SELECT * FROM departments ORDER BY sort_order, code',
    'SELECT name FROM project_types ORDER BY rowid',
  ], 'read');
  return {
    categories: cats.rows.map(toCategory),
    departments: depts.rows.map(toDepartment),
    projectTypes: types.rows.map((r) => String(r.name)),
  };
}

const loginKey = (c: Context, who: string) => `${c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local'}|${who.toLowerCase()}`;

// ---------- bootstrap: ข้อมูลทั้งหมดที่หน้าเว็บต้องใช้ ----------
app.get('/api/bootstrap', async (c) => {
  const [studentRow, staffRow] = await Promise.all([currentStudentRow(c), currentStaffRow(c)]);
  const student = studentRow ? await studentView(studentRow) : null;
  const isStaff = !!staffRow;

  const [projects, authors, tax] = await Promise.all([
    db.execute(isStaff ? 'SELECT * FROM projects ORDER BY created_at DESC, rowid DESC' : "SELECT * FROM projects WHERE status = 'published' ORDER BY created_at DESC, rowid DESC"),
    db.execute('SELECT * FROM authors ORDER BY rowid'),
    loadTaxonomy(),
  ]);

  // ช่องทางติดต่อผู้จัดทำ: เห็นได้เฉพาะเจ้าหน้าที่ / ผู้ที่ติดตามแล้ว / เจ้าของโปรไฟล์ตัวเอง
  const unlocked = new Set<string>([...(student?.followedAuthorIds ?? []), ...(student?.linkedAuthorId ? [student.linkedAuthorId] : [])]);

  return c.json({
    projects: projects.rows.map(toProject),
    authors: authors.rows.map((r) => toAuthor(r, isStaff || unlocked.has(String(r.author_id)))),
    ...tax,
    currentStudent: student,
    currentStaff: staffRow ? toStaff(staffRow) : null,
  });
});

// ---------- projects: ค้นหา กรอง เรียงลำดับ และแบ่งหน้าฝั่งเซิร์ฟเวอร์ ----------
const LIST_COLUMNS =
  'project_id, project_code, title, subtitle, type, category_id, department_name, level, academic_year, status, featured, cover_image, abstract, author_ids, advisor, technologies, views, stars_count, created_at, updated_at';

app.get('/api/projects', async (c) => {
  const staffRow = await currentStaffRow(c);
  const isStaff = !!staffRow;

  const rawPage = Number(c.req.query('page') ?? 1);
  const rawPageSize = Number(c.req.query('pageSize') ?? 12);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const pageSize = Number.isFinite(rawPageSize) && rawPageSize >= 1 ? Math.min(48, Math.floor(rawPageSize)) : 12;

  const q = s(c.req.query('q'), 200).toLowerCase();
  const type = s(c.req.query('type'), 100);
  const category = s(c.req.query('category'), 100);
  const lvl = s(c.req.query('level'), 20);
  const year = s(c.req.query('year'), 20);
  const tech = s(c.req.query('tech'), 100);
  const sort = s(c.req.query('sort'), 20);
  const reqStatus = s(c.req.query('status'), 20);

  const where: string[] = [];
  const args: (string | number)[] = [];

  // ผู้ใช้ทั่วไปเห็นเฉพาะ published; เจ้าหน้าที่สามารถกรองตามสถานะได้
  if (!isStaff) {
    where.push("status = 'published'");
  } else if (reqStatus && reqStatus !== 'all' && ['published', 'pending', 'revision', 'draft'].includes(reqStatus)) {
    where.push('status = ?');
    args.push(reqStatus);
  }

  if (type && type !== 'all') {
    where.push('type = ?');
    args.push(type);
  }
  if (category && category !== 'all') {
    where.push('category_id = ?');
    args.push(category);
  }
  if (lvl && lvl !== 'all') {
    where.push('level = ?');
    args.push(lvl);
  }
  if (year && year !== 'all') {
    where.push('academic_year = ?');
    args.push(year);
  }
  if (tech && tech !== 'all') {
    where.push('EXISTS (SELECT 1 FROM json_each(projects.technologies) WHERE value = ?)');
    args.push(tech);
  }
  if (q) {
    const like = `%${q}%`;
    where.push(
      `(LOWER(title) LIKE ? OR LOWER(subtitle) LIKE ? OR LOWER(project_code) LIKE ? OR LOWER(abstract) LIKE ? OR LOWER(advisor) LIKE ? OR LOWER(type) LIKE ? OR LOWER(technologies) LIKE ? OR EXISTS (SELECT 1 FROM authors a WHERE LOWER(a.name || ' ' || a.classroom) LIKE ? AND instr(projects.author_ids, '"' || a.author_id || '"') > 0))`
    );
    args.push(like, like, like, like, like, like, like, like);
  }

  const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
  const orderSql =
    sort === 'popular'
      ? 'ORDER BY (views + stars_count * 5) DESC, created_at DESC, rowid DESC'
      : sort === 'title'
        ? 'ORDER BY title COLLATE NOCASE ASC, rowid DESC'
        : 'ORDER BY created_at DESC, rowid DESC';

  const countRes = await db.execute({ sql: `SELECT COUNT(*) AS total FROM projects ${whereSql}`, args });
  const total = Number(countRes.rows[0]?.total ?? 0);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * pageSize;

  const facetWhere = isStaff ? '' : "WHERE status = 'published'";
  const [rowsRes, facetRes] = await Promise.all([
    db.execute({
      sql: `SELECT ${LIST_COLUMNS} FROM projects ${whereSql} ${orderSql} LIMIT ? OFFSET ?`,
      args: [...args, pageSize, offset],
    }),
    db.execute(`SELECT category_id, academic_year, technologies FROM projects ${facetWhere}`),
  ]);

  const yearsSet = new Set<string>();
  const techSet = new Set<string>();
  const categoryCounts: Record<string, number> = {};
  for (const r of facetRes.rows) {
    const y = String(r.academic_year ?? '');
    if (y) yearsSet.add(y);
    const cid = String(r.category_id ?? '');
    if (cid) categoryCounts[cid] = (categoryCounts[cid] ?? 0) + 1;
    try {
      const techs = JSON.parse(String(r.technologies ?? '[]'));
      if (Array.isArray(techs)) {
        for (const t of techs) if (typeof t === 'string' && t) techSet.add(t);
      }
    } catch {
      // ignore invalid JSON
    }
  }

  return c.json({
    items: rowsRes.rows.map(toProject),
    page: safePage,
    pageSize,
    total,
    totalPages,
    facets: {
      totalPublished: facetRes.rows.length,
      years: Array.from(yearsSet).sort((a, b) => b.localeCompare(a)),
      technologies: Array.from(techSet).sort((a, b) => a.localeCompare(b)),
      categoryCounts,
    },
  });
});

// ---------- auth: นักศึกษา ----------
app.post('/api/auth/student/login', async (c) => {
  const b = await body(c);
  const code = s(b.studentCode, 50);
  const key = loginKey(c, code);
  if (isLocked(key)) throw new HttpError(429, 'ลองเข้าสู่ระบบผิดหลายครั้งเกินไป กรุณารอ 15 นาที');
  const row = (await db.execute({ sql: 'SELECT * FROM students WHERE student_code = ?', args: [code] })).rows[0];
  const ok = row && typeof b.password === 'string' && (await verifyPassword(b.password, String(row.password_hash)));
  if (!ok) { recordFail(key); throw new HttpError(401, 'รหัสนักศึกษาหรือรหัสผ่านไม่ถูกต้อง'); }
  clearFails(key);
  setSession(c, 'student', String(row.student_id));
  return c.json({ ok: true, student: await studentView(row) });
});

app.post('/api/auth/student/register', async (c) => {
  const b = await body(c);
  const code = s(b.studentCode, 50), name = s(b.name, 200), password = typeof b.password === 'string' ? b.password : '';
  if (!code || !name || !password) throw new HttpError(400, 'กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน');
  if (password.length < 4) throw new HttpError(400, 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร');
  const lv = level(b.level);
  const classroom = s(b.classroom, 50) || `${lv}1/1`;

  if ((await db.execute({ sql: 'SELECT 1 FROM students WHERE student_code = ?', args: [code] })).rows.length)
    throw new HttpError(409, 'รหัสนักศึกษานี้ลงทะเบียนไว้ในระบบแล้ว');

  const a = (await db.execute({ sql: 'SELECT * FROM authors WHERE student_code = ? LIMIT 1', args: [code] })).rows[0];
  const id = `stu-${randomUUID().slice(0, 8)}`;
  await db.execute({
    sql: `INSERT INTO students (student_id, student_code, password_hash, name, level, classroom, department, bio, avatar_url, contacts, linked_author_id, joined_at)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    args: [id, code, await hashPassword(password), name, lv, classroom, 'สาขาเทคโนโลยีธุรกิจดิจิทัล',
      a ? String(a.bio) : `นักศึกษา${classroom} สาขาเทคโนโลยีธุรกิจดิจิทัล วิทยาลัยเทคนิคแม่สอด`,
      a?.avatar_url == null ? null : String(a.avatar_url), a ? String(a.contacts) : '{}', a ? String(a.author_id) : null, today()],
  });
  setSession(c, 'student', id);
  const row = (await db.execute({ sql: 'SELECT * FROM students WHERE student_id = ?', args: [id] })).rows[0];
  return c.json({ ok: true, student: await studentView(row) });
});

app.post('/api/auth/student/logout', (c) => { deleteCookie(c, COOKIE.student, { path: '/' }); return c.json({ ok: true }); });

app.patch('/api/me/profile', async (c) => {
  const me = await requireStudent(c);
  const b = await body(c);
  const next = {
    name: b.name !== undefined ? s(b.name, 200) || String(me.name) : String(me.name),
    level: b.level !== undefined ? level(b.level) : String(me.level),
    classroom: b.classroom !== undefined ? s(b.classroom, 50) : String(me.classroom),
    bio: b.bio !== undefined ? s(b.bio, 2000) : String(me.bio),
    avatar: b.avatarUrl !== undefined ? (typeof b.avatarUrl === 'string' && b.avatarUrl ? b.avatarUrl : null) : (me.avatar_url == null ? null : String(me.avatar_url)),
    contacts: b.contacts !== undefined ? j(contacts(b.contacts)) : String(me.contacts),
  };
  const stmts = [{
    sql: 'UPDATE students SET name=?, level=?, classroom=?, bio=?, avatar_url=?, contacts=? WHERE student_id = ?',
    args: [next.name, next.level, next.classroom, next.bio, next.avatar, next.contacts, String(me.student_id)],
  }];
  if (me.linked_author_id) {
    stmts.push({
      sql: 'UPDATE authors SET name=?, level=?, classroom=?, bio=?, avatar_url=?, contacts=? WHERE author_id = ?',
      args: [next.name, next.level, next.classroom, next.bio, next.avatar, next.contacts, String(me.linked_author_id)],
    });
  }
  await db.batch(stmts, 'write');
  const row = (await db.execute({ sql: 'SELECT * FROM students WHERE student_id = ?', args: [String(me.student_id)] })).rows[0];
  return c.json({ ok: true, student: await studentView(row) });
});

app.post('/api/me/password', async (c) => {
  const me = await requireStudent(c);
  const b = await body(c);
  if (typeof b.currentPassword !== 'string' || !(await verifyPassword(b.currentPassword, String(me.password_hash))))
    throw new HttpError(400, 'รหัสผ่านปัจจุบันไม่ถูกต้อง');
  if (typeof b.newPassword !== 'string' || b.newPassword.length < 4) throw new HttpError(400, 'รหัสผ่านใหม่ต้องมีอย่างน้อย 4 ตัวอักษร');
  await db.execute({ sql: 'UPDATE students SET password_hash = ? WHERE student_id = ?', args: [await hashPassword(b.newPassword), String(me.student_id)] });
  return c.json({ ok: true });
});

// ---------- นักศึกษา: ติดดาว / ติดตาม / ยอดเข้าชม ----------
app.post('/api/projects/:id/star', async (c) => {
  const me = await requireStudent(c);
  const pid = c.req.param('id');
  const p = (await db.execute({ sql: "SELECT project_id FROM projects WHERE project_id = ? AND status = 'published'", args: [pid] })).rows[0];
  if (!p) throw new HttpError(404, 'ไม่พบโครงงาน');
  const tx = await db.transaction('write');
  try {
    const del = await tx.execute({ sql: 'DELETE FROM student_stars WHERE student_id=? AND project_id=?', args: [String(me.student_id), pid] });
    const starred = del.rowsAffected === 0;
    if (starred) await tx.execute({ sql: 'INSERT INTO student_stars (student_id, project_id) VALUES (?,?)', args: [String(me.student_id), pid] });
    await tx.execute({ sql: 'UPDATE projects SET stars_count = MAX(0, stars_count + ?) WHERE project_id = ?', args: [starred ? 1 : -1, pid] });
    const cnt = (await tx.execute({ sql: 'SELECT stars_count FROM projects WHERE project_id = ?', args: [pid] })).rows[0];
    await tx.commit();
    return c.json({ ok: true, starred, starsCount: Number(cnt.stars_count) });
  } finally { tx.close(); }
});

app.post('/api/authors/:id/follow', async (c) => {
  const me = await requireStudent(c);
  const aid = c.req.param('id');
  if (!(await db.execute({ sql: 'SELECT 1 FROM authors WHERE author_id = ?', args: [aid] })).rows.length) throw new HttpError(404, 'ไม่พบผู้จัดทำ');
  const tx = await db.transaction('write');
  try {
    const del = await tx.execute({ sql: 'DELETE FROM student_follows WHERE student_id=? AND author_id=?', args: [String(me.student_id), aid] });
    const followed = del.rowsAffected === 0;
    if (followed) await tx.execute({ sql: 'INSERT INTO student_follows (student_id, author_id) VALUES (?,?)', args: [String(me.student_id), aid] });
    await tx.execute({ sql: 'UPDATE authors SET followers_count = MAX(0, followers_count + ?) WHERE author_id = ?', args: [followed ? 1 : -1, aid] });
    const row = (await tx.execute({ sql: 'SELECT * FROM authors WHERE author_id = ?', args: [aid] })).rows[0];
    await tx.commit();
    // ส่งช่องทางติดต่อกลับมาเฉพาะตอนที่ติดตามอยู่
    const own = String(me.linked_author_id ?? '') === aid;
    return c.json({ ok: true, followed, author: toAuthor(row, followed || own) });
  } finally { tx.close(); }
});

app.post('/api/projects/:id/view', async (c) => {
  await db.execute({ sql: "UPDATE projects SET views = views + 1 WHERE project_id = ? AND status = 'published'", args: [c.req.param('id')] });
  return c.json({ ok: true });
});

// ---------- auth: เจ้าหน้าที่ ----------
app.post('/api/auth/staff/login', async (c) => {
  const b = await body(c);
  const username = s(b.username, 100);
  const key = loginKey(c, `staff:${username}`);
  if (isLocked(key)) throw new HttpError(429, 'ลองเข้าสู่ระบบผิดหลายครั้งเกินไป กรุณารอ 15 นาที');
  const row = (await db.execute({ sql: 'SELECT * FROM staff WHERE username = ?', args: [username] })).rows[0];
  const ok = row && typeof b.password === 'string' && (await verifyPassword(b.password, String(row.password_hash)));
  if (!ok) { recordFail(key); throw new HttpError(401, 'ชื่อผู้ใช้หรือรหัสผ่านเจ้าหน้าที่ไม่ถูกต้อง'); }
  clearFails(key);
  setSession(c, 'staff', String(row.staff_id));
  return c.json({ ok: true, staff: toStaff(row) });
});
app.post('/api/auth/staff/logout', (c) => { deleteCookie(c, COOKIE.staff, { path: '/' }); return c.json({ ok: true }); });

async function requireScannerStaff(c: Context): Promise<Row> {
  const staff = await requireStaff(c);
  await db.executeMultiple(SCANNED_DOCUMENTS_SCHEMA_SQL);
  c.header('Cache-Control', 'private, no-store');
  return staff;
}

app.get('/api/admin/scanned-documents', async (c) => {
  await requireScannerStaff(c);
  const result = await db.execute('SELECT scanned_document_id, name, page_count, size, created_by, created_at FROM scanned_documents ORDER BY created_at DESC, scanned_document_id DESC');
  return c.json({ documents: result.rows.map(toScannedDocument) });
});

app.post('/api/admin/scanned-documents', async (c) => {
  const staff = await requireScannerStaff(c);
  const form = await c.req.formData().catch(() => null);
  if (!form) throw new HttpError(400, 'รูปแบบข้อมูลเอกสารไม่ถูกต้อง');
  const name = s(form.get('name'), 120).replace(/[\u0000-\u001f\u007f/\\]/g, '').replace(/\.pdf$/i, '').trim();
  const pageCount = Number(form.get('pageCount'));
  const pdf = form.get('pdf');
  if (!name || !Number.isSafeInteger(pageCount) || pageCount < 1) throw new HttpError(400, 'ชื่อเอกสารหรือจำนวนหน้าไม่ถูกต้อง');
  if (!(pdf instanceof File) || pdf.type !== 'application/pdf') throw new HttpError(400, 'กรุณาส่งไฟล์ PDF');
  if (pdf.size > 1024 * 1024) throw new HttpError(413, 'บันทึกได้ไม่เกิน 1 MB ต่อไฟล์ กรุณาลดจำนวนหน้า หรือดาวน์โหลดลงเครื่องแทน');
  const bytes = await pdf.arrayBuffer();
  const content = Buffer.from(bytes);
  if (content.subarray(0, 5).toString() !== '%PDF-' || !content.subarray(-1024).includes(Buffer.from('%%EOF'))) {
    throw new HttpError(400, 'ไฟล์ PDF ไม่สมบูรณ์');
  }
  const document = {
    id: randomUUID(), name, pageCount, size: pdf.size,
    createdBy: String(staff.staff_id), createdAt: new Date().toISOString(),
  };
  await db.execute({
    sql: 'INSERT INTO scanned_documents (scanned_document_id, name, page_count, size, pdf, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    args: [document.id, document.name, document.pageCount, document.size, bytes, document.createdBy, document.createdAt],
  });
  return c.json({ document }, 201);
});

app.get('/api/admin/scanned-documents/:id/file', async (c) => {
  await requireScannerStaff(c);
  const row = (await db.execute({ sql: 'SELECT name, size, pdf FROM scanned_documents WHERE scanned_document_id = ?', args: [c.req.param('id')] })).rows[0];
  if (!row) throw new HttpError(404, 'ไม่พบเอกสารที่บันทึกไว้');
  const filename = encodeURIComponent(String(row.name) + '.pdf').replace(/['()*]/g, char => '%' + char.charCodeAt(0).toString(16).toUpperCase());
  return c.body(row.pdf as ArrayBuffer, 200, {
    'Content-Type': 'application/pdf',
    'Content-Length': String(row.size),
    'Content-Disposition': `attachment; filename="scan.pdf"; filename*=UTF-8''${filename}`,
  });
});

// ---------- admin: โครงงาน ----------
const STATUSES = ['published', 'pending', 'revision', 'draft'];

app.put('/api/admin/projects', async (c) => {
  const staff = await requireStaff(c);
  const b = await body(c);
  const status = s(b.status, 20);
  if (!STATUSES.includes(status)) throw new HttpError(400, 'สถานะโครงงานไม่ถูกต้อง');
  if ((status === 'published' || status === 'revision') && !REVIEW_ROLES.includes(String(staff.role)))
    throw new HttpError(403, 'การอนุมัติเผยแพร่ต้องดำเนินการโดยผู้ดูแลระบบหรือคณะกรรมการตรวจสอบ');
  const title = s(b.title, 500), code = s(b.projectCode, 100);
  if (!title || !code) throw new HttpError(400, 'กรุณากรอกรหัสโครงงานและชื่อเรื่อง');

  const id = s(b.id, 100) || `proj-${randomUUID().slice(0, 8)}`;
  const f = [
    id, code, title, s(b.subtitle, 1000) || title, s(b.type, 200), s(b.categoryId, 100), s(b.departmentName, 300),
    level(b.level), s(b.academicYear, 20) || '2568', status, b.featured ? 1 : 0, typeof b.coverImage === 'string' ? b.coverImage : '',
    j(strArr(b.gallery)), s(b.abstract, 20000), s(b.background, 20000), j(strArr(b.objectives)), j(strArr(b.methodology)),
    j(strArr(b.benefits)), j(strArr(b.authorIds)), s(b.advisor, 300), j(strArr(b.technologies)),
    j(arr(b.attachments).filter((x) => x && typeof x === 'object')),
  ];
  const now = today();
  await db.execute({
    sql: `INSERT INTO projects (project_id, project_code, title, subtitle, type, category_id, department_name, level, academic_year, status, featured,
            cover_image, gallery, abstract, background, objectives, methodology, benefits, author_ids, advisor, technologies, attachments,
            views, stars_count, review_notes, created_at, updated_at)
          VALUES (${f.map(() => '?').join(',')}, 1, 0, '[]', ?, ?)
          ON CONFLICT(project_id) DO UPDATE SET project_code=excluded.project_code, title=excluded.title, subtitle=excluded.subtitle, type=excluded.type,
            category_id=excluded.category_id, department_name=excluded.department_name, level=excluded.level, academic_year=excluded.academic_year,
            status=excluded.status, featured=excluded.featured, cover_image=excluded.cover_image, gallery=excluded.gallery, abstract=excluded.abstract,
            background=excluded.background, objectives=excluded.objectives, methodology=excluded.methodology, benefits=excluded.benefits,
            author_ids=excluded.author_ids, advisor=excluded.advisor, technologies=excluded.technologies, attachments=excluded.attachments,
            updated_at=excluded.updated_at`,
    args: [...f, now, now] as (string | number)[],
  });
  const row = (await db.execute({ sql: 'SELECT * FROM projects WHERE project_id = ?', args: [id] })).rows[0];
  return c.json({ ok: true, project: toProject(row) });
});

app.delete('/api/admin/projects/:id', async (c) => {
  await requireStaff(c, ADMIN_ROLES);
  await db.execute({ sql: 'DELETE FROM projects WHERE project_id = ?', args: [c.req.param('id')] });
  return c.json({ ok: true });
});

app.post('/api/admin/projects/:id/status', async (c) => {
  const staff = await requireStaff(c);
  const b = await body(c);
  const status = s(b.status, 20);
  if (!STATUSES.includes(status)) throw new HttpError(400, 'สถานะโครงงานไม่ถูกต้อง');
  if ((status === 'published' || status === 'revision') && !REVIEW_ROLES.includes(String(staff.role)))
    throw new HttpError(403, 'การอนุมัติเผยแพร่ต้องดำเนินการโดยผู้ดูแลระบบหรือคณะกรรมการตรวจสอบ');
  const id = c.req.param('id');
  const cur = (await db.execute({ sql: 'SELECT review_notes FROM projects WHERE project_id = ?', args: [id] })).rows[0];
  if (!cur) throw new HttpError(404, 'ไม่พบโครงงาน');

  let notes = JSON.parse(String(cur.review_notes)) as unknown[];
  const note = s(b.note, 2000);
  if (note) {
    // ชื่อ/บทบาทผู้ตรวจดึงจาก session ฝั่งเซิร์ฟเวอร์ ปลอมจาก client ไม่ได้
    notes = [{
      id: `rev-${randomUUID().slice(0, 8)}`, reviewerName: String(staff.name), reviewerRole: String(staff.role_label),
      action: status === 'published' ? 'approved' : status === 'revision' ? 'revision' : 'submitted', note, createdAt: today(),
    }, ...notes];
  }
  await db.execute({ sql: 'UPDATE projects SET status=?, review_notes=?, updated_at=? WHERE project_id = ?', args: [status, j(notes), today(), id] });
  const row = (await db.execute({ sql: 'SELECT * FROM projects WHERE project_id = ?', args: [id] })).rows[0];
  return c.json({ ok: true, project: toProject(row) });
});

// ---------- admin: ผู้จัดทำ ----------
app.put('/api/admin/authors', async (c) => {
  await requireStaff(c);
  const b = await body(c);
  const name = s(b.name, 200), code = s(b.studentCode, 50);
  if (!name || !code) throw new HttpError(400, 'กรุณากรอกรหัสนักศึกษาและชื่อผู้จัดทำ');
  const id = s(b.id, 100) || `author-${randomUUID().slice(0, 8)}`;
  await db.execute({
    sql: `INSERT INTO authors (author_id, student_code, name, level, classroom, department, bio, avatar_url, skills, contacts, joined_at, followers_count)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,0)
          ON CONFLICT(author_id) DO UPDATE SET student_code=excluded.student_code, name=excluded.name, level=excluded.level, classroom=excluded.classroom,
            department=excluded.department, bio=excluded.bio, avatar_url=excluded.avatar_url, skills=excluded.skills, contacts=excluded.contacts`,
    args: [id, code, name, level(b.level), s(b.classroom, 50), s(b.department, 300), s(b.bio, 2000),
      typeof b.avatarUrl === 'string' && b.avatarUrl ? b.avatarUrl : null, j(strArr(b.skills)), j(contacts(b.contacts)), today()],
  });
  const row = (await db.execute({ sql: 'SELECT * FROM authors WHERE author_id = ?', args: [id] })).rows[0];
  return c.json({ ok: true, author: toAuthor(row, true) });
});

// ---------- admin: หมวดหมู่ / แผนก / ประเภทผลงาน (ตอบกลับชุดข้อมูลอ้างอิงล่าสุดเสมอ) ----------
app.put('/api/admin/categories', async (c) => {
  await requireStaff(c, ADMIN_ROLES);
  const b = await body(c);
  const name = s(b.name, 200);
  if (!name) throw new HttpError(400, 'กรุณากรอกชื่อหมวดหมู่');
  const id = s(b.id, 100) || `cat-${randomUUID().slice(0, 8)}`;
  await db.execute({
    sql: `INSERT INTO categories (category_id, name, slug, description, icon_name, color, sort_order) VALUES (?,?,?,?,?,?,?)
          ON CONFLICT(category_id) DO UPDATE SET name=excluded.name, slug=excluded.slug, description=excluded.description,
            icon_name=excluded.icon_name, color=excluded.color, sort_order=excluded.sort_order`,
    args: [id, name, s(b.slug, 200), s(b.description, 1000), s(b.iconName, 100), s(b.color, 100), Number(b.order) || 0],
  });
  return c.json({ ok: true, ...(await loadTaxonomy()) });
});
app.delete('/api/admin/categories/:id', async (c) => {
  await requireStaff(c, ADMIN_ROLES);
  await db.execute({ sql: 'DELETE FROM categories WHERE category_id = ?', args: [c.req.param('id')] });
  return c.json({ ok: true, ...(await loadTaxonomy()) });
});
app.post('/api/admin/categories/:id/move', async (c) => {
  await requireStaff(c, ADMIN_ROLES);
  const dir = s((await body(c)).direction, 4);
  if (dir !== 'up' && dir !== 'down') throw new HttpError(400, 'ทิศทางไม่ถูกต้อง');
  const all = (await db.execute('SELECT category_id, sort_order FROM categories ORDER BY sort_order, name')).rows;
  const i = all.findIndex((r) => String(r.category_id) === c.req.param('id'));
  const k = dir === 'up' ? i - 1 : i + 1;
  if (i !== -1 && k >= 0 && k < all.length) {
    await db.batch([
      { sql: 'UPDATE categories SET sort_order=? WHERE category_id=?', args: [Number(all[k].sort_order), String(all[i].category_id)] },
      { sql: 'UPDATE categories SET sort_order=? WHERE category_id=?', args: [Number(all[i].sort_order), String(all[k].category_id)] },
    ], 'write');
  }
  return c.json({ ok: true, ...(await loadTaxonomy()) });
});

app.put('/api/admin/departments', async (c) => {
  await requireStaff(c, ADMIN_ROLES);
  const b = await body(c);
  const name = s(b.name, 300);
  if (!name) throw new HttpError(400, 'กรุณากรอกชื่อแผนกวิชา');
  const id = s(b.id, 100) || `dept-${randomUUID().slice(0, 8)}`;
  await db.execute({
    sql: `INSERT INTO departments (department_id, code, name, sort_order) VALUES (?,?,?,?)
          ON CONFLICT(department_id) DO UPDATE SET code=excluded.code, name=excluded.name, sort_order=excluded.sort_order`,
    args: [id, s(b.code, 50), name, Number(b.order) || 0],
  });
  return c.json({ ok: true, ...(await loadTaxonomy()) });
});
app.delete('/api/admin/departments/:id', async (c) => {
  await requireStaff(c, ADMIN_ROLES);
  await db.execute({ sql: 'DELETE FROM departments WHERE department_id = ?', args: [c.req.param('id')] });
  return c.json({ ok: true, ...(await loadTaxonomy()) });
});

app.post('/api/admin/project-types', async (c) => {
  await requireStaff(c, ADMIN_ROLES);
  const name = s((await body(c)).name, 200);
  if (!name) throw new HttpError(400, 'กรุณากรอกชื่อประเภทผลงาน');
  await db.execute({ sql: 'INSERT OR IGNORE INTO project_types (name) VALUES (?)', args: [name] });
  return c.json({ ok: true, ...(await loadTaxonomy()) });
});
app.delete('/api/admin/project-types/:name', async (c) => {
  await requireStaff(c, ADMIN_ROLES);
  await db.execute({ sql: 'DELETE FROM project_types WHERE name = ?', args: [decodeURIComponent(c.req.param('name'))] });
  return c.json({ ok: true, ...(await loadTaxonomy()) });
});

app.all('/api/*', (c) => c.json({ ok: false, error: 'ไม่พบ API ที่เรียก' }, 404));

export default app;

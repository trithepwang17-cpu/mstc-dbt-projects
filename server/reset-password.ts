// รีเซ็ตรหัสผ่านโดยผู้ดูแลระบบ (รันจากเครื่องที่มี .env ชี้ไปที่ Turso)
//   npm run user:reset -- student 6720204001 รหัสใหม่
//   npm run user:reset -- staff admin รหัสใหม่
import { db } from './db.js';
import { hashPassword } from './auth.js';

const [kind, id, pw] = process.argv.slice(2);
if ((kind !== 'student' && kind !== 'staff') || !id || !pw) {
  console.error('วิธีใช้: npm run user:reset -- <student|staff> <รหัสนักศึกษา|username> <รหัสผ่านใหม่>');
  process.exit(1);
}
if (pw.length < 4) { console.error('รหัสผ่านใหม่ต้องมีอย่างน้อย 4 ตัวอักษร'); process.exit(1); }

const sql = kind === 'student'
  ? 'UPDATE students SET password_hash = ? WHERE student_code = ?'
  : 'UPDATE staff SET password_hash = ? WHERE username = ?';
const r = await db.execute({ sql, args: [await hashPassword(pw), id] });
console.log(r.rowsAffected ? `เปลี่ยนรหัสผ่านของ ${kind} "${id}" แล้ว` : `ไม่พบ ${kind} "${id}"`);
process.exit(r.rowsAffected ? 0 : 1);

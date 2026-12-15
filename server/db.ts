import 'dotenv/config';
import type { Client } from '@libsql/client';

// ค่าเริ่มต้นเป็นไฟล์ในเครื่อง เพื่อพัฒนา/ทดสอบได้โดยไม่ต้องมีบัญชี Turso
// ขึ้น production ให้ตั้ง TURSO_DATABASE_URL (libsql://...) และ TURSO_AUTH_TOKEN
const url = process.env.TURSO_DATABASE_URL || 'file:local.db';
const authToken = process.env.TURSO_AUTH_TOKEN || undefined;
export const isRemote = !url.startsWith('file:');

if (isRemote && !authToken) {
  throw new Error('พบ TURSO_DATABASE_URL แต่ยังไม่ได้ตั้ง TURSO_AUTH_TOKEN');
}

// Turso ใช้รุ่น /web (HTTP ล้วน) เพื่อไม่ต้องพึ่งไฟล์ native — เหมาะกับ Vercel serverless
// ไฟล์ในเครื่อง (file:) ต้องใช้รุ่นหลัก
const { createClient } = isRemote ? await import('@libsql/client/web') : await import('@libsql/client');
export const db: Client = createClient({ url, authToken });

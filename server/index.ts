import 'dotenv/config';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import app from './app.js';
import { db } from './db.js';
import { SCHEMA_SQL } from './schema.js';

const PORT = Number(process.env.PORT || 8787);

// ---------- เซิร์ฟเวอร์ Node (ใช้ตอนพัฒนา หรือโฮสต์บน VPS/Render) — บน Vercel ไม่ได้ใช้ไฟล์นี้ ----------
if (existsSync('./dist/index.html')) {
  app.use('/assets/*', serveStatic({ root: './dist' }));
  app.use('*', serveStatic({ root: './dist' }));
  app.get('*', async (c) => c.html(await readFile('./dist/index.html', 'utf8'))); // SPA fallback
}

// สร้างตารางให้อัตโนมัติถ้ายังไม่มี (ไม่ลบ/แก้ข้อมูลเดิม)
await db.executeMultiple(SCHEMA_SQL);

serve({ fetch: app.fetch, port: PORT }, (i) => console.log(`API พร้อมใช้งานที่ http://localhost:${i.port}`));

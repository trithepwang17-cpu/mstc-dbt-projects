# เว็บไซต์ฐานข้อมูลโครงงาน สาขาเทคโนโลยีธุรกิจดิจิทัล วิทยาลัยเทคนิคแม่สอด

React + Vite (หน้าเว็บ) · Hono (API) · **Turso / libSQL (ฐานข้อมูล)**

```
เบราว์เซอร์ ──/api──▶ เซิร์ฟเวอร์ Node (server/) ──▶ Turso
```
หน้าเว็บ **ห้ามต่อ Turso ตรง** เพราะ token จะหลุดไปอยู่ในไฟล์ JS ที่ทุกคนดาวน์โหลดได้ ทุกอย่างจึงผ่านเซิร์ฟเวอร์

## 1) สร้างฐานข้อมูลบน Turso
```bash
curl -sSfL https://get.tur.so/install.sh | bash   # ติดตั้ง Turso CLI
turso auth login
turso db create mstc-dbt
turso db show mstc-dbt --url          # → TURSO_DATABASE_URL
turso db tokens create mstc-dbt       # → TURSO_AUTH_TOKEN
```

## 2) ตั้งค่า
```bash
npm install
cp .env.example .env     # แล้วใส่ URL, token และ SESSION_SECRET
npm run db:setup         # สร้างตาราง + นำเข้าข้อมูลตั้งต้น
                         # แสดงรหัสผ่านเจ้าหน้าที่ที่สุ่มให้ "ครั้งเดียว" — จดไว้
```
ถ้าไม่ใส่ `TURSO_DATABASE_URL` ระบบจะใช้ไฟล์ `local.db` ในเครื่อง (ไว้ลองพัฒนา)

## 3) นำขึ้น Vercel
1. นำโค้ดขึ้น GitHub แล้ว Import โปรเจกต์ใน Vercel (ระบบตรวจเจอ Vite เอง ตาม `vercel.json`)
2. ที่ **Settings → Environment Variables** ใส่ 3 ค่า:
   `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `SESSION_SECRET`
3. Deploy — หน้าเว็บคือ `dist/` ส่วน `/api/*` รันเป็น Vercel Function (`api/[...route].ts`)

ตารางและข้อมูลตั้งต้นสร้างด้วย `npm run db:setup` จากเครื่องคุณ (ข้อ 2) **หนึ่งครั้ง** ไม่ต้องรันบน Vercel

> ข้อจำกัดบน Vercel: ขนาดข้อมูลต่อคำขอไม่เกิน 4 MB (รูปปกที่อัปโหลดต้องเล็กกว่านี้)
> และตัวจำกัดการล็อกอินผิดทำงานแยกกันในแต่ละอินสแตนซ์ จึงเป็นเพียงด่านเบื้องต้น

## รันในเครื่อง
**พัฒนา** (2 เทอร์มินัล):
```bash
npm run dev:api   # API  → :8787
npm run dev       # เว็บ → :5173 (proxy /api ไป :8787)
```
**โฮสต์เองบน VPS/Render** (เซิร์ฟเวอร์เดียวเสิร์ฟทั้งเว็บและ API): `npm run build && npm start`

## คำสั่งอื่น
- `npm run db:setup -- --demo-students` เพิ่มบัญชีนักศึกษาตัวอย่าง (เฉพาะตอนพัฒนา)
- `npm run db:setup -- --force` ล้างแล้วนำเข้าใหม่ (กับ Turso ต้องตั้ง `CONFIRM_WIPE=yes`)
- `npm run typecheck` ตรวจชนิดข้อมูลของฝั่งเซิร์ฟเวอร์

## สิทธิ์ของเจ้าหน้าที่ (แก้ได้ที่ต้นไฟล์ `server/index.ts`)
| การกระทำ | Admin | Reviewer | Staff |
|---|:-:|:-:|:-:|
| เพิ่ม/แก้ไขโครงงาน (ฉบับร่าง/รออนุมัติ), จัดการผู้จัดทำ | ✓ | ✓ | ✓ |
| อนุมัติเผยแพร่ / ส่งกลับแก้ไข | ✓ | ✓ | ✗ |
| ลบโครงงาน, จัดการหมวดหมู่/แผนก/ประเภทผลงาน | ✓ | ✗ | ✗ |

## รีเซ็ตรหัสผ่าน
```bash
npm run user:reset -- student 6720204001 รหัสใหม่
npm run user:reset -- staff admin รหัสใหม่
```

## ย้ายข้อมูลเก่า (จาก localStorage ของเวอร์ชันเดิม)
1. เปิดเว็บเวอร์ชันเก่าในเครื่อง/เบราว์เซอร์ที่มีข้อมูล → กด F12 → แท็บ Console แล้ววางโค้ดนี้:
```js
const g=k=>JSON.parse(localStorage.getItem('mstc_dbt_v1_'+k)||'null');
const a=document.createElement('a');
a.href=URL.createObjectURL(new Blob([JSON.stringify({projects:g('projects'),authors:g('authors'),categories:g('categories'),departments:g('departments'),projectTypes:g('project_types'),students:g('students')})]));
a.download='mstc-export.json';a.click();
```
2. วางไฟล์ `mstc-export.json` ไว้ในโฟลเดอร์โปรเจกต์ แล้วรัน `npm run db:import -- mstc-export.json`

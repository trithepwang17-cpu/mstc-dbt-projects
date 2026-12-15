import { randomBytes, scrypt as scryptCb, timingSafeEqual, createHmac } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, saltHex, hashHex] = stored.split('$');
  if (scheme !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

// ---------- Session token (HMAC-signed, เก็บใน httpOnly cookie) ----------
const isProd = process.env.NODE_ENV === 'production';
let secret = process.env.SESSION_SECRET;
if (!secret) {
  if (isProd) throw new Error('ต้องตั้งค่า SESSION_SECRET ใน production');
  secret = randomBytes(32).toString('hex');
  console.warn('[auth] ไม่พบ SESSION_SECRET — สุ่มค่าชั่วคราว (session จะหายเมื่อรีสตาร์ทเซิร์ฟเวอร์)');
}

export type SessionKind = 'student' | 'staff';
interface TokenPayload { sub: string; k: SessionKind; exp: number }

const b64 = (s: string) => Buffer.from(s).toString('base64url');
const sign = (data: string) => createHmac('sha256', secret!).update(data).digest('base64url');

export function createToken(sub: string, kind: SessionKind, ttlSeconds: number): string {
  const body = b64(JSON.stringify({ sub, k: kind, exp: Math.floor(Date.now() / 1000) + ttlSeconds } satisfies TokenPayload));
  return `${body}.${sign(body)}`;
}

export function readToken(token: string | undefined, kind: SessionKind): string | null {
  if (!token) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const good = Buffer.from(sign(body));
  const given = Buffer.from(sig);
  if (good.length !== given.length || !timingSafeEqual(good, given)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString()) as TokenPayload;
    if (p.k !== kind || p.exp < Date.now() / 1000) return null;
    return p.sub;
  } catch {
    return null;
  }
}

// ---------- จำกัดจำนวนครั้งที่ล็อกอินผิด (ในหน่วยความจำ) ----------
const fails = new Map<string, { n: number; reset: number }>();
const MAX_FAILS = 6;
const WINDOW_MS = 15 * 60 * 1000;

export function isLocked(key: string): boolean {
  const e = fails.get(key);
  if (!e) return false;
  if (e.reset < Date.now()) { fails.delete(key); return false; }
  return e.n >= MAX_FAILS;
}
export function recordFail(key: string): void {
  const e = fails.get(key);
  if (!e || e.reset < Date.now()) fails.set(key, { n: 1, reset: Date.now() + WINDOW_MS });
  else e.n += 1;
}
export function clearFails(key: string): void { fails.delete(key); }

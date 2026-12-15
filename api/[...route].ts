// จุดเข้าของ Vercel Function: ส่งทุกคำขอ /api/* ไปให้แอป Hono (app.fetch รับ Request คืน Response)
import app from '../server/app.js';

export const config = { runtime: 'nodejs' };

const handler = (request: Request) => app.fetch(request);
export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;

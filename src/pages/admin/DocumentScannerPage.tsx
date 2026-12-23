import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, SwitchCamera, Images, RotateCw, Trash2, ArrowUp, ArrowDown, Download, Save, FileText, ScanLine, X } from 'lucide-react';
import { api } from '../../api';
import type { ScannedDocument } from '../../types';

type Point = { x: number; y: number };
type Corners = [Point, Point, Point, Point];
type Page = { id: string; url: string; rotation: number; crop: number; corners?: Corners };

const cross = (a: Point, b: Point, c: Point) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const polygonArea = (points: Point[]) => Math.abs(points.reduce((sum, point, i) => {
  const next = points[(i + 1) % points.length];
  return sum + point.x * next.y - next.x * point.y;
}, 0)) / 2;
const validCorners = (points: Corners) => polygonArea(points) > 0.01 && points.every((point, i) =>
  Number.isFinite(point.x) && Number.isFinite(point.y) && point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1
  && cross(point, points[(i + 1) % 4], points[(i + 2) % 4]) > 0.0001);

function convexHull(points: Point[]): Point[] {
  points.sort((a, b) => a.x - b.x || a.y - b.y);
  const lower: Point[] = [], upper: Point[] = [];
  for (const point of points) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], point) <= 0) lower.pop();
    lower.push(point);
  }
  for (let i = points.length - 1; i >= 0; i--) {
    const point = points[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], point) <= 0) upper.pop();
    upper.push(point);
  }
  lower.pop(); upper.pop();
  return [...lower, ...upper];
}

export function detectDocumentCorners(source: CanvasImageSource, sourceWidth: number, sourceHeight: number, maxSize = 640): Corners | null {
  const scale = Math.min(1, maxSize / Math.max(sourceWidth, sourceHeight));
  const width = Math.max(3, Math.round(sourceWidth * scale)), height = Math.max(3, Math.round(sourceHeight * scale));
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, width, height); ctx.drawImage(source, 0, 0, width, height);
  const rgba = ctx.getImageData(0, 0, width, height).data;
  const gray = new Uint8Array(width * height), blurred = new Uint8Array(width * height);
  for (let i = 0; i < gray.length; i++) gray[i] = (rgba[i * 4] * 77 + rgba[i * 4 + 1] * 150 + rgba[i * 4 + 2] * 29) / 256;
  for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    const i = y * width + x;
    blurred[i] = (gray[i - width - 1] + gray[i - width] * 2 + gray[i - width + 1]
      + gray[i - 1] * 2 + gray[i] * 4 + gray[i + 1] * 2
      + gray[i + width - 1] + gray[i + width] * 2 + gray[i + width + 1]) / 16;
  }
  const gradients = new Uint16Array(gray.length);
  let total = 0;
  for (let y = 2; y < height - 2; y++) for (let x = 2; x < width - 2; x++) {
    const i = y * width + x;
    const gx = -blurred[i - width - 1] + blurred[i - width + 1] - 2 * blurred[i - 1] + 2 * blurred[i + 1] - blurred[i + width - 1] + blurred[i + width + 1];
    const gy = -blurred[i - width - 1] - 2 * blurred[i - width] - blurred[i - width + 1] + blurred[i + width - 1] + 2 * blurred[i + width] + blurred[i + width + 1];
    gradients[i] = Math.abs(gx) + Math.abs(gy); total += gradients[i];
  }
  const threshold = Math.max(45, total / gray.length * 2.5);
  const edges = new Uint8Array(gray.length);
  for (let y = 2; y < height - 2; y++) for (let x = 2; x < width - 2; x++) {
    const i = y * width + x;
    if (gradients[i] < threshold) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) edges[i + dy * width + dx] = 1;
  }
  const queue = new Int32Array(gray.length);
  let best: Corners | null = null, bestScore = 0;
  for (let start = 0; start < edges.length; start++) {
    if (!edges[start]) continue;
    let head = 0, tail = 1;
    queue[0] = start; edges[start] = 0;
    let minX = width, minY = height, maxX = 0, maxY = 0;
    while (head < tail) {
      const i = queue[head++], x = i % width, y = Math.floor(i / width);
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      for (const next of [x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1, y > 0 ? i - width : -1, y < height - 1 ? i + width : -1]) {
        if (next >= 0 && edges[next]) { edges[next] = 0; queue[tail++] = next; }
      }
    }
    if (tail < 100 || maxX - minX < width * 0.15 || maxY - minY < height * 0.15) continue;
    const points: Point[] = [];
    for (let i = 0; i < tail; i++) points.push({ x: (queue[i] % width) / (width - 1), y: Math.floor(queue[i] / width) / (height - 1) });
    const hull = convexHull(points), hullArea = polygonArea(hull);
    if (hullArea < 0.1 || hullArea > 0.95) continue;
    const quad = [...hull];
    while (quad.length > 4) {
      let remove = 0, smallest = Infinity;
      for (let i = 0; i < quad.length; i++) {
        const area = Math.abs(cross(quad[(i + quad.length - 1) % quad.length], quad[i], quad[(i + 1) % quad.length]));
        if (area < smallest) { smallest = area; remove = i; }
      }
      quad.splice(remove, 1);
    }
    if (quad.length !== 4 || polygonArea(quad) / hullArea < 0.85) continue;
    let first = 0;
    for (let i = 1; i < 4; i++) if (quad[i].x + quad[i].y < quad[first].x + quad[first].y) first = i;
    const corners = Array.from({ length: 4 }, (_, i) => quad[(first + i) % 4]) as Corners;
    if (!validCorners(corners)) continue;
    const nearBorder = corners.filter(point => point.x < 0.02 || point.y < 0.02 || point.x > 0.98 || point.y > 0.98).length;
    const score = polygonArea(corners) * (1 - nearBorder * 0.15);
    if (score > bestScore) { best = corners; bestScore = score; }
  }
  return best;
}

export function rectifyDocument(img: HTMLImageElement, corners: Corners, maxSize: number): HTMLCanvasElement {
  if (!validCorners(corners)) throw new Error('กรอบเอกสารไม่ถูกต้อง กรุณาปรับจุดทั้งสี่ใหม่');
  const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
  const source = document.createElement('canvas');
  source.width = Math.max(2, Math.round(img.naturalWidth * scale)); source.height = Math.max(2, Math.round(img.naturalHeight * scale));
  const sourceCtx = source.getContext('2d', { willReadFrequently: true })!;
  sourceCtx.fillStyle = '#fff'; sourceCtx.fillRect(0, 0, source.width, source.height); sourceCtx.drawImage(img, 0, 0, source.width, source.height);
  const pixels = sourceCtx.getImageData(0, 0, source.width, source.height).data;
  const [p0, p1, p2, p3] = corners.map(point => ({ x: point.x * (source.width - 1), y: point.y * (source.height - 1) }));
  const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
  const w = Math.max(distance(p0, p1), distance(p3, p2)), h = Math.max(distance(p0, p3), distance(p1, p2));
  const outputScale = Math.min(1, maxSize / Math.max(w, h));
  const canvas = document.createElement('canvas'); canvas.width = Math.max(2, Math.round(w * outputScale)); canvas.height = Math.max(2, Math.round(h * outputScale));
  const dx1 = p1.x - p2.x, dx2 = p3.x - p2.x, dx3 = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y, dy2 = p3.y - p2.y, dy3 = p0.y - p1.y + p2.y - p3.y;
  const denominator = dx1 * dy2 - dx2 * dy1;
  const g = Math.abs(dx3) + Math.abs(dy3) < 0.000001 ? 0 : (dx3 * dy2 - dx2 * dy3) / denominator;
  const k = Math.abs(dx3) + Math.abs(dy3) < 0.000001 ? 0 : (dx1 * dy3 - dx3 * dy1) / denominator;
  const a = p1.x - p0.x + g * p1.x, b = p3.x - p0.x + k * p3.x;
  const d = p1.y - p0.y + g * p1.y, e = p3.y - p0.y + k * p3.y;
  const ctx = canvas.getContext('2d')!, result = ctx.createImageData(canvas.width, canvas.height);
  for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
    const u = x / (canvas.width - 1), v = y / (canvas.height - 1), divisor = g * u + k * v + 1;
    const sx = Math.max(0, Math.min(source.width - 1, (a * u + b * v + p0.x) / divisor));
    const sy = Math.max(0, Math.min(source.height - 1, (d * u + e * v + p0.y) / divisor));
    const x0 = Math.floor(sx), y0 = Math.floor(sy), x1 = Math.min(source.width - 1, x0 + 1), y1 = Math.min(source.height - 1, y0 + 1);
    const fx = sx - x0, fy = sy - y0, index = (y * canvas.width + x) * 4;
    const i00 = (y0 * source.width + x0) * 4, i10 = (y0 * source.width + x1) * 4, i01 = (y1 * source.width + x0) * 4, i11 = (y1 * source.width + x1) * 4;
    for (let channel = 0; channel < 3; channel++) result.data[index + channel] = pixels[i00 + channel] * (1 - fx) * (1 - fy) + pixels[i10 + channel] * fx * (1 - fy) + pixels[i01 + channel] * (1 - fx) * fy + pixels[i11 + channel] * fx * fy;
    result.data[index + 3] = 255;
  }
  ctx.putImageData(result, 0, 0);
  return canvas;
}

async function renderPage(page: Page, maxSize = 1800): Promise<HTMLCanvasElement> {
  const img = new Image(); img.src = page.url; await img.decode();
  const source = page.corners ? rectifyDocument(img, page.corners, maxSize) : img;
  const sourceWidth = 'naturalWidth' in source ? source.naturalWidth : source.width;
  const sourceHeight = 'naturalHeight' in source ? source.naturalHeight : source.height;
  const margin = page.crop / 200;
  const w = sourceWidth * (1 - margin * 2), h = sourceHeight * (1 - margin * 2);
  const scale = Math.min(1, maxSize / Math.max(w, h));
  const canvas = document.createElement('canvas');
  const sideways = page.rotation % 180 !== 0;
  canvas.width = Math.round((sideways ? h : w) * scale); canvas.height = Math.round((sideways ? w : h) * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(canvas.width / 2, canvas.height / 2); ctx.rotate(page.rotation * Math.PI / 180);
  ctx.drawImage(source, sourceWidth * margin, sourceHeight * margin, w, h, -w * scale / 2, -h * scale / 2, w * scale, h * scale);
  return canvas;
}

async function makePdf(pages: Page[]): Promise<Blob> {
  const encoder = new TextEncoder();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  const offsets: number[] = [0];
  let length = 0;
  const add = (data: Uint8Array<ArrayBuffer>) => { chunks.push(data); length += data.length; };
  const write = (s: string) => add(encoder.encode(s));
  const obj = (id: number, body: string) => { offsets[id] = length; write(id + ' 0 obj\n' + body + '\nendobj\n'); };
  write('%PDF-1.4\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Count ' + pages.length + ' /Kids [' + pages.map((_, i) => (3 + i * 3) + ' 0 R').join(' ') + '] >>');
  for (let i = 0; i < pages.length; i++) {
    const canvas = await renderPage(pages[i]);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('ภาพไม่พร้อม')), 'image/jpeg', 0.9));
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const id = 3 + i * 3;
    const width = canvas.width * 0.75, height = canvas.height * 0.75;
    obj(id, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + width + ' ' + height + '] /Resources << /XObject << /Im ' + (id+1) + ' 0 R >> >> /Contents ' + (id+2) + ' 0 R >>');
    offsets[id+1] = length;
    write((id+1) + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + canvas.width + ' /Height ' + canvas.height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + bytes.length + ' >>\nstream\n');
    add(bytes); write('\nendstream\nendobj\n');
    const content = 'q ' + width + ' 0 0 ' + height + ' 0 0 cm /Im Do Q';
    obj(id+2, '<< /Length ' + encoder.encode(content).length + ' >>\nstream\n' + content + '\nendstream');
  }
  const xref = length;
  write('xref\n0 ' + offsets.length + '\n0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i++) write(String(offsets[i]).padStart(10, '0') + ' 00000 n \n');
  write('trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF');
  return new Blob(chunks, { type: 'application/pdf' });
}

function CameraCapture({ onCapture, onClose }: { onCapture: (blob: Blob) => void; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null), videoRef = useRef<HTMLVideoElement>(null), alive = useRef(false);
  const [ready, setReady] = useState(false), [capturing, setCapturing] = useState(false);
  const [cameraError, setCameraError] = useState(''), [attempt, setAttempt] = useState(0);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [dimensions, setDimensions] = useState({ width: 16, height: 9 });
  const [corners, setCorners] = useState<Corners | null>(null);
  useEffect(() => { dialogRef.current!.showModal(); }, []);
  useEffect(() => {
    let active = true, stream: MediaStream | undefined;
    alive.current = true; setReady(false); setCameraError('');
    const open = async () => {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        setCameraError('เปิดกล้องได้บน HTTPS หรือ localhost เท่านั้น หากเบราว์เซอร์ไม่รองรับ ให้ปิดหน้าต่างนี้แล้วเลือกรูปแทน');
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: facingMode === 'user' ? { exact: 'user' } : { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
        if (!active) { stream.getTracks().forEach(track => track.stop()); return; }
        const video = videoRef.current!; video.srcObject = stream;
        stream.getVideoTracks().forEach(track => { track.onended = () => {
          if (active) { setReady(false); setCameraError('กล้องหยุดทำงาน กรุณาต่อกล้องแล้วลองเปิดใหม่'); }
        }; });
        await video.play();
      } catch (err) {
        stream?.getTracks().forEach(track => track.stop());
        if (!active) return;
        const name = err instanceof DOMException || err instanceof Error ? err.name : '';
        setReady(false);
        setCameraError(name === 'NotAllowedError' ? 'ยังไม่ได้รับอนุญาตใช้กล้อง กรุณาอนุญาตกล้องให้เว็บไซต์นี้ในเบราว์เซอร์ แล้วลองใหม่'
          : name === 'NotFoundError' ? 'ไม่พบกล้อง กรุณาต่อกล้อง หรือปิดหน้าต่างนี้แล้วเลือกรูปแทน'
          : name === 'NotReadableError' ? 'กล้องอาจถูกโปรแกรมอื่นใช้อยู่ กรุณาปิดโปรแกรมนั้นแล้วลองใหม่'
          : 'เปิดกล้องไม่สำเร็จ กรุณาตรวจกล้องและสิทธิ์ของเบราว์เซอร์ แล้วลองใหม่');
      }
    };
    // Avoid duplicate permission requests during StrictMode effect replay.
    queueMicrotask(() => { if (active) void open(); });
    return () => { active = false; alive.current = false; stream?.getTracks().forEach(track => { track.onended = null; track.stop(); }); };
  }, [attempt, facingMode]);
  useEffect(() => {
    if (!ready) return;
    const detect = () => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) return;
      try { setCorners(detectDocumentCorners(video, video.videoWidth, video.videoHeight, 384)); }
      catch { setCorners(null); }
    };
    detect();
    const interval = window.setInterval(detect, 700);
    return () => window.clearInterval(interval);
  }, [ready, dimensions.width, dimensions.height]);
  const capture = async () => {
    const video = videoRef.current;
    if (!video || !ready || !video.videoWidth || capturing) return;
    setCapturing(true);
    try {
      const scale = Math.min(1, 2400 / Math.max(video.videoWidth, video.videoHeight));
      const canvas = document.createElement('canvas'); canvas.width = Math.round(video.videoWidth * scale); canvas.height = Math.round(video.videoHeight * scale);
      canvas.getContext('2d')!.drawImage(video, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('ถ่ายภาพไม่สำเร็จ')), 'image/jpeg', 0.95));
      if (alive.current) onCapture(blob);
    } catch { if (alive.current) setCameraError('ถ่ายภาพไม่สำเร็จ กรุณาลองใหม่'); }
    finally { if (alive.current) setCapturing(false); }
  };
  return <dialog ref={dialogRef} aria-labelledby="scanner-camera-title" onCancel={event => { event.preventDefault(); onClose(); }} className="fixed inset-0 m-auto max-h-[90dvh] w-[min(94vw,48rem)] overflow-y-auto rounded-2xl bg-white p-5 text-slate-900 shadow-2xl backdrop:bg-slate-950/70 dark:bg-slate-900 dark:text-slate-100">
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 id="scanner-camera-title" className="text-xl font-bold">กล้องสแกนเอกสาร</h2>
      <button type="button" aria-label="ปิดกล้อง" className="rounded-lg p-2 focus-visible:outline-2 focus-visible:outline-blue-600" onClick={onClose}><X size={22}/></button>
    </div>
    <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">วางเอกสารบนพื้นหลังสีตัดกันให้เห็นครบทั้งสี่มุม หลังถ่ายสามารถปรับกรอบก่อนใช้ภาพได้</p>
    <div className="relative overflow-hidden rounded-xl bg-slate-950" style={{ aspectRatio: dimensions.width / dimensions.height }}>
      <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-contain" aria-label="ภาพสดจากกล้อง" onCanPlay={() => {
        const video = videoRef.current!;
        if (video.videoWidth && video.videoHeight) { setDimensions({ width: video.videoWidth, height: video.videoHeight }); setReady(true); }
      }}/>
      {ready && corners && <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><polygon points={corners.map(point => `${point.x * 1000},${point.y * 1000}`).join(' ')} fill="none" stroke="#34d399" strokeWidth="3" vectorEffect="non-scaling-stroke"/></svg>}
        <button type="button" disabled={capturing} aria-label="สลับกล้องหน้าหลัง" title="สลับกล้องหน้าหลัง"
          className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/65 text-white shadow-md hover:bg-black/85 focus-visible:outline-2 focus-visible:outline-white"
          onClick={() => {
            setReady(false);
            setCorners(null);
            setFacingMode(mode => mode === 'environment' ? 'user' : 'environment');
          }}>
          <SwitchCamera size={22} aria-hidden="true" />
        </button>
    </div>
    {cameraError ? <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{cameraError}</p>
      : <p role="status" className="mt-3 text-sm text-slate-600 dark:text-slate-300">{!ready ? 'กำลังเปิดกล้อง กรุณากดอนุญาตเมื่อเบราว์เซอร์ถาม' : corners ? 'พบขอบเอกสารโดยประมาณ ตรวจให้ครบทั้งสี่มุมแล้วกดถ่ายภาพ' : 'ยังไม่พบขอบชัดเจน ถ่ายภาพแล้วปรับกรอบเองได้'}</p>}
    <div className="mt-4 flex flex-wrap gap-3">
      <button type="button" disabled={!ready || capturing || !!cameraError} onClick={() => void capture()} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50"><Camera size={18}/>{capturing ? 'กำลังถ่ายภาพ' : 'ถ่ายภาพแล้วปรับขอบ'}</button>
      {cameraError && <button type="button" disabled={capturing} className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold dark:border-slate-600" onClick={() => setAttempt(value => value + 1)}>ลองเปิดกล้องอีกครั้ง</button>}
      <button type="button" className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold dark:border-slate-600" onClick={onClose}>ปิดกล้อง</button>
    </div>
  </dialog>;
}

function CornerEditor({ page, onApply, onClose }: { page: Page; onApply: (corners?: Corners) => void; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null), stageRef = useRef<HTMLDivElement>(null), dragging = useRef<number | null>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [corners, setCorners] = useState<Corners>([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }]);
  const [hint, setHint] = useState('กำลังตรวจขอบเอกสาร…'), [error, setError] = useState('');
  const labels = ['มุมซ้ายบน', 'มุมขวาบน', 'มุมขวาล่าง', 'มุมซ้ายล่าง'];
  useEffect(() => { dialogRef.current!.showModal(); }, []);
  useEffect(() => {
    let active = true;
    const img = new Image(); img.src = page.url;
    void img.decode().then(() => {
      if (!active) return;
      setImage(img);
      const detected = page.corners ?? detectDocumentCorners(img, img.naturalWidth, img.naturalHeight);
      if (detected) { setCorners(detected); setHint('พบขอบโดยประมาณ ลากจุดทั้งสี่ให้ตรงกับเอกสารก่อนใช้กรอบ'); }
      else setHint('ไม่พบขอบชัดเจน ใช้ภาพเต็มได้ หรือลากจุดทั้งสี่เพื่อกำหนดกรอบเอง');
    }).catch(() => { if (active) setError('อ่านภาพไม่สำเร็จ กรุณาปิดหน้าต่างนี้แล้วเลือกรูปใหม่'); });
    return () => { active = false; };
  }, [page.id, page.url]);
  const moveCorner = (index: number, point: Point) => setCorners(current => {
    const next = current.map((value, i) => i === index ? { x: Math.max(0, Math.min(1, point.x)), y: Math.max(0, Math.min(1, point.y)) } : value) as Corners;
    return validCorners(next) ? next : current;
  });
  const detectAgain = () => {
    if (!image) return;
    const detected = detectDocumentCorners(image, image.naturalWidth, image.naturalHeight);
    if (detected) { setCorners(detected); setHint('ตรวจขอบใหม่แล้ว กรุณาตรวจจุดทั้งสี่ก่อนใช้กรอบ'); }
    else setHint('ไม่พบขอบชัดเจน กรอบเดิมยังอยู่ ลากจุดเพื่อปรับเองได้');
  };
  const polygon = corners.map(point => `${point.x * 1000},${point.y * 1000}`).join(' ');
  return <dialog ref={dialogRef} aria-labelledby="scanner-corners-title" onCancel={event => { event.preventDefault(); onClose(); }} className="fixed inset-0 m-auto max-h-[90dvh] w-[min(94vw,48rem)] overflow-y-auto rounded-2xl bg-white p-5 text-slate-900 shadow-2xl backdrop:bg-slate-950/70 dark:bg-slate-900 dark:text-slate-100">
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 id="scanner-corners-title" className="text-xl font-bold">ตรวจและปรับขอบเอกสาร</h2>
      <button type="button" aria-label="ปิดการปรับขอบ" className="rounded-lg p-2 focus-visible:outline-2 focus-visible:outline-blue-600" onClick={onClose}><X size={22}/></button>
    </div>
    {error ? <p role="alert" className="text-red-600 dark:text-red-400">{error}</p> : <p role="status" className="mb-4 text-sm text-slate-600 dark:text-slate-300">{hint}</p>}
    {image && <div ref={stageRef} className="relative mx-auto my-5 w-full select-none" style={{ maxWidth: Math.min(640, 420 * image.naturalWidth / image.naturalHeight) }} onPointerMove={event => {
      if (dragging.current === null) return;
      const bounds = stageRef.current!.getBoundingClientRect();
      moveCorner(dragging.current, { x: (event.clientX - bounds.left) / bounds.width, y: (event.clientY - bounds.top) / bounds.height });
    }} onPointerUp={() => { dragging.current = null; }} onPointerCancel={() => { dragging.current = null; }}>
      <img src={page.url} alt="ภาพต้นฉบับสำหรับปรับขอบ" draggable={false} className="pointer-events-none block h-auto w-full rounded-lg"/>
      <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
        <path d={`M0,0 H1000 V1000 H0 Z M${corners.map(point => `${point.x * 1000},${point.y * 1000}`).join(' L')} Z`} fill="rgba(15,23,42,0.5)" fillRule="evenodd"/>
        <polygon points={polygon} fill="none" stroke="#2563eb" strokeWidth="3" vectorEffect="non-scaling-stroke"/>
      </svg>
      {corners.map((point, index) => <button key={index} type="button" aria-label={labels[index]} aria-describedby="scanner-corner-help" className="absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 touch-none cursor-grab rounded-full border-2 border-white bg-blue-600 shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 active:cursor-grabbing" style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }} onPointerDown={event => { dragging.current = index; event.currentTarget.setPointerCapture(event.pointerId); }} onLostPointerCapture={() => { dragging.current = null; }} onKeyDown={event => {
        const moves: Record<string, Point> = { ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 } };
        const delta = moves[event.key]; if (!delta) return;
        event.preventDefault(); const step = event.shiftKey ? 0.05 : 0.01;
        moveCorner(index, { x: point.x + delta.x * step, y: point.y + delta.y * step });
      }}/>) }
    </div>}
    <p id="scanner-corner-help" className="mt-3 text-sm text-slate-600 dark:text-slate-300">ลากจุดสีน้ำเงินให้ตรงขอบ หรือเลือกจุดแล้วใช้ปุ่มลูกศร กรอบต้องไม่ไขว้กัน ระบบจะตัดพื้นหลังและปรับภาพเอียงให้ตรง</p>
    <div className="mt-4 flex flex-wrap gap-3">
      <button type="button" disabled={!image || !!error} onClick={() => onApply(corners)} className="rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50">ใช้กรอบนี้</button>
      <button type="button" disabled={!image || !!error} onClick={detectAgain} className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold dark:border-slate-600">ตรวจขอบใหม่</button>
      <button type="button" disabled={!image || !!error} onClick={() => onApply()} className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold dark:border-slate-600">ใช้ภาพเต็ม</button>
      <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold dark:border-slate-600">ยกเลิกการปรับขอบ</button>
    </div>
  </dialog>;
}

function Preview({ page }: { page: Page }) {
  const [src, setSrc] = useState(page.url);
  useEffect(() => {
    let active = true;
    renderPage(page, 600).then(c => { if (active) setSrc(c.toDataURL('image/jpeg', 0.7)); }).catch(() => {});
    return () => { active = false; };
  }, [page]);
  return <img src={src} alt="ตัวอย่างหน้ากระดาษ" className="h-44 w-full rounded-lg bg-slate-100 object-contain" />;
}

function downloadPdf(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name.replace(/\.pdf$/i, '') + '.pdf'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const DocumentScannerPage: React.FC = () => {
  const [pages, setPages] = useState<Page[]>([]);
  const [name, setName] = useState('เอกสารสแกน');
  const [busy, setBusy] = useState<'download' | 'save' | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [documents, setDocuments] = useState<ScannedDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false), [editingId, setEditingId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const pageUrls = useRef(new Set<string>()), mounted = useRef(false);
  const editingPage = pages.find(page => page.id === editingId);
  useEffect(() => {
    mounted.current = true;
    const urls = pageUrls.current;
    return () => { mounted.current = false; urls.forEach(url => URL.revokeObjectURL(url)); urls.clear(); };
  }, []);

  const loadDocuments = useCallback(async () => {
    setLoading(true); setListError('');
    try {
      const result = await api.getScannedDocuments();
      setDocuments(result.documents);
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'โหลดรายการเอกสารไม่สำเร็จ');
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void loadDocuments(); }, [loadDocuments]);

  const addFiles = async (files: FileList | null) => {
    if (!files || adding) return;
    const selected = Array.from(files), added: Page[] = [];
    setAdding(true); setError(''); setNotice('');
    try {
      for (const file of selected) {
        if (!mounted.current) return;
        if (!file.type.startsWith('image/')) { setError('กรุณาเลือกรูปภาพที่เบราว์เซอร์รองรับ'); continue; }
        const url = URL.createObjectURL(file); pageUrls.current.add(url);
        try {
          const img = new Image(); img.src = url; await img.decode();
          if (!mounted.current) return;
          added.push({ id: crypto.randomUUID(), url, rotation: 0, crop: 0 });
        } catch { URL.revokeObjectURL(url); pageUrls.current.delete(url); if (mounted.current) setError('อ่านรูปบางไฟล์ไม่ได้'); }
      }
      if (mounted.current) { setPages(p => [...p, ...added]); if (added[0]) setEditingId(added[0].id); }
    } finally { if (mounted.current) setAdding(false); }
  };
  const addCapture = (blob: Blob) => {
    if (!mounted.current) return;
    const page: Page = { id: crypto.randomUUID(), url: URL.createObjectURL(blob), rotation: 0, crop: 0 };
    pageUrls.current.add(page.url); setPages(current => [...current, page]); setCameraOpen(false); setEditingId(page.id); setError(''); setNotice('');
  };
  const update = (id: string, patch: Partial<Page>) => setPages(p => p.map(x => x.id === id ? { ...x, ...patch } : x));
  const move = (index: number, delta: number) => setPages(p => {
    const next = [...p]; const target = index + delta;
    if (target < 0 || target >= next.length) return p;
    [next[index], next[target]] = [next[target], next[index]]; return next;
  });
  const download = async () => {
    setBusy('download'); setError(''); setNotice('');
    try {
      downloadPdf(await makePdf(pages), name.trim() || 'เอกสารสแกน');
    } catch { setError('สร้าง PDF ไม่สำเร็จ กรุณาลองอีกครั้ง'); }
    finally { setBusy(null); }
  };
  const save = async () => {
    setBusy('save'); setError(''); setNotice('');
    try {
      const pdf = await makePdf(pages);
      if (pdf.size > 1024 * 1024) throw new Error('บันทึกได้ไม่เกิน 1 MB ต่อไฟล์ กรุณาลดจำนวนหน้า หรือดาวน์โหลดลงเครื่องแทน');
      const result = await api.saveScannedDocument(name.trim() || 'เอกสารสแกน', pages.length, pdf);
      setDocuments(current => [result.document, ...current]);
      setListError('');
      setNotice('บันทึกเอกสารแล้ว แม้รีเฟรชหรือออกจากหน้านี้ก็สามารถดาวน์โหลดย้อนหลังได้');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'บันทึกเอกสารไม่สำเร็จ กรุณาลองอีกครั้ง');
    } finally { setBusy(null); }
  };
  const downloadSaved = async (document: ScannedDocument) => {
    setDownloadingId(document.id); setError('');
    try {
      downloadPdf(await api.getScannedDocumentFile(document.id), document.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ดาวน์โหลดเอกสารไม่สำเร็จ กรุณาลองอีกครั้ง');
    } finally { setDownloadingId(null); }
  };
  const inputClass = 'rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white cursor-pointer inline-flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50';
  return <section className="mx-auto max-w-5xl space-y-5 p-4 md:p-8">
    <h1 className="text-2xl font-bold">สแกนเอกสาร</h1>
    <p className="text-sm text-slate-600 dark:text-slate-300">ถ่ายภาพหรือเลือกรูป จัดหน้า แล้วดาวน์โหลดเป็น PDF หรือบันทึกไว้ในระบบเพื่อดาวน์โหลดย้อนหลัง</p>
    <p className="text-sm text-slate-600 dark:text-slate-300">บันทึกได้ไม่เกิน 1 MB ต่อไฟล์ รูปที่ยังไม่บันทึกจะหายเมื่อออกจากหน้านี้</p>
    <div className="flex flex-wrap gap-3">
      <button type="button" className={inputClass} disabled={!!busy || adding} onClick={() => { setCameraOpen(true); setError(''); }}><Camera size={18}/> เปิดกล้องสแกน</button>
      <label className={inputClass}><Images size={18}/> เลือกรูป<input hidden type="file" accept="image/*" multiple disabled={!!busy || adding} onChange={e => { void addFiles(e.target.files); e.target.value = ''; }}/></label>
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold dark:border-slate-600"><Camera size={18}/> ถ่ายภาพจากมือถือ<input hidden type="file" accept="image/*" capture="environment" disabled={!!busy || adding} onChange={e => { void addFiles(e.target.files); e.target.value = ''; }}/></label>
    </div>
    {adding && <p role="status" className="text-sm text-slate-600 dark:text-slate-300">กำลังอ่านรูปเพื่อปรับขอบเอกสาร…</p>}
    {error && <p role="alert" className="text-red-600 dark:text-red-400">{error}</p>}
    {notice && <p role="status" className="text-emerald-700 dark:text-emerald-400">{notice}</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {pages.map((page, i) => <article key={page.id} className="space-y-3 rounded-2xl border border-slate-300 p-3 dark:border-slate-700">
        <Preview page={page}/><h2 className="font-bold">หน้า {i+1}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-sm font-bold text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:opacity-50 dark:bg-blue-950 dark:text-blue-300" disabled={!!busy || adding} onClick={() => setEditingId(page.id)}><ScanLine size={18}/> ปรับขอบ</button>
          <span className="text-xs text-slate-600 dark:text-slate-300">{page.corners ? 'ปรับขอบแล้ว' : 'ภาพเต็ม'}</span>
        </div>
        <label className="block text-sm">ครอบขอบ {page.crop}%<input className="w-full" type="range" min="0" max="40" value={page.crop} disabled={!!busy || adding} onChange={e => update(page.id, { crop: Number(e.target.value) })}/></label>
        <div className="flex flex-wrap gap-2">
          <button aria-label="หมุนภาพ" disabled={!!busy || adding} onClick={() => update(page.id, { rotation: (page.rotation + 90) % 360 })}><RotateCw size={20}/></button>
          <button aria-label="เลื่อนหน้าขึ้น" disabled={!!busy || adding || !i} onClick={() => move(i,-1)}><ArrowUp size={20}/></button>
          <button aria-label="เลื่อนหน้าลง" disabled={!!busy || adding || i === pages.length-1} onClick={() => move(i,1)}><ArrowDown size={20}/></button>
          <button aria-label="ลบหน้า" className="text-red-600" disabled={!!busy || adding} onClick={() => { URL.revokeObjectURL(page.url); pageUrls.current.delete(page.url); setPages(p => p.filter(x => x.id !== page.id)); }}><Trash2 size={20}/></button>
        </div>
      </article>)}
    </div>
    {!!pages.length && <div className="flex flex-wrap gap-3">
      <input aria-label="ชื่อ PDF" className="rounded-xl border border-slate-300 bg-transparent px-3 py-2" value={name} maxLength={120} disabled={!!busy || adding} onChange={e => setName(e.target.value)}/>
      <button className={inputClass} disabled={!!busy || adding || loading} onClick={() => void save()}><Save size={18}/>{busy === 'save' ? 'กำลังบันทึก' : 'บันทึกเอกสาร'}</button>
      <button className={inputClass} disabled={!!busy || adding} onClick={() => void download()}><Download size={18}/>{busy === 'download' ? 'กำลังสร้าง PDF' : 'ดาวน์โหลด PDF'}</button>
    </div>}
    <section className="space-y-4 rounded-2xl border border-slate-300 p-4 dark:border-slate-700" aria-labelledby="saved-documents-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="saved-documents-heading" className="text-lg font-bold">เอกสารที่บันทึกไว้</h2>
        <button className="text-sm font-bold text-blue-700 disabled:opacity-50 dark:text-blue-400" disabled={loading || !!busy} onClick={() => void loadDocuments()}>โหลดรายการใหม่</button>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-300">ดาวน์โหลดได้เฉพาะเจ้าหน้าที่ที่เข้าสู่ระบบ</p>
      {loading ? <p role="status" className="text-sm text-slate-500">กำลังโหลดเอกสาร…</p>
        : listError ? <p role="alert" className="text-red-600 dark:text-red-400">{listError}</p>
        : !documents.length ? <p className="text-sm text-slate-500">ยังไม่มีเอกสารที่บันทึกไว้ เลือกรูปแล้วกด “บันทึกเอกสาร” เพื่อเริ่มต้น</p>
        : <ul className="divide-y divide-slate-200 dark:divide-slate-700">
          {documents.map(document => <li key={document.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex min-w-0 items-start gap-3">
              <FileText size={22} className="mt-1 shrink-0 text-blue-700 dark:text-blue-400"/>
              <div className="min-w-0">
                <p className="break-words font-bold">{document.name}.pdf</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">{document.pageCount} หน้า · {(document.size / 1024).toLocaleString('th-TH', { maximumFractionDigits: 1 })} KB · <time dateTime={document.createdAt}>{new Date(document.createdAt).toLocaleString('th-TH')}</time></p>
              </div>
            </div>
            <button className={inputClass} aria-label={'ดาวน์โหลด ' + document.name + '.pdf'} disabled={downloadingId !== null} onClick={() => void downloadSaved(document)}><Download size={18}/>{downloadingId === document.id ? 'กำลังดาวน์โหลด' : 'ดาวน์โหลด'}</button>
          </li>)}
        </ul>}
    </section>
    {cameraOpen && <CameraCapture onCapture={addCapture} onClose={() => setCameraOpen(false)}/>}
    {editingPage && <CornerEditor page={editingPage} onClose={() => setEditingId(null)} onApply={corners => {
      update(editingPage.id, { corners, crop: 0 }); setEditingId(null);
      setNotice(corners ? 'ปรับขอบและภาพเอียงแล้ว ตรวจตัวอย่างก่อนบันทึกเอกสาร' : 'เลือกใช้ภาพเต็มแล้ว สามารถหมุนและจัดหน้าก่อนบันทึกได้');
    }}/>}
  </section>;
};

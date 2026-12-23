export type Point = { x: number; y: number };
export type Corners = [Point, Point, Point, Point];
type PaperPoints = {
  topLeftCorner: Point; topRightCorner: Point; bottomRightCorner: Point; bottomLeftCorner: Point;
};
type Mat = { delete(): void };
type Cv = { Mat: new () => Mat; imread(canvas: HTMLCanvasElement): Mat };
type Scanner = {
  findPaperContour(image: Mat): Mat | null;
  getCornerPoints(contour: Mat): PaperPoints;
  highlightPaper(canvas: HTMLCanvasElement, options: { color: string; thickness: number }): HTMLCanvasElement;
  extractPaper(canvas: HTMLCanvasElement, width: number, height: number, points?: PaperPoints): HTMLCanvasElement | null;
};
type ScannerWindow = Window & { cv?: Cv | Promise<Cv>; jscanify?: new () => Scanner };
let scanner: Scanner | undefined;
let cv: Cv | undefined;
let loading: Promise<void> | undefined;

function script(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src; el.onload = () => resolve(); el.onerror = () => { el.remove(); reject(new Error('โหลดไลบรารีสแกนไม่สำเร็จ')); };
    document.head.appendChild(el);
  });
}

export function loadScanner(): Promise<void> {
  if (scanner) return Promise.resolve();
  if (!loading) loading = (async () => {
    const w = window as ScannerWindow;
    if (!w.cv) await script('/scanner-vendor/opencv.js');
    let runtime = await w.cv;
    const deadline = Date.now() + 60000;
    while (!runtime?.Mat) {
      if (Date.now() > deadline) throw new Error('OpenCV โหลดไม่สำเร็จ');
      await new Promise(resolve => window.setTimeout(resolve, 50));
      runtime = await w.cv;
    }
    cv = runtime;
    w.cv = runtime;
    if (!w.jscanify) await script('/scanner-vendor/jscanify.js');
    if (!w.jscanify) throw new Error('jscanify โหลดไม่สำเร็จ');
    scanner = new w.jscanify();
  })().catch(error => { loading = undefined; throw error; });
  return loading;
}

function scaledCanvas(source: CanvasImageSource, width: number, height: number, max: number) {
  const scale = Math.min(1, max / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(2, Math.round(width * scale));
  canvas.height = Math.max(2, Math.round(height * scale));
  canvas.getContext('2d')!.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export function detectPaper(source: CanvasImageSource, width: number, height: number, highlight = false):
  { corners: Corners; overlay?: HTMLCanvasElement } | null {
  if (!scanner || !cv || !width || !height) return null;
  const canvas = scaledCanvas(source, width, height, 500);
  const image = cv.imread(canvas);
  let contour: Mat | null = null;
  try {
    contour = scanner.findPaperContour(image);
    if (!contour) return null;
    const p = scanner.getCornerPoints(contour);
    const raw = [p.topLeftCorner, p.topRightCorner, p.bottomRightCorner, p.bottomLeftCorner];
    if (raw.some(point => !point)) return null;
    const corners = raw.map(point => ({ x: point.x / canvas.width, y: point.y / canvas.height })) as Corners;
    const area = Math.abs(corners.reduce((sum, p, i) => {
      const q = corners[(i + 1) % 4]; return sum + p.x * q.y - q.x * p.y;
    }, 0)) / 2;
    if (area < 0.12 || area > 0.95 || corners.some(p => !Number.isFinite(p.x + p.y))) return null;
    return { corners, overlay: highlight ? scanner.highlightPaper(canvas, { color: '#34d399', thickness: 3 }) : undefined };
  } finally { contour?.delete(); image.delete(); }
}

export function extractDocument(source: CanvasImageSource, width: number, height: number, corners: Corners): HTMLCanvasElement | null {
  if (!scanner) return null;
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
  canvas.getContext('2d')!.drawImage(source, 0, 0, width, height);
  const [tl, tr, br, bl] = corners.map(p => ({ x: p.x * (width - 1), y: p.y * (height - 1) }));
  const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
  const outWidth = Math.max(2, Math.round(Math.max(distance(tl, tr), distance(bl, br))));
  const outHeight = Math.max(2, Math.round(Math.max(distance(tl, bl), distance(tr, br))));
  return scanner.extractPaper(canvas, outWidth, outHeight, {
    topLeftCorner: tl, topRightCorner: tr, bottomLeftCorner: bl, bottomRightCorner: br
  });
}
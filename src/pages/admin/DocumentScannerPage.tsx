import React, { useEffect, useState } from 'react';
import { Camera, Images, RotateCw, Trash2, ArrowUp, ArrowDown, Download } from 'lucide-react';

type Page = { id: string; url: string; rotation: number; crop: number };

async function renderPage(page: Page): Promise<HTMLCanvasElement> {
  const img = new Image();
  img.src = page.url;
  await img.decode();
  const margin = page.crop / 200;
  const w = img.naturalWidth * (1 - margin * 2);
  const h = img.naturalHeight * (1 - margin * 2);
  const scale = Math.min(1, 1800 / Math.max(w, h));
  const canvas = document.createElement('canvas');
  const sideways = page.rotation % 180 !== 0;
  canvas.width = Math.round((sideways ? h : w) * scale);
  canvas.height = Math.round((sideways ? w : h) * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(page.rotation * Math.PI / 180);
  ctx.drawImage(img, img.naturalWidth * margin, img.naturalHeight * margin, w, h,
    -w * scale / 2, -h * scale / 2, w * scale, h * scale);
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

function Preview({ page }: { page: Page }) {
  const [src, setSrc] = useState(page.url);
  useEffect(() => {
    let active = true;
    renderPage(page).then(c => { if (active) setSrc(c.toDataURL('image/jpeg', 0.7)); }).catch(() => {});
    return () => { active = false; };
  }, [page]);
  return <img src={src} alt="ตัวอย่างหน้ากระดาษ" className="h-44 w-full rounded-lg bg-slate-100 object-contain" />;
}

export const DocumentScannerPage: React.FC = () => {
  const [pages, setPages] = useState<Page[]>([]);
  const [name, setName] = useState('เอกสารสแกน');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const addFiles = async (files: FileList | null) => {
    if (!files) return;
    const added: Page[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue;
      const url = URL.createObjectURL(file);
      try {
        const img = new Image(); img.src = url; await img.decode();
        added.push({ id: crypto.randomUUID(), url, rotation: 0, crop: 0 });
      } catch { URL.revokeObjectURL(url); setError('อ่านรูปบางไฟล์ไม่ได้'); }
    }
    setPages(p => [...p, ...added]);
  };
  const update = (id: string, patch: Partial<Page>) => setPages(p => p.map(x => x.id === id ? { ...x, ...patch } : x));
  const move = (index: number, delta: number) => setPages(p => {
    const next = [...p]; const target = index + delta;
    if (target < 0 || target >= next.length) return p;
    [next[index], next[target]] = [next[target], next[index]]; return next;
  });
  const download = async () => {
    setBusy(true); setError('');
    try {
      const blob = await makePdf(pages);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = (name.trim() || 'เอกสารสแกน') + '.pdf'; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { setError('สร้าง PDF ไม่สำเร็จ กรุณาลองอีกครั้ง'); }
    finally { setBusy(false); }
  };
  const inputClass = 'rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white cursor-pointer inline-flex items-center gap-2';
  return <section className="mx-auto max-w-5xl space-y-5 p-4 md:p-8">
    <h1 className="text-2xl font-bold">สแกนเอกสาร</h1>
    <p className="text-sm text-slate-600 dark:text-slate-300">ถ่ายภาพหรือเลือกรูป จัดหน้า แล้วดาวน์โหลดเป็น PDF รูปจะอยู่ในเครื่องระหว่างใช้งาน</p>
    <div className="flex flex-wrap gap-3">
      <label className={inputClass}><Camera size={18}/> ถ่ายภาพ<input hidden type="file" accept="image/*" capture="environment" onChange={e => { void addFiles(e.target.files); e.target.value = ''; }}/></label>
      <label className={inputClass}><Images size={18}/> เลือกรูป<input hidden type="file" accept="image/*" multiple onChange={e => { void addFiles(e.target.files); e.target.value = ''; }}/></label>
    </div>
    {error && <p role="alert" className="text-red-600">{error}</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {pages.map((page, i) => <article key={page.id} className="space-y-3 rounded-2xl border border-slate-300 p-3 dark:border-slate-700">
        <Preview page={page}/><h2 className="font-bold">หน้า {i+1}</h2>
        <label className="block text-sm">ครอบขอบ {page.crop}%<input className="w-full" type="range" min="0" max="40" value={page.crop} onChange={e => update(page.id, { crop: Number(e.target.value) })}/></label>
        <div className="flex flex-wrap gap-2">
          <button aria-label="หมุนภาพ" onClick={() => update(page.id, { rotation: (page.rotation + 90) % 360 })}><RotateCw size={20}/></button>
          <button aria-label="เลื่อนหน้าขึ้น" disabled={!i} onClick={() => move(i,-1)}><ArrowUp size={20}/></button>
          <button aria-label="เลื่อนหน้าลง" disabled={i === pages.length-1} onClick={() => move(i,1)}><ArrowDown size={20}/></button>
          <button aria-label="ลบหน้า" className="text-red-600" onClick={() => { URL.revokeObjectURL(page.url); setPages(p => p.filter(x => x.id !== page.id)); }}><Trash2 size={20}/></button>
        </div>
      </article>)}
    </div>
    {!!pages.length && <div className="flex flex-wrap gap-3">
      <input aria-label="ชื่อ PDF" className="rounded-xl border border-slate-300 px-3 py-2" value={name} onChange={e => setName(e.target.value)}/>
      <button className={inputClass} disabled={busy} onClick={() => void download()}><Download size={18}/>{busy ? 'กำลังสร้าง PDF' : 'ดาวน์โหลด PDF'}</button>
    </div>}
  </section>;
};

import { ProjectStatus } from '../types';

export function formatThaiDate(isoDate: string): string {
  if (!isoDate) return '-';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getStatusBadge(status: ProjectStatus): { label: string; className: string } {
  switch (status) {
    case 'published':
      return { label: 'เผยแพร่แล้ว', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    case 'pending':
      return { label: 'รออนุมัติ', className: 'bg-amber-50 text-amber-700 border-amber-200' };
    case 'revision':
      return { label: 'ส่งกลับแก้ไข', className: 'bg-rose-50 text-rose-700 border-rose-200' };
    case 'draft':
    default:
      return { label: 'ฉบับร่าง', className: 'bg-slate-100 text-slate-600 border-slate-200' };
  }
}

export function getInitials(name: string): string {
  const cleaned = name.replace(/^(นาย|นางสาว|นาง|อ\.ดร\.|อ\.|อาจารย์)\s*/g, '').trim();
  return cleaned.slice(0, 2) || 'นศ';
}

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit, Eye, PlusCircle, Search, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProjectStatus } from '../../types';
import { formatThaiDate, getStatusBadge } from '../../utils/helpers';

export const ManageProjectsPage: React.FC = () => {
  const { projects, categories, authors, updateProjectStatus, deleteProject } = useApp();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (q) {
        const authStr = authors
          .filter((a) => p.authorIds.includes(a.id))
          .map((a) => a.name)
          .join(' ');
        const text = `${p.projectCode} ${p.title} ${p.advisor} ${authStr}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [projects, authors, query, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[34px] sm:text-4xl font-extrabold text-slate-900 leading-tight">จัดการโครงงานทั้งหมด</h1>
          <p className="text-[15px] text-slate-600 mt-1">
            ค้นหา แก้ไข เปลี่ยนสถานะ หรือลบรายการโครงงานในระบบ ({projects.length} รายการ)
          </p>
        </div>
        <Link
          to="/admin/projects/new"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 px-4 py-2.5 text-[15px] font-bold text-white shadow-xs w-full sm:w-auto sm:self-start"
        >
          <PlusCircle className="h-4 w-4" />
          เพิ่มโครงงานใหม่
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาด้วยรหัสโครงงาน ชื่อเรื่อง ผู้จัดทำ หรืออาจารย์ที่ปรึกษา..."
            className="w-full min-h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 pl-10 pr-4 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 outline-hidden"
          />
        </div>
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar gap-1.5 pb-0.5 md:flex-wrap md:overflow-visible">
          {(
            [
              { key: 'all', label: 'ทั้งหมด' },
              { key: 'published', label: 'เผยแพร่แล้ว' },
              { key: 'pending', label: 'รออนุมัติ' },
              { key: 'revision', label: 'ส่งกลับแก้ไข' },
              { key: 'draft', label: 'ฉบับร่าง' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setStatusFilter(item.key)}
              className={`min-h-10 shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === item.key
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            ไม่พบรายการโครงงานตามเงื่อนไขที่เลือก
          </div>
        ) : (
          filtered.map((proj) => {
            const cat = categories.find((c) => c.id === proj.categoryId);
            const badge = getStatusBadge(proj.status);
            return (
              <div
                key={proj.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-mono font-bold text-blue-700 dark:text-sky-400">{proj.projectCode}</p>
                    <h2 className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white leading-snug">{proj.title}</h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {cat?.name ?? '-'} · {proj.level} · ปี {proj.academicYear}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <select
                    aria-label={`สถานะของ ${proj.projectCode}`}
                    value={proj.status}
                    onChange={(e) => updateProjectStatus(proj.id, e.target.value as ProjectStatus)}
                    className={`min-h-10 rounded-full border px-3 py-1.5 text-xs font-semibold outline-hidden cursor-pointer ${badge.className}`}
                  >
                    <option value="published">เผยแพร่แล้ว</option>
                    <option value="pending">รออนุมัติ</option>
                    <option value="revision">ส่งกลับแก้ไข</option>
                    <option value="draft">ฉบับร่าง</option>
                  </select>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    อัปเดต {formatThaiDate(proj.updatedAt)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Link
                    to={`/projects/${proj.id}`}
                    className="flex-1 min-h-10 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Eye className="h-4 w-4" />
                    ดูหน้าเว็บ
                  </Link>
                  <Link
                    to={`/admin/projects/${proj.id}/edit`}
                    className="flex-1 min-h-10 inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/40 px-3 py-2 text-xs font-semibold text-blue-700 dark:text-sky-300"
                  >
                    <Edit className="h-4 w-4" />
                    แก้ไข
                  </Link>
                  {confirmDeleteId === proj.id ? (
                    <div className="flex w-full items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          deleteProject(proj.id);
                          setConfirmDeleteId(null);
                        }}
                        className="flex-1 min-h-10 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                      >
                        ยืนยันลบ
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="flex-1 min-h-10 rounded-xl bg-slate-200 dark:bg-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        ยกเลิก
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(proj.id)}
                      className="min-h-10 inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 dark:border-rose-800 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      aria-label={`ลบโครงงาน ${proj.projectCode}`}
                    >
                      <Trash2 className="h-4 w-4" />
                      ลบ
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Table (Desktop) */}
      <div className="hidden md:block rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3.5">รหัส / ชื่อโครงงาน</th>
                <th className="px-4 py-3.5">หมวดหมู่ / ชั้นปี</th>
                <th className="px-4 py-3.5">สถานะ</th>
                <th className="px-4 py-3.5">อัปเดต</th>
                <th className="px-4 py-3.5 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    ไม่พบรายการโครงงานตามเงื่อนไขที่เลือก
                  </td>
                </tr>
              ) : (
                filtered.map((proj) => {
                  const cat = categories.find((c) => c.id === proj.categoryId);
                  const badge = getStatusBadge(proj.status);
                  return (
                    <tr key={proj.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5 max-w-md">
                        <p className="text-xs font-mono font-bold text-blue-700">{proj.projectCode}</p>
                        <p className="font-bold text-slate-900 line-clamp-1">{proj.title}</p>
                        <p className="text-xs text-slate-500">{proj.advisor}</p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="text-xs font-semibold text-slate-800">{cat?.name ?? '-'}</p>
                        <p className="text-xs text-slate-500">
                          {proj.level} · ปี {proj.academicYear}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <select
                          value={proj.status}
                          onChange={(e) => updateProjectStatus(proj.id, e.target.value as ProjectStatus)}
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold outline-hidden cursor-pointer ${badge.className}`}
                        >
                          <option value="published">เผยแพร่แล้ว</option>
                          <option value="pending">รออนุมัติ</option>
                          <option value="revision">ส่งกลับแก้ไข</option>
                          <option value="draft">ฉบับร่าง</option>
                        </select>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-500">
                        {formatThaiDate(proj.updatedAt)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/projects/${proj.id}`}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                            title="ดูหน้าเว็บจริง"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/admin/projects/${proj.id}/edit`}
                            className="rounded-lg border border-slate-200 p-1.5 text-blue-700 hover:bg-blue-50"
                            title="แก้ไข"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                          {confirmDeleteId === proj.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteProject(proj.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="rounded-lg bg-rose-600 px-2 py-1 text-xs font-bold text-white cursor-pointer"
                              >
                                ยืนยันลบ
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-lg bg-slate-200 px-2 py-1 text-xs font-semibold text-slate-700 cursor-pointer"
                              >
                                ยกเลิก
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(proj.id)}
                              className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                              title="ลบโครงงาน"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

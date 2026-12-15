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
          <h1 className="text-2xl font-extrabold text-slate-900">จัดการโครงงานทั้งหมด</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            ค้นหา แก้ไข เปลี่ยนสถานะ หรือลบรายการโครงงานในระบบ ({projects.length} รายการ)
          </p>
        </div>
        <Link
          to="/admin/projects/new"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 px-4 py-2.5 text-sm font-bold text-white shadow-xs self-start"
        >
          <PlusCircle className="h-4 w-4" />
          เพิ่มโครงงานใหม่
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาด้วยรหัสโครงงาน ชื่อเรื่อง ผู้จัดทำ หรืออาจารย์ที่ปรึกษา..."
            className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2 text-sm focus:border-blue-600 outline-hidden"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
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
              className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === item.key
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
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

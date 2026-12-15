import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  FileEdit,
  FolderKanban,
  PlusCircle,
  Star,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatThaiDate, getStatusBadge } from '../../utils/helpers';

export const AdminDashboardPage: React.FC = () => {
  const { projects, categories, authors, currentStaff } = useApp();

  const stats = useMemo(() => {
    const published = projects.filter((p) => p.status === 'published').length;
    const pending = projects.filter((p) => p.status === 'pending').length;
    const revision = projects.filter((p) => p.status === 'revision').length;
    const draft = projects.filter((p) => p.status === 'draft').length;
    const totalViews = projects.reduce((sum, p) => sum + p.views, 0);
    const totalStars = projects.reduce((sum, p) => sum + p.starsCount, 0);
    return { total: projects.length, published, pending, revision, draft, totalViews, totalStars };
  }, [projects]);

  const pendingProjects = useMemo(
    () => projects.filter((p) => p.status === 'pending'),
    [projects]
  );

  const categoryBreakdown = useMemo(() => {
    return [...categories]
      .sort((a, b) => a.order - b.order)
      .map((cat) => {
        const count = projects.filter((p) => p.categoryId === cat.id).length;
        const percent = projects.length > 0 ? Math.round((count / projects.length) * 100) : 0;
        return { ...cat, count, percent };
      });
  }, [categories, projects]);

  const levelBreakdown = useMemo(() => {
    const voc = projects.filter((p) => p.level === 'ปวช.').length;
    const highVoc = projects.filter((p) => p.level === 'ปวส.').length;
    return { voc, highVoc };
  }, [projects]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">แดชบอร์ดภาพรวมระบบ</h1>
          <p className="text-sm text-slate-600 mt-1">
            สวัสดี {currentStaff?.name} · สรุปสถานะคลังโครงงานสาขาเทคโนโลยีธุรกิจดิจิทัล
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/review"
            className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-800 hover:bg-amber-100 transition-colors"
          >
            <Clock className="h-4 w-4" />
            ตรวจทานรออนุมัติ ({stats.pending})
          </Link>
          <Link
            to="/admin/projects/new"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            เพิ่มโครงงานใหม่
          </Link>
        </div>
      </div>

      {/* Status Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">โครงงานทั้งหมด</span>
            <FolderKanban className="h-5 w-5 text-blue-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{stats.total}</p>
          <p className="mt-1 text-xs text-slate-500">
            ปวช. {levelBreakdown.voc} · ปวส. {levelBreakdown.highVoc}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-emerald-700">เผยแพร่แล้ว</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-emerald-800">{stats.published}</p>
          <p className="mt-1 text-xs text-emerald-700">แสดงบนคลังสาธารณะ</p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-amber-800">รออนุมัติ</span>
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-amber-800">{stats.pending}</p>
          <p className="mt-1 text-xs text-amber-700">รอคณะกรรมการตรวจทาน</p>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-rose-700">ส่งกลับแก้ไข / ร่าง</span>
            <AlertCircle className="h-5 w-5 text-rose-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-rose-800">{stats.revision + stats.draft}</p>
          <p className="mt-1 text-xs text-rose-700">
            แก้ไข {stats.revision} · ฉบับร่าง {stats.draft}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Distribution */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">สัดส่วนผลงานตามหมวดหมู่</h2>
            <p className="text-xs text-slate-500 mt-0.5">คำนวณจากโครงงานทั้งหมด {stats.total} รายการ</p>
          </div>

          <div className="space-y-4">
            {categoryBreakdown.map((cat) => (
              <div key={cat.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-semibold text-slate-800 truncate pr-2">{cat.name}</span>
                  <span className="font-bold text-slate-700 shrink-0">
                    {cat.count} ({cat.percent}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${cat.percent}%`, backgroundColor: cat.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 text-xs">
            <div className="rounded-xl bg-slate-50 p-3 flex items-center gap-2.5">
              <Eye className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-slate-500">ยอดเข้าชมรวม</p>
                <p className="text-base font-extrabold text-slate-900">{stats.totalViews.toLocaleString()}</p>
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 flex items-center gap-2.5">
              <Star className="h-4 w-4 text-amber-500" />
              <div>
                <p className="text-slate-500">ยอดบันทึกดาวรวม</p>
                <p className="text-base font-extrabold text-slate-900">{stats.totalStars.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Pending Approval Queue */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">รายการรออนุมัติเผยแพร่</h2>
              <p className="text-xs text-slate-500 mt-0.5">โครงงานที่ส่งเข้ามาใหม่และรอการตรวจสอบจากคณะกรรมการ</p>
            </div>
            <Link
              to="/admin/review"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-blue-700 hover:underline"
            >
              ไปหน้าตรวจสอบ
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {pendingProjects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
              <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
              ไม่มีรายการโครงงานค้างรอการอนุมัติในขณะนี้
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingProjects.map((proj) => {
                const badge = getStatusBadge(proj.status);
                const projAuthors = authors
                  .filter((a) => proj.authorIds.includes(a.id))
                  .map((a) => a.name)
                  .join(', ');
                return (
                  <div key={proj.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-blue-700">{proj.projectCode}</span>
                        <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badge.className}`}>
                          {badge.label}
                        </span>
                        <span className="text-slate-400">ส่งเมื่อ {formatThaiDate(proj.updatedAt)}</span>
                      </div>
                      <p className="text-sm font-bold text-slate-900 truncate">{proj.title}</p>
                      <p className="text-xs text-slate-500 truncate">
                        ผู้จัดทำ: {projAuthors || '-'} · {proj.level}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        to={`/admin/projects/${proj.id}/edit`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <FileEdit className="h-3.5 w-3.5" />
                        แก้ไข
                      </Link>
                      <Link
                        to="/admin/review"
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                      >
                        ตรวจสอบ
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

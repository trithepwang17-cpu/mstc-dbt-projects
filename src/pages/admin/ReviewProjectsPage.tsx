import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Eye, MessageSquare, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatThaiDate, getStatusBadge } from '../../utils/helpers';

export const ReviewProjectsPage: React.FC = () => {
  const { projects, authors, categories, updateProjectStatus } = useApp();
  const [selectedId, setSelectedId] = useState<string>('');
  const [note, setNote] = useState('');

  const reviewQueue = useMemo(
    () => projects.filter((p) => p.status === 'pending' || p.status === 'revision'),
    [projects]
  );

  const selectedProject =
    reviewQueue.find((p) => p.id === selectedId) ?? reviewQueue[0] ?? null;

  const handleAction = (status: 'published' | 'revision') => {
    if (!selectedProject) return;
    const defaultNote =
      status === 'published'
        ? 'ผ่านการตรวจสอบความครบถ้วนของเอกสารและระบบ อนุมัติเผยแพร่สู่คลังสาธารณะ'
        : 'กรุณาปรับปรุงรายละเอียดและส่งกลับเข้ามาตรวจสอบอีกครั้ง';
    updateProjectStatus(selectedProject.id, status, note.trim() || defaultNote);
    setNote('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[34px] sm:text-4xl font-extrabold text-slate-900 leading-tight">ตรวจสอบและอนุมัติผลงาน</h1>
        <p className="text-[15px] text-slate-600 mt-1">
          ตรวจทานผลงานที่ส่งเข้ามา พร้อมบันทึกหมายเหตุเมื่อส่งกลับแก้ไขหรืออนุมัติเผยแพร่
        </p>
      </div>

      {reviewQueue.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 sm:p-12 text-center">
          <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto mb-4" />
          <h2 className="text-[17px] font-semibold text-slate-900">ไม่มีรายการโครงงานที่รอการตรวจสอบ</h2>
          <p className="text-[15px] text-slate-500 mt-1">
            ผลงานทั้งหมดได้รับการตรวจทานเรียบร้อยแล้ว หรือสามารถเพิ่มโครงงานใหม่เพื่อเข้าคิวตรวจสอบได้
          </p>
          <Link
            to="/admin/projects/new"
            className="mt-4 min-h-11 inline-flex items-center justify-center rounded-xl bg-blue-700 px-4 py-2.5 text-[15px] font-semibold text-white"
          >
            เพิ่มโครงงานใหม่
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Queue List */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-2xs overflow-hidden">
            {reviewQueue.map((proj) => {
              const badge = getStatusBadge(proj.status);
              const active = selectedProject?.id === proj.id;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(proj.id);
                    setNote('');
                  }}
                  className={`w-full text-left p-4 transition-colors cursor-pointer ${
                    active ? 'bg-blue-50/80 border-l-4 border-l-blue-700' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs mb-1">
                    <span className="font-mono font-bold text-blue-700">{proj.projectCode}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badge.className}`}>
                      {badge.label}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 line-clamp-2">{proj.title}</p>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    ส่งอัปเดตเมื่อ {formatThaiDate(proj.updatedAt)}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right Inspection Panel */}
          {selectedProject && (
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-mono font-bold text-blue-700">{selectedProject.projectCode}</span>
                  <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">{selectedProject.title}</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {selectedProject.type} ·{' '}
                    {categories.find((c) => c.id === selectedProject.categoryId)?.name ?? '-'} ·{' '}
                    {selectedProject.level} ปี {selectedProject.academicYear}
                  </p>
                </div>
                <Link
                  to={`/projects/${selectedProject.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  ดูตัวอย่างหน้าเว็บ
                </Link>
              </div>

              <div className="aspect-video rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
                <img src={selectedProject.coverImage} alt="" className="h-full w-full object-cover" />
              </div>

              <div className="space-y-3 text-sm">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                  <p className="text-xs font-bold text-slate-500 mb-1">บทคัดย่อ</p>
                  <p className="text-slate-700 leading-relaxed">{selectedProject.abstract}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                    <p className="font-bold text-slate-500 mb-1">คณะผู้จัดทำ</p>
                    <p className="font-semibold text-slate-900">
                      {authors
                        .filter((a) => selectedProject.authorIds.includes(a.id))
                        .map((a) => `${a.name} (${a.classroom})`)
                        .join(', ')}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                    <p className="font-bold text-slate-500 mb-1">อาจารย์ที่ปรึกษา</p>
                    <p className="font-semibold text-slate-900">{selectedProject.advisor}</p>
                  </div>
                </div>
              </div>

              {/* Previous Review Notes */}
              {selectedProject.reviewNotes.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase text-slate-500 flex items-center gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5" />
                    ประวัติการตรวจทาน
                  </h3>
                  <div className="space-y-2">
                    {selectedProject.reviewNotes.map((rn) => (
                      <div key={rn.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                        <div className="flex items-center justify-between text-slate-500 mb-1">
                          <span className="font-bold text-slate-800">
                            {rn.reviewerName} ({rn.reviewerRole})
                          </span>
                          <span>{formatThaiDate(rn.createdAt)}</span>
                        </div>
                        <p className="text-slate-700">{rn.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Decision & Note Form */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <label className="block text-xs font-bold text-slate-700">
                  บันทึกหมายเหตุคณะกรรมการ (ข้อเสนอแนะ / เหตุผลการส่งกลับแก้ไข)
                </label>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="ระบุความเห็นของคณะกรรมการตรวจสอบ..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 outline-hidden"
                />

                <div className="flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => handleAction('revision')}
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 px-4 py-2.5 text-sm font-bold text-rose-700 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    ส่งกลับแก้ไข
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction('published')}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    อนุมัติเผยแพร่สู่คลังสาธารณะ
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

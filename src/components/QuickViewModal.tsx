import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Eye, GraduationCap, Star, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const QuickViewModal: React.FC = () => {
  const {
    quickViewProject,
    closeQuickView,
    categories,
    authors,
    currentStudent,
    handleStarProject,
    authModalOpen,
  } = useApp();

  const isOpen = Boolean(quickViewProject);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();
    return () => {
      previousFocusRef.current?.focus();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (authModalOpen) return;

      if (e.key === 'Escape') {
        closeQuickView();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;

      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.getClientRects().length > 0);

      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, authModalOpen, closeQuickView]);

  if (!quickViewProject) return null;

  const category = categories.find((c) => c.id === quickViewProject.categoryId);
  const projectAuthors = authors.filter((a) => quickViewProject.authorIds.includes(a.id));
  const isStarred = currentStudent?.starredProjectIds.includes(quickViewProject.id) ?? false;

  return (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      onClick={closeQuickView}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={quickViewProject.title}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-700"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeBtnRef}
          type="button"
          onClick={closeQuickView}
          className="absolute top-3.5 right-3.5 z-10 rounded-full bg-slate-900/70 p-2 text-white hover:bg-slate-900 transition-colors cursor-pointer"
          aria-label="ปิดหน้าต่างดูย่อ"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="aspect-video w-full bg-slate-900 overflow-hidden">
          <img
            src={quickViewProject.coverImage}
            alt={quickViewProject.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 border border-blue-200 dark:border-blue-800 px-2.5 py-0.5 font-semibold">
              {quickViewProject.projectCode}
            </span>
            <span className="rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 px-2.5 py-0.5 font-semibold">
              {quickViewProject.type}
            </span>
            {category && (
              <span className="rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2.5 py-0.5 font-medium">
                {category.name}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 ml-auto">
              <GraduationCap className="h-3.5 w-3.5" />
              {quickViewProject.level} · ปีการศึกษา {quickViewProject.academicYear}
            </span>
          </div>

          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-snug">{quickViewProject.title}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{quickViewProject.subtitle}</p>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">บทคัดย่อโดยย่อ</p>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed line-clamp-4">{quickViewProject.abstract}</p>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">คณะผู้จัดทำ (กดเพื่อดูโปรไฟล์ได้ทันที)</p>
            <div className="flex flex-wrap gap-2">
              {projectAuthors.map((author) => (
                <Link
                  key={author.id}
                  to={`/authors/${author.id}`}
                  onClick={closeQuickView}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-300 dark:hover:border-sky-500 hover:text-blue-700 dark:hover:text-sky-300 transition-colors"
                >
                  <User className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
                  {author.name} ({author.classroom})
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {quickViewProject.technologies.map((tech) => (
              <span key={tech} className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                #{tech}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Eye className="h-4 w-4 text-slate-400" />
                {quickViewProject.views.toLocaleString()} ครั้ง
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-4 w-4 text-slate-400" />
                ปี {quickViewProject.academicYear}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleStarProject(quickViewProject.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                  isStarred
                    ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300'
                    : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                <Star className={`h-4 w-4 ${isStarred ? 'fill-amber-400 text-amber-500' : ''}`} />
                {isStarred ? 'บันทึกแล้ว' : 'บันทึกดาว'} ({quickViewProject.starsCount})
              </button>
              <Link
                to={`/projects/${quickViewProject.id}`}
                onClick={closeQuickView}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors"
              >
                ดูรายละเอียดเต็ม
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

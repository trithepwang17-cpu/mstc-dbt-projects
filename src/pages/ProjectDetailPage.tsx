import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Code2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  GraduationCap,
  HeartHandshake,
  Lightbulb,
  Lock,
  Share2,
  Star,
  Target,
  UserCheck,
  UserPlus,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatThaiDate, getInitials, getStatusBadge } from '../utils/helpers';

export const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    projects,
    authors,
    categories,
    currentStudent,
    currentStaff,
    handleStarProject,
    handleFollowAuthor,
    handleDownloadAttachment,
    incrementProjectView,
    showToast,
  } = useApp();

  const project = projects.find((p) => p.id === id);
  const [activeImage, setActiveImage] = useState<string>('');

  useEffect(() => {
    if (project) {
      setActiveImage(project.coverImage);
      incrementProjectView(project.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">ไม่พบข้อมูลโครงงานที่ต้องการ</h1>
        <p className="mt-2 text-sm text-slate-600">รายการอาจถูกลบหรือยังไม่ได้รับการเผยแพร่</p>
        <Link
          to="/projects"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับสู่คลังผลงานทั้งหมด
        </Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === project.categoryId);
  const projectAuthors = authors.filter((a) => project.authorIds.includes(a.id));
  const galleryImages = [project.coverImage, ...project.gallery.filter((g) => g !== project.coverImage)];
  const isStarred = currentStudent?.starredProjectIds.includes(project.id) ?? false;
  const statusBadge = getStatusBadge(project.status);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('คัดลอกลิงก์โครงงานไปยังคลิปบอร์ดแล้ว', 'success');
    } catch {
      showToast('คัดลอกลิงก์ไม่สำเร็จ กรุณาคัดลอกจากแถบที่อยู่', 'warning');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 text-[13px] text-slate-500 dark:text-slate-400">
        <Link to="/" className="hover:text-blue-700 dark:hover:text-sky-400">หน้าหลัก</Link>
        <ChevronRight className="h-4 w-4 shrink-0" />
        <Link to="/projects" className="hover:text-blue-700 dark:hover:text-sky-400">ผลงานทั้งหมด</Link>
        <ChevronRight className="h-4 w-4 shrink-0" />
        <span className="text-slate-800 dark:text-slate-200 font-medium truncate max-w-[180px] sm:max-w-md">{project.projectCode}</span>
      </nav>

      {/* Main 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-start">
        {/* Left/Main Content (2 cols) */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6">
          {/* Header Info */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-50 border border-blue-200 px-3 py-0.5 text-[13px] font-mono font-bold text-blue-700">
                {project.projectCode}
              </span>
              <span className="rounded-full bg-teal-50 border border-teal-200 px-3 py-0.5 text-[13px] font-semibold text-teal-700">
                {project.type}
              </span>
              {category && (
                <span className="rounded-full bg-slate-100 px-3 py-0.5 text-[13px] font-medium text-slate-700">
                  {category.name}
                </span>
              )}
              {project.status !== 'published' && (
                <span className={`rounded-full border px-3 py-0.5 text-[13px] font-semibold ${statusBadge.className}`}>
                  {statusBadge.label}
                </span>
              )}
            </div>

            <h1 className="text-[34px] sm:text-4xl font-extrabold text-slate-900 leading-tight">{project.title}</h1>
            <p className="text-[15px] sm:text-[17px] text-slate-600 leading-relaxed">{project.subtitle}</p>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-4 text-[13px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 text-blue-600" />
                  {project.level} · ปีการศึกษา {project.academicYear}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="h-4 w-4 text-slate-400" />
                  เข้าชม {project.views.toLocaleString()} ครั้ง
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => handleStarProject(project.id)}
                  className={`flex-1 sm:flex-initial min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-[15px] font-semibold transition-colors cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-blue-400 ${
                    isStarred
                      ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                      : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <Star className={`h-4 w-4 shrink-0 ${isStarred ? 'fill-amber-400 text-amber-500' : ''}`} />
                  <span>{isStarred ? 'บันทึกดาวแล้ว' : 'บันทึกผลงาน'} ({project.starsCount})</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="flex-1 sm:flex-initial min-h-11 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-blue-400"
                >
                  <Share2 className="h-4 w-4 shrink-0" />
                  แชร์ลิงก์
                </button>
                {currentStaff && (
                  <Link
                    to={`/admin/projects/${project.id}/edit`}
                    className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 dark:bg-slate-100 dark:text-slate-900 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-slate-800 dark:hover:bg-slate-200"
                  >
                    แก้ไข (เจ้าหน้าที่)
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Cover & Gallery */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-4 shadow-2xs space-y-3">
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-slate-900">
              <img
                src={activeImage || project.coverImage}
                alt={project.title}
                className="h-full w-full object-cover"
              />
            </div>
            {galleryImages.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {galleryImages.map((imgUrl, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`relative h-16 w-28 shrink-0 overflow-hidden rounded-lg border-2 transition-[border-color,opacity] cursor-pointer ${
                      (activeImage || project.coverImage) === imgUrl
                        ? 'border-blue-600 ring-2 ring-blue-200'
                        : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt={`ภาพประกอบ ${index + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Structured Sections */}
          <div className="space-y-4 sm:space-y-5">
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-2xs">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                <BookOpen className="h-5 w-5 text-blue-600 dark:text-sky-400 shrink-0" />
                บทคัดย่อ (Abstract)
              </h2>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {project.abstract}
              </p>
            </section>

            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-2xs">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                <Lightbulb className="h-5 w-5 text-amber-500 shrink-0" />
                ที่มาและความสำคัญ
              </h2>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {project.background}
              </p>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-2xs">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                  <Target className="h-5 w-5 text-teal-600 dark:text-teal-400 shrink-0" />
                  วัตถุประสงค์
                </h2>
                <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                  {project.objectives.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-50 dark:bg-teal-950/60 text-xs font-bold text-teal-700 dark:text-teal-300 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-2xs">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                  <HeartHandshake className="h-5 w-5 text-rose-500 shrink-0" />
                  ประโยชน์ที่ได้รับ
                </h2>
                <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                  {project.benefits.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 leading-relaxed">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-2xs">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                <Wrench className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                วิธีดำเนินงาน
              </h2>
              <ol className="space-y-3 text-sm sm:text-base text-slate-700 dark:text-slate-300">
                {project.methodology.map((step, i) => (
                  <li key={i} className="flex items-start gap-3 leading-relaxed">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-xs font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>

        {/* Right Sidebar (1 col) */}
        <aside className="space-y-6 lg:sticky lg:top-24">
          {/* Authors & Follow Channels */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">คณะผู้จัดทำและช่องทางติดตาม</h2>
            <div className="space-y-3">
              {projectAuthors.map((author) => {
                const isFollowing = currentStudent?.followedAuthorIds.includes(author.id) ?? false;
                return (
                  <div
                    key={author.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Link to={`/authors/${author.id}`} className="flex items-center gap-2.5 min-w-0 group">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0f294a] to-blue-600 text-xs font-bold text-white overflow-hidden">
                          {author.avatarUrl ? (
                            <img src={author.avatarUrl} alt={author.name} className="h-full w-full object-cover" />
                          ) : (
                            getInitials(author.name)
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 group-hover:text-blue-700 truncate">
                            {author.name}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {author.classroom} · ผู้ติดตาม {author.followersCount}
                          </p>
                        </div>
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleFollowAuthor(author.id, author.name)}
                        className={`shrink-0 min-h-9 inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-blue-400 ${
                          isFollowing
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-blue-700 text-white hover:bg-blue-800'
                        }`}
                      >
                        {isFollowing ? <UserCheck className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
                        {isFollowing ? 'ติดตามแล้ว' : 'ติดตาม'}
                      </button>
                    </div>

                    {/* Follow / Contact Channels (Auth-Gated for Guest!) */}
                    {currentStudent ? (
                      <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-200/80 text-[11px]">
                        {author.contacts.facebook && (
                          <span className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-slate-700">
                            FB: {author.contacts.facebook}
                          </span>
                        )}
                        {author.contacts.line && (
                          <span className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-emerald-700">
                            LINE: {author.contacts.line}
                          </span>
                        )}
                        {author.contacts.github && (
                          <span className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-slate-800">
                            GitHub: {author.contacts.github}
                          </span>
                        )}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleFollowAuthor(author.id, author.name)}
                        className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white py-1.5 text-[11px] font-medium text-slate-600 hover:border-blue-400 hover:text-blue-700 transition-colors cursor-pointer"
                      >
                        <Lock className="h-3 w-3" />
                        กดติดตามเพื่อดูช่องทางติดต่อผู้จัดทำ
                      </button>
                    )}

                    <Link
                      to={`/authors/${author.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                    >
                      ดูประวัติและผลงานของผู้จัดทำ
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl bg-sky-50 border border-sky-200 p-3.5">
              <p className="text-xs font-semibold text-sky-900">อาจารย์ที่ปรึกษา</p>
              <p className="text-sm font-bold text-slate-900 mt-0.5">{project.advisor}</p>
              <p className="text-xs text-slate-600 mt-0.5">{project.departmentName}</p>
            </div>
          </div>

          {/* Technologies */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Code2 className="h-4 w-4 text-blue-600" />
              เทคโนโลยีที่ใช้
            </h2>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <Link
                  key={tech}
                  to={`/projects?tech=${encodeURIComponent(tech)}`}
                  className="rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors"
                >
                  {tech}
                </Link>
              ))}
            </div>
          </div>

          {/* Attachments (Auth-Gated Download) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileText className="h-4 w-4 text-teal-600" />
                ไฟล์เอกสารแนบ
              </h2>
              {!currentStudent && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                  <Lock className="h-3 w-3" />
                  สำหรับนักศึกษา
                </span>
              )}
            </div>

            {project.attachments.length === 0 ? (
              <p className="text-xs text-slate-500">ยังไม่มีไฟล์เอกสารแนบ</p>
            ) : (
              <div className="space-y-2.5">
                {project.attachments.map((file) => (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => handleDownloadAttachment(project.id, file.id, file.name)}
                    className="w-full min-h-14 flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:border-blue-300 dark:hover:border-sky-600 p-3.5 text-left transition-colors cursor-pointer group focus:outline-hidden focus:ring-2 focus:ring-blue-400"
                  >
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 group-hover:text-blue-800 dark:group-hover:text-sky-300 truncate">
                        {file.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {file.type} · {file.size}
                      </p>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-blue-700 dark:text-sky-400 group-hover:bg-blue-700 group-hover:text-white transition-colors">
                      <Download className="h-4 w-4" />
                    </span>
                  </button>
                ))}
              </div>
            )}

            <p className="text-[11px] text-slate-400">
              อัปเดตล่าสุด: {formatThaiDate(project.updatedAt)}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

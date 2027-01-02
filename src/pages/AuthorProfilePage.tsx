import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  FolderKanban,
  Globe,
  GraduationCap,
  Lock,
  MessageCircle,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProjectCard } from '../components/ProjectCard';
import { formatThaiDate, getInitials } from '../utils/helpers';

export const AuthorProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { authors, projects, currentStudent, handleFollowAuthor } = useApp();

  const author = authors.find((a) => a.id === id);

  const authorProjects = useMemo(() => {
    if (!author) return [];
    return projects.filter((p) => p.status === 'published' && p.authorIds.includes(author.id));
  }, [author, projects]);

  if (!author) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">ไม่พบข้อมูลผู้จัดทำผลงาน</h1>
        <Link
          to="/projects"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับสู่คลังผลงาน
        </Link>
      </div>
    );
  }

  const isFollowing = currentStudent?.followedAuthorIds.includes(author.id) ?? false;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <Link
        to="/projects"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-700"
      >
        <ArrowLeft className="h-4 w-4" />
        กลับสู่คลังผลงานทั้งหมด
      </Link>

      {/* Author Header Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-8 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-sky-100 bg-gradient-to-br from-[#0f294a] to-teal-600 text-2xl font-extrabold text-white shadow-md overflow-hidden">
              {author.avatarUrl ? (
                <img src={author.avatarUrl} alt={author.name} className="h-full w-full object-cover" />
              ) : (
                getInitials(author.name)
              )}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[34px] sm:text-4xl font-extrabold text-slate-900 leading-tight">{author.name}</h1>
                <span className="rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-[13px] font-bold text-blue-700">
                  {author.classroom}
                </span>
              </div>
              <p className="text-[15px] font-medium text-slate-600 flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-teal-600" />
                {author.department} · วิทยาลัยเทคนิคแม่สอด
              </p>
              <div className="flex flex-wrap items-center gap-4 text-[13px] text-slate-500 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-blue-600" />
                  ผู้ติดตาม {author.followersCount} คน
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FolderKanban className="h-4 w-4 text-teal-600" />
                  ผลงานเผยแพร่ {authorProjects.length} ชิ้น
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  เข้าร่วมเมื่อ {formatThaiDate(author.joinedAt)}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleFollowAuthor(author.id, author.name)}
            className={`min-h-11 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-[15px] font-bold shadow-xs transition-colors cursor-pointer shrink-0 ${
              isFollowing
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 hover:bg-emerald-200'
                : 'bg-blue-700 text-white hover:bg-blue-800'
            }`}
          >
            {isFollowing ? <UserCheck className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            {isFollowing ? 'กำลังติดตามผู้จัดทำ' : 'ติดตามผู้จัดทำ'}
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
          <div className="lg:col-span-2 space-y-4">
            <div>
              <h2 className="text-[17px] font-semibold text-slate-900 mb-2">ประวัติย่อและความสนใจ</h2>
              <p className="text-[15px] text-slate-700 leading-relaxed">{author.bio}</p>
            </div>
            <div>
              <h2 className="text-[17px] font-semibold text-slate-900 mb-2">ทักษะและความเชี่ยวชาญ</h2>
              <div className="flex flex-wrap gap-2">
                {author.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg bg-sky-50 border border-sky-200 px-3 py-1 text-[13px] font-semibold text-sky-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-4">
            <h2 className="text-[17px] font-semibold text-slate-900 flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-blue-600" />
              ช่องทางติดต่อผู้จัดทำ
            </h2>

            {currentStudent ? (
              <div className="space-y-2 text-xs sm:text-sm">
                {author.contacts.facebook && (
                  <p className="text-slate-700">
                    <strong className="text-slate-900">Facebook:</strong> {author.contacts.facebook}
                  </p>
                )}
                {author.contacts.line && (
                  <p className="text-slate-700">
                    <strong className="text-slate-900">LINE:</strong> {author.contacts.line}
                  </p>
                )}
                {author.contacts.github && (
                  <p className="text-slate-700">
                    <strong className="text-slate-900">GitHub:</strong> {author.contacts.github}
                  </p>
                )}
                {author.contacts.portfolio && (
                  <p className="text-slate-700 flex items-center gap-1">
                    <Globe className="h-3.5 w-3.5 text-blue-600" />
                    <span>{author.contacts.portfolio}</span>
                  </p>
                )}
                {!author.contacts.facebook &&
                  !author.contacts.line &&
                  !author.contacts.github &&
                  !author.contacts.portfolio && (
                    <p className="text-xs text-slate-500">ผู้จัดทำยังไม่ได้เพิ่มข้อมูลช่องทางติดต่อ</p>
                  )}
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs text-slate-600 leading-relaxed">
                  เข้าสู่ระบบด้วยรหัสนักศึกษาเพื่อดูช่องทางติดต่อ (Facebook / LINE / GitHub) ของผู้จัดทำ
                </p>
                <button
                  type="button"
                  onClick={() => handleFollowAuthor(author.id, author.name)}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-white border border-slate-300 py-2 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-700 cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5" />
                  เข้าสู่ระบบเพื่อติดตามและดูช่องทางติดต่อ
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Author's Projects */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900">
          ผลงานที่ร่วมจัดทำ ({authorProjects.length} รายการ)
        </h2>
        {authorProjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            ยังไม่มีผลงานเผยแพร่สาธารณะในขณะนี้
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
            {authorProjects.map((proj) => (
              <ProjectCard key={proj.id} project={proj} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

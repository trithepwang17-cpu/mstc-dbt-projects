import React, { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Cpu,
  FolderKanban,
  GraduationCap,
  Layers,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProjectCard } from '../components/ProjectCard';
import { CategoryIcon } from '../components/CategoryIcon';

export const HomePage: React.FC = () => {
  const { projects, categories, authors } = useApp();
  const navigate = useNavigate();
  const [heroQuery, setHeroQuery] = useState('');
  const scrollStripRef = useRef<HTMLDivElement>(null);

  const publishedProjects = useMemo(
    () => projects.filter((p) => p.status === 'published'),
    [projects]
  );

  const featuredProjects = useMemo(
    () => publishedProjects.filter((p) => p.featured),
    [publishedProjects]
  );

  const latestProjects = useMemo(
    () =>
      [...publishedProjects]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 6),
    [publishedProjects]
  );

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of publishedProjects) {
      map[p.categoryId] = (map[p.categoryId] ?? 0) + 1;
    }
    return map;
  }, [publishedProjects]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    navigate(q ? `/projects?q=${encodeURIComponent(q)}` : '/projects');
  };

  const scrollStrip = (direction: 'left' | 'right') => {
    if (!scrollStripRef.current) return;
    const amount = direction === 'left' ? -360 : 360;
    scrollStripRef.current.scrollBy({ left: amount, behavior: 'smooth' });
  };

  const quickShortcuts = [
    {
      label: 'ผลงานทั้งหมด',
      sub: `${publishedProjects.length} โครงงานเผยแพร่`,
      to: '/projects',
      icon: FolderKanban,
      color: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100/70 dark:bg-blue-950/50 dark:text-sky-300 dark:border-blue-800/70 dark:hover:bg-blue-900/50',
    },
    {
      label: 'ระดับ ปวช.',
      sub: 'โครงงานประกาศนียบัตรวิชาชีพ',
      to: '/projects?level=' + encodeURIComponent('ปวช.'),
      icon: BookOpen,
      color: 'bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100/70 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800/70 dark:hover:bg-teal-900/50',
    },
    {
      label: 'ระดับ ปวส.',
      sub: 'นวัตกรรมและโครงงานวิชาชีพชั้นสูง',
      to: '/projects?level=' + encodeURIComponent('ปวส.'),
      icon: GraduationCap,
      color: 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100/70 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/70 dark:hover:bg-indigo-900/50',
    },
    {
      label: 'สิ่งประดิษฐ์ & นวัตกรรม',
      sub: 'ผลงานสร้างสรรค์และ IoT',
      to: '/projects?type=' + encodeURIComponent('สิ่งประดิษฐ์'),
      icon: Cpu,
      color: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100/70 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70 dark:hover:bg-amber-900/50',
    },
  ];

  return (
    <div className="space-y-14">
      {/* Hero Banner + Primary Search */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0a1d37] via-[#0f294a] to-[#134e4a] text-white">
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #38bdf8 0%, transparent 40%), radial-gradient(circle at 80% 70%, #2dd4bf 0%, transparent 42%)',
          }}
        />
        <div className="relative w-full px-4 sm:px-6 lg:px-10 xl:px-14 pt-14 pb-20 sm:pt-20 sm:pb-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-xs px-3.5 py-1 text-xs sm:text-sm font-medium text-sky-200 mb-5">
              <Award className="h-4 w-4 text-amber-300" />
              <span>คลังปัญญาดิจิทัล · สาขาเทคโนโลยีธุรกิจดิจิทัล วิทยาลัยเทคนิคแม่สอด</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              ฐานข้อมูลโครงงาน สิ่งประดิษฐ์ และนวัตกรรมนักศึกษา
            </h1>
            <p className="mt-4 text-sm sm:text-base lg:text-lg text-slate-200 leading-relaxed max-w-2xl">
              สืบค้น ศึกษาแนวคิด ต่อยอดผลงานวิชาชีพของนักเรียน นักศึกษา ระดับ ปวช. และ ปวส.
              สาขาเทคโนโลยีธุรกิจดิจิทัล วิทยาลัยเทคนิคแม่สอด ได้อย่างสะดวกรวดเร็วทุกอุปกรณ์
            </p>

            {/* Primary Search Box */}
            <form onSubmit={handleSearch} className="mt-7">
              <div className="flex flex-col sm:flex-row gap-2.5 rounded-2xl bg-white dark:bg-slate-900 p-2 shadow-2xl border border-white/20 dark:border-slate-700">
                <div className="relative flex-1">
                  <Search className="h-5 w-5 text-slate-400 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <span
                    aria-hidden="true"
                    className="absolute left-11 top-1/2 -translate-y-1/2 h-6 w-px bg-slate-300 dark:bg-slate-600 pointer-events-none"
                  />
                  <input
                    type="search"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="ค้นหาชื่อโครงงาน รหัส (เช่น DBT-2568) ผู้จัดทำ หรือเทคโนโลยี..."
                    className="w-full rounded-xl bg-transparent pl-14 pr-4 py-3 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 px-6 py-3 text-sm sm:text-base font-bold text-white shadow-sm transition-colors cursor-pointer"
                >
                  <Search className="h-4 w-4" />
                  ค้นหาผลงาน
                </button>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-sky-200">
                <span>คำค้นยอดนิยม:</span>
                {['React', 'ESP32', 'แชทบอท', 'อีคอมเมิร์ซ', 'ปวช.3/1'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => navigate(`/projects?q=${encodeURIComponent(tag)}`)}
                    className="rounded-full bg-white/10 hover:bg-white/20 px-2.5 py-1 text-white transition-colors cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </form>

            {/* Hero stats */}
            <div className="mt-8 grid grid-cols-3 gap-4 max-w-lg border-t border-white/15 pt-6">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-white">{publishedProjects.length}+</p>
                <p className="text-xs text-slate-300">ผลงานเผยแพร่</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-amber-300">{categories.length}</p>
                <p className="text-xs text-slate-300">หมวดหมู่ความเชี่ยวชาญ</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-teal-300">{authors.length}</p>
                <p className="text-xs text-slate-300">นักศึกษาผู้จัดทำ</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Shortcut Bar (4 buttons) */}
      <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 -mt-8 relative z-10 rounded-t-3xl sm:rounded-t-[2rem] bg-slate-50 dark:bg-slate-950 pt-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {quickShortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`flex items-center gap-3.5 rounded-2xl border p-4 shadow-sm bg-white dark:bg-slate-900 transition-all hover:-translate-y-0.5 hover:shadow-md ${item.color}`}
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/90 dark:bg-slate-800/90 shadow-2xs">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{item.label}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 truncate">{item.sub}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Projects Horizontal Scroll Row */}
      <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">
              <Sparkles className="h-4 w-4" />
              Featured Innovations
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">ผลงานแนะนำ</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollStrip('left')}
              className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              aria-label="เลื่อนซ้าย"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollStrip('right')}
              className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              aria-label="เลื่อนขวา"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <Link
              to="/projects?sort=popular"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 dark:text-sky-400 hover:text-blue-800 dark:hover:text-sky-300 ml-2"
            >
              ดูทั้งหมด
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div
          ref={scrollStripRef}
          className="flex gap-5 overflow-x-auto pb-3 snap-x snap-mandatory no-scrollbar"
        >
          {featuredProjects.map((project) => (
            <div key={project.id} className="w-[84vw] sm:w-[330px] lg:w-[355px] shrink-0 snap-start">
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      </section>

      {/* Categories Grid */}
      <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 mb-1">
              <Layers className="h-4 w-4" />
              Project Categories
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">หมวดหมู่ผลงาน</h2>
          </div>
          <Link
            to="/projects?view=categories"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 dark:text-sky-400 hover:text-blue-800 dark:hover:text-sky-300"
          >
            สำรวจทุกหมวดหมู่
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...categories]
            .sort((a, b) => a.order - b.order)
            .map((cat) => (
              <Link
                key={cat.id}
                to={`/projects?category=${cat.id}`}
                className="group flex items-start gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xs hover:shadow-md hover:border-blue-300 dark:hover:border-sky-600 transition-all"
              >
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
                  style={{ backgroundColor: cat.color }}
                >
                  <CategoryIcon iconName={cat.iconName} className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-sky-400 transition-colors truncate">
                      {cat.name}
                    </h3>
                    <span className="shrink-0 rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                      {categoryCounts[cat.id] ?? 0}
                    </span>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
              </Link>
            ))}
        </div>
      </section>

      {/* Latest Projects Grid */}
      <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-sky-400 mb-1">
              <Users className="h-4 w-4" />
              Recent Publications
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">ผลงานล่าสุด</h2>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 dark:text-sky-400 hover:text-blue-800 dark:hover:text-sky-300"
          >
            เข้าสู่คลังผลงานทั้งหมด
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
          {latestProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>
    </div>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,

  FolderKanban,
  GraduationCap,
  Layers,
  Pause,
  Play,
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
  const [showcaseIndex, setShowcaseIndex] = useState(0);
  const [showcasePaused, setShowcasePaused] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const scrollStripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setShowcasePaused(true);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const publishedProjects = useMemo(
    () => projects.filter((p) => p.status === 'published'),
    [projects]
  );

  const featuredProjects = useMemo(
    () => publishedProjects.filter((p) => p.featured).slice(0, 15),
    [publishedProjects]
  );

  const showcaseProjects = useMemo(
    () => (featuredProjects.length > 0 ? featuredProjects : publishedProjects.slice(0, 5)),
    [featuredProjects, publishedProjects]
  );

  useEffect(() => {
    if (showcaseProjects.length <= 1 || showcasePaused) return;
    const timer = window.setInterval(() => {
      setShowcaseIndex((prev) => (prev + 1) % showcaseProjects.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [showcaseProjects.length, showcasePaused]);

  const activeShowcase = showcaseProjects[showcaseIndex % Math.max(showcaseProjects.length, 1)];
  const activeShowcaseAuthors = useMemo(
    () => (activeShowcase ? authors.filter((a) => activeShowcase.authorIds.includes(a.id)) : []),
    [activeShowcase, authors]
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
  ];

  return (
    <div className="space-y-8 sm:space-y-12">
      {/* Hero Banner + Primary Search */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0a1d37] via-[#0f294a] to-[#134e4a] text-white">
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #38bdf8 0%, transparent 40%), radial-gradient(circle at 80% 70%, #2dd4bf 0%, transparent 42%)',
          }}
        />
        <div className="relative w-full px-4 sm:px-6 lg:px-10 xl:px-14 pt-8 pb-12 sm:pt-16 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
            {/* Left Column: Headline + Value Proposition List + Search */}
            <div className="lg:col-span-6 min-w-0">
              <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-xs px-4 py-1.5 text-[13px] font-medium text-sky-200 mb-6">
                <Award className="h-4 w-4 text-amber-300 shrink-0" />
                <span className="min-w-0 truncate">คลังปัญญาดิจิทัล · สาขาเทคโนโลยีธุรกิจดิจิทัล วิทยาลัยเทคนิคแม่สอด</span>
              </div>

              <h1 className="text-[34px] sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                คลังค้นหาฐานข้อมูลโครงงานและ
                <span className="block text-sky-300 mt-1">นวัตกรรมนักศึกษา DBT</span>
              </h1>

              {/* Value Proposition List (3 Benefit Bullets) */}
              <ul className="mt-5 space-y-2.5 text-sm sm:text-base text-slate-200 max-w-2xl">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-teal-300 shrink-0 mt-0.5" />
                  <span>สืบค้นโครงงาน ปวช. และ ปวส. ได้ครบทุกหมวดหมู่</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-teal-300 shrink-0 mt-0.5" />
                  <span>ศึกษาแนวคิดและต่อยอดผลงานวิชาชีพได้จริง</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-teal-300 shrink-0 mt-0.5" />
                  <span>บันทึกโครงงานและติดตามผลงานที่น่าสนใจได้ทุกอุปกรณ์</span>
                </li>
              </ul>

              {/* Primary Search Box */}
              <form onSubmit={handleSearch} className="mt-6 max-w-xl">
                <div className="flex flex-col sm:flex-row gap-2 rounded-2xl bg-white dark:bg-slate-900 p-1.5 shadow-xl border border-white/20 dark:border-slate-700">
                  <div className="relative flex-1">
                    <Search className="h-4 w-4 text-slate-400 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <span
                      aria-hidden="true"
                      className="absolute left-10 top-1/2 -translate-y-1/2 h-5 w-px bg-slate-300 dark:bg-slate-600 pointer-events-none"
                    />
                    <input
                      type="search"
                      name="q"
                      aria-label="ค้นหาผลงาน"
                      value={heroQuery}
                      onChange={(e) => setHeroQuery(e.target.value)}
                      placeholder="What project are you looking for?"
                      className="w-full rounded-xl bg-transparent pl-12 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden"
                    />
                  </div>
                  <button
                    type="submit"
                    className="min-h-11 inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors cursor-pointer"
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
              <div id="stats" className="mt-8 grid grid-cols-3 gap-4 max-w-lg border-t border-white/15 pt-6">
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

            {/* Right Column: Featured Project Showcase Card */}
            {activeShowcase && (
              <div className="hidden sm:block lg:col-span-6 w-[90%] mx-auto">
                <div className="relative overflow-hidden rounded-3xl border border-white/20 ring-1 ring-white/15 bg-slate-950/75 shadow-[0_28px_65px_-12px_rgba(0,0,0,0.75)] backdrop-blur-xs">
                  <Link to={`/projects/${activeShowcase.id}`} className="group block relative aspect-4/3 w-full overflow-hidden">
                    <img
                      src={activeShowcase.coverImage}
                      alt={activeShowcase.title}
                      className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />

                    {/* Top badge */}
                    <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-slate-950/70 backdrop-blur-xs border border-white/15 px-3 py-1 text-xs font-semibold text-amber-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>ผลงานแนะนำ · {activeShowcase.level}</span>
                    </div>

                    {/* Project title overlay */}
                    <div className="absolute bottom-16 left-4 right-4">
                      <p className="text-[11px] font-mono font-semibold text-sky-300 uppercase tracking-wider">
                        {activeShowcase.projectCode}
                      </p>
                      <h2 className="mt-1 text-lg sm:text-xl font-bold text-white line-clamp-2 leading-snug group-hover:text-sky-200 transition-colors">
                        {activeShowcase.title}
                      </h2>
                    </div>
                  </Link>

                  {/* Bottom controls bar (Pause/Play + Dots + Author Pill) */}
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {showcaseProjects.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() => setShowcasePaused((p) => !p)}
                            aria-label={showcasePaused ? 'เล่นสไลด์อัตโนมัติ' : 'หยุดสไลด์ชั่วคราว'}
                            className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-800 text-white hover:bg-blue-900 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300 shadow-sm transition-colors cursor-pointer"
                          >
                            {showcasePaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                          </button>
                          <div className="hidden sm:flex items-center gap-0.5 rounded-full bg-blue-100 dark:bg-blue-950/90 backdrop-blur-xs px-2 py-1">
                            {showcaseProjects.map((item, idx) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setShowcaseIndex(idx)}
                                aria-label={`แสดงผลงานแนะนำลำดับที่ ${idx + 1}`}
                                className="flex h-6 min-w-6 items-center justify-center rounded-full px-1 cursor-pointer"
                              >
                                <span
                                  className={`h-1.5 rounded-full transition-[width,background-color] ${
                                    idx === showcaseIndex % showcaseProjects.length
                                      ? 'w-4 bg-blue-800 dark:bg-sky-300'
                                      : 'w-1.5 bg-blue-500/60 hover:bg-blue-700 dark:bg-sky-500/60 dark:hover:bg-sky-300'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>

                    {activeShowcaseAuthors.length > 0 && (
                      <Link
                        to={`/authors/${activeShowcaseAuthors[0].id}`}
                        className="inline-flex items-center gap-2 rounded-full bg-blue-800 hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 pl-1.5 pr-3 py-1 text-xs font-semibold text-white dark:text-slate-950 shadow-sm transition-colors max-w-[60%]"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0f294a] to-blue-600 text-[10px] font-bold text-white">
                          {activeShowcaseAuthors[0].name.slice(0, 2)}
                        </span>
                        <span className="truncate">{activeShowcaseAuthors[0].name}</span>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quick Shortcut Bar (3 buttons) */}
      <section className="w-full px-3 sm:px-6 lg:px-10 xl:px-14 -mt-6 sm:-mt-8 relative z-10 rounded-t-3xl sm:rounded-t-[2rem] bg-slate-50 dark:bg-slate-950 pt-6 sm:pt-8">
        <div className="grid grid-cols-3 gap-2 sm:gap-3.5">
          {quickShortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl border px-1.5 py-3 text-center sm:flex-row sm:justify-center sm:gap-3 sm:rounded-2xl sm:p-3.5 sm:text-center shadow-sm bg-white dark:bg-slate-900 transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-md ${item.color}`}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 sm:rounded-xl bg-white/90 dark:bg-slate-800/90 shadow-2xs">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">{item.label}</p>
                  <p className="hidden sm:block text-xs text-slate-600 dark:text-slate-300 truncate">{item.sub}</p>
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
          className="grid grid-cols-2 gap-2.5 sm:flex sm:gap-5 sm:overflow-x-auto sm:pb-3 sm:snap-x sm:snap-mandatory no-scrollbar"
        >
          {featuredProjects.map((project) => (
            <div key={project.id} className="min-w-0 sm:w-[330px] lg:w-[355px] sm:shrink-0 sm:snap-start">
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

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-4">
          {[...categories]
            .sort((a, b) => a.order - b.order)
            .map((cat) => (
              <Link
                key={cat.id}
                to={`/projects?category=${cat.id}`}
                className="group min-w-0 overflow-hidden flex flex-col items-start gap-2 sm:gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-5 shadow-2xs hover:shadow-md hover:border-blue-300 dark:hover:border-sky-600 transition-[box-shadow,border-color]"
              >
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
                  style={{ backgroundColor: cat.color }}
                >
                  <CategoryIcon iconName={cat.iconName} className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-sky-400 transition-colors leading-snug line-clamp-2 break-words">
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

        <div className="grid grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-2.5 sm:gap-6">
          {latestProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>
    </div>
  );
};

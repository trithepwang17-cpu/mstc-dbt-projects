import { AnimatedOutlet } from './AnimatedOutlet';
import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Camera,
  ChevronDown,
  FolderKanban,
  GraduationCap,
  Home,
  Info,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { DbtLogo, MstcLogo } from './BrandLogos';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { getInitials } from '../utils/helpers';

export const PublicLayout: React.FC = () => {
  const { currentStudent, currentStaff, openAuthModal, logoutStudent, logoutStaff, categories } = useApp();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [dockedQuery, setDockedQuery] = useState('');
  const [dockedLevel, setDockedLevel] = useState<'all' | 'ปวช.' | 'ปวส.'>('all');
  const [projectsMenuOpen, setProjectsMenuOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const projectsMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (location.hash === '#stats') requestAnimationFrame(() => document.getElementById('stats')?.scrollIntoView());
  }, [location.pathname, location.hash]);

  useEffect(() => {
    setProjectsMenuOpen(false);
    setPopoverOpen(false);
    setMobileMenuOpen(false);

    if (location.pathname === '/projects') {
      const params = new URLSearchParams(location.search);
      const lvl = params.get('level');
      setDockedLevel(lvl === 'ปวช.' || lvl === 'ปวส.' ? lvl : 'all');
      setDockedQuery(params.get('q') ?? '');
    }
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
      if (projectsMenuRef.current && !projectsMenuRef.current.contains(e.target as Node)) {
        setProjectsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const navigateWithSearch = (qValue: string, levelValue: 'all' | 'ปวช.' | 'ปวส.') => {
    const params = location.pathname === '/projects'
      ? new URLSearchParams(location.search)
      : new URLSearchParams();
    const q = qValue.trim();
    if (q) {
      params.set('q', q);
    } else {
      params.delete('q');
    }
    if (levelValue !== 'all') {
      params.set('level', levelValue);
    } else {
      params.delete('level');
    }
    const qs = params.toString();
    navigate(qs ? `/projects?${qs}` : '/projects');
  };

  const handleDockedSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateWithSearch(dockedQuery, dockedLevel);
  };

  const navItems = [
    { to: '/', label: 'หน้าหลัก', icon: Home, end: true },
    { to: '/projects', label: 'ผลงานทั้งหมด', icon: FolderKanban, end: false, hasDropdown: true },
    { to: '/profile', label: 'โปรไฟล์', icon: User, end: false },
    { to: '/about', label: 'เกี่ยวกับเรา', icon: Info, end: false },
  ];

  const sortedCategories = [...categories].sort((a, b) => a.order - b.order);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-blue-700 focus:text-white focus:p-3">ข้ามไปยังเนื้อหาหลัก</a>
      {/* Header */}
      <header className="relative lg:sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 dark:border-slate-800/80 dark:bg-slate-900/95 backdrop-blur-md shadow-2xs">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12">
          <div className="flex h-16 sm:h-[72px] items-center justify-between gap-3">
            {/* Dual Brand Logos + Title */}
            <Link to="/" className="flex items-center gap-2.5 min-w-0 shrink-0 group">
              <div className="flex items-center -space-x-2 shrink-0">
                <MstcLogo className="h-9 w-9 sm:h-10 sm:w-10 relative z-10 drop-shadow-xs" />
                <DbtLogo className="h-9 w-9 sm:h-10 sm:w-10 drop-shadow-xs" />
              </div>
              <div className="min-w-0 leading-tight">
                <p className="text-sm sm:text-base font-extrabold text-[#0f294a] dark:text-white group-hover:text-blue-700 dark:group-hover:text-sky-400 transition-colors truncate">
                  ฐานข้อมูลโครงงาน
                </p>
                <p className="hidden sm:block text-xs font-medium text-slate-600 dark:text-slate-400 truncate">
                  สาขาเทคโนโลยีธุรกิจดิจิทัล · วิทยาลัยเทคนิคแม่สอด
                </p>
              </div>
            </Link>

            {/* Search Bar + Scope Dropdown (Dribbble style) */}
            <div className="hidden md:block flex-1 max-w-md xl:max-w-lg">
              <form
                onSubmit={handleDockedSearchSubmit}
                className="flex items-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800/90 pl-3.5 pr-1.5 py-1 focus-within:bg-white dark:focus-within:bg-slate-900 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 dark:focus-within:ring-blue-900/40 transition-all"
              >
                <input
                  type="search"
                  value={dockedQuery}
                  onChange={(e) => setDockedQuery(e.target.value)}
                  placeholder="What project are you looking for?"
                  className="flex-1 min-w-0 bg-transparent text-xs text-slate-900 dark:text-slate-100 placeholder:text-xs placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-hidden"
                />
                <span aria-hidden="true" className="mx-1.5 h-5 w-px bg-slate-300 dark:bg-slate-600 shrink-0" />
                <div className="relative flex items-center shrink-0">
                  <select
                    aria-label="เลือกระดับชั้นปีการศึกษา"
                    value={dockedLevel}
                    onChange={(e) => {
                      const nextLevel = e.target.value as 'all' | 'ปวช.' | 'ปวส.';
                      setDockedLevel(nextLevel);
                      navigateWithSearch(dockedQuery, nextLevel);
                    }}
                    className="appearance-none bg-transparent pl-1.5 pr-5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 outline-hidden cursor-pointer"
                  >
                    <option value="all" className="bg-white dark:bg-slate-900">ทุกระดับชั้น</option>
                    <option value="ปวช." className="bg-white dark:bg-slate-900">ปวช.</option>
                    <option value="ปวส." className="bg-white dark:bg-slate-900">ปวส.</option>
                  </select>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-500 pointer-events-none absolute right-1" />
                </div>
                <button
                  type="submit"
                  aria-label="ค้นหาผลงาน"
                  className="ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors cursor-pointer"
                >
                  <Search className="h-4 w-4" />
                </button>
              </form>
            </div>

            {/* Desktop Main Nav */}
            <nav className="hidden lg:flex items-center gap-0.5 shrink-0" aria-label="เมนูหลัก">
              {navItems.map((item) => {
                if (item.hasDropdown) {
                  const isProjectsActive = location.pathname.startsWith('/projects');
                  return (
                    <div
                      key={item.to}
                      ref={projectsMenuRef}
                      className="relative"
                      onMouseEnter={() => setProjectsMenuOpen(true)}
                      onMouseLeave={() => setProjectsMenuOpen(false)}
                    >
                      <div className="inline-flex items-center">
                        <Link
                          to={item.to}
                          onClick={() => setProjectsMenuOpen(false)}
                          className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                            isProjectsActive
                              ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-sky-300'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {item.label}
                          <ChevronDown
                            className={`h-3.5 w-3.5 transition-transform duration-200 ${
                              projectsMenuOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </Link>
                      </div>

                      {projectsMenuOpen && (
                        <div className="absolute left-0 top-full pt-1.5 z-50">
                          <div className="w-64 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl py-2.5">
                            <div className="px-2 space-y-0.5">
                              <Link
                                to="/projects?sort=popular"
                                onClick={() => setProjectsMenuOpen(false)}
                                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              >
                                <TrendingUp className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                                ยอดนิยม (Popular)
                              </Link>
                              <Link
                                to="/projects?sort=latest"
                                onClick={() => setProjectsMenuOpen(false)}
                                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              >
                                <Sparkles className="h-4 w-4 text-amber-500" />
                                ผลงานล่าสุด
                              </Link>
                            </div>

                            <div className="my-2 border-t border-slate-100 dark:border-slate-800" />

                            <div className="px-2 space-y-0.5 max-h-72 overflow-y-auto">
                              {sortedCategories.map((cat) => (
                                <Link
                                  key={cat.id}
                                  to={`/projects?category=${cat.id}`}
                                  onClick={() => setProjectsMenuOpen(false)}
                                  className="block rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white truncate transition-colors"
                                >
                                  {cat.name}
                                </Link>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-sky-300'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>

            {/* Account & Options Popover + Theme Toggle + Mobile Toggle */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0" ref={popoverRef}>
              <div className="relative hidden lg:block">
                <button
                  type="button"
                  onClick={() => setPopoverOpen((prev) => !prev)}
                  className="inline-flex min-h-10 items-center gap-1.5 sm:gap-2 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-1.5 pr-2 sm:pl-2 sm:pr-3 py-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors cursor-pointer"
                  aria-expanded={popoverOpen}
                  aria-label="บัญชีและเมนูผู้ใช้"
                >
                  {currentStudent?.avatarUrl ? (
                    <img
                      src={currentStudent.avatarUrl}
                      alt={currentStudent.name}
                      className="h-7 w-7 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#0f294a] to-blue-600 text-xs font-bold text-white">
                      {currentStudent ? getInitials(currentStudent.name) : <User className="h-4 w-4" />}
                    </span>
                  )}
                  <span className="hidden sm:inline max-w-[110px] truncate">
                    {currentStudent ? currentStudent.name : 'บัญชี / เมนู'}
                  </span>
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </button>

                {popoverOpen && (
                  <div className="absolute right-0 mt-2 w-[min(18rem,calc(100vw-1.5rem))] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl py-2 z-50">
                    {/* Student status section */}
                    <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                      {currentStudent ? (
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-sky-200 font-bold text-sm shrink-0 overflow-hidden">
                            {currentStudent.avatarUrl ? (
                              <img src={currentStudent.avatarUrl} alt="" className="h-full w-full object-cover" />
                            ) : (
                              getInitials(currentStudent.name)
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{currentStudent.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {currentStudent.studentCode} · {currentStudent.classroom}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">ผู้ใช้งานทั่วไป</p>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                            เข้าสู่ระบบด้วยรหัสนักศึกษาเพื่อบันทึกดาวและดาวน์โหลดเอกสาร
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setPopoverOpen(false);
                              openAuthModal(null);
                            }}
                            className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                          >
                            <LogIn className="h-3.5 w-3.5" />
                            เข้าสู่ระบบ / ลงทะเบียนนักศึกษา
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Quick profile & starred items */}
                    <div className="py-1.5">
                      <Link
                        to="/profile"
                        className="flex items-center justify-between px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <User className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                          โปรไฟล์ของฉัน
                        </span>
                      </Link>
                      <Link
                        to="/profile?tab=starred"
                        className="flex items-center justify-between px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <Star className="h-4 w-4 text-amber-500" />
                          รายการโปรดที่บันทึกไว้
                        </span>
                        {currentStudent && (
                          <span className="rounded-full bg-amber-100 dark:bg-amber-900/50 px-2 py-0.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                            {currentStudent.starredProjectIds.length}
                          </span>
                        )}
                      </Link>
                    </div>

                    <div className="pb-1.5">
                      <Link to={currentStaff ? "/admin/scanner" : "/staff/login"} onClick={() => setPopoverOpen(false)} className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-slate-500 dark:text-slate-400">
                        <Camera className="h-4 w-4" /> สแกนเอกสาร
                      </Link>
                    </div>
                    {/* Menu switcher */}
                    <div className="border-t border-slate-100 dark:border-slate-800 py-1.5">
                      <p className="px-4 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        สลับเมนูระบบ
                      </p>
                      <Link
                        to={currentStaff ? '/admin' : '/staff/login'}
                        className="flex items-center justify-between px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <ShieldCheck className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                          {currentStaff ? 'เข้าสู่ระบบจัดการเจ้าหน้าที่' : 'เข้าสู่ระบบเจ้าหน้าที่ / อาจารย์'}
                        </span>
                      </Link>
                      {currentStaff && (
                        <div className="mx-4 mt-1 rounded-lg bg-teal-50 dark:bg-teal-950/60 px-2.5 py-1.5 text-[11px] text-teal-800 dark:text-teal-300">
                          ล็อกอินเจ้าหน้าที่: <strong>{currentStaff.name}</strong> ({currentStaff.role})
                        </div>
                      )}
                    </div>

                    {currentStudent && (
                      <div className="border-t border-slate-100 dark:border-slate-800 pt-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            logoutStudent();
                            setPopoverOpen(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          <LogOut className="h-4 w-4" />
                          ออกจากระบบนักศึกษา
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-amber-300 hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors cursor-pointer"
                aria-label={isDark ? 'สลับเป็นโหมดสว่าง' : 'สลับเป็นโหมดมืด'}
                title={isDark ? 'โหมดสว่าง' : 'โหมดมืด'}
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-expanded={mobileMenuOpen}
                aria-label="เปิดเมนูนำทาง"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Right Slide-in Drawer */}
      <div
        className={`fixed inset-0 z-[60] lg:hidden transition-opacity duration-300 ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <div
          className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        />
        <aside
          aria-label="เมนูนำทางมือถือ"
          className={`absolute top-0 right-0 h-full w-[min(20rem,85vw)] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between px-4 h-16 border-b border-slate-200 dark:border-slate-800 shrink-0">
            <span className="text-sm font-extrabold text-slate-900 dark:text-white">เมนูนำทาง</span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="ปิดเมนูนำทาง"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-4">
            {(currentStudent || currentStaff) ? (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 px-4 py-3 border border-slate-200/80 dark:border-slate-700">
                <p className="text-[13px] font-semibold text-slate-500 dark:text-slate-400">
                  เข้าสู่ระบบแล้ว
                </p>
                <p className="text-[17px] font-bold text-slate-900 dark:text-white truncate mt-0.5">
                  {currentStaff ? currentStaff.name : currentStudent?.name}
                </p>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal(null);
                }}
                className="flex w-full min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 px-4 py-2.5 text-[15px] font-semibold text-white cursor-pointer transition-colors"
              >
                <LogIn className="h-4 w-4" /> เข้าสู่ระบบ / ลงทะเบียนนักศึกษา
              </button>
            )}

            <div className="space-y-2">
              {navItems.slice(0, 1).map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-11 items-center gap-3 rounded-xl px-4 py-2.5 text-[15px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-sky-300 transition-colors"
                  >
                    <Icon className="h-4 w-4 text-blue-600 dark:text-sky-400 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
              <Link
                to="/profile?tab=starred"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center gap-3 rounded-xl px-4 py-2.5 text-[15px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors"
              >
                <Star className="h-4 w-4 text-amber-500 shrink-0" />
                <span className="truncate">รายการที่บันทึกไว้</span>
              </Link>
              {navItems.slice(1).map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-11 items-center gap-3 rounded-xl px-4 py-2.5 text-[15px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-sky-300 transition-colors"
                  >
                    <Icon className="h-4 w-4 text-blue-600 dark:text-sky-400 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
              <Link
                to={currentStaff ? '/admin' : '/staff/login'}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center gap-3 rounded-xl px-4 py-2.5 text-[15px] font-semibold text-teal-700 dark:text-teal-300 bg-teal-50/70 dark:bg-teal-950/50 hover:bg-teal-100/80 dark:hover:bg-teal-950/80 transition-colors"
              >
                <ShieldCheck className="h-4 w-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <span className="truncate">ระบบเจ้าหน้าที่</span>
              </Link>
            </div>
          </div>

          {(currentStudent || currentStaff) && (
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 shrink-0">
              <button
                type="button"
                onClick={async () => {
                  setMobileMenuOpen(false);
                  if (currentStudent) await logoutStudent();
                  if (currentStaff) await logoutStaff();
                }}
                className="flex w-full min-h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2.5 text-[15px] font-semibold text-white cursor-pointer transition-colors"
              >
                <LogOut className="h-4 w-4" /> ออกจากระบบ
              </button>
            </div>
          )}
        </aside>
      </div>

      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-center gap-2 lg:hidden">
        {fabOpen && (
          <>
            <Link to={currentStaff ? "/admin/scanner" : "/staff/login"} onClick={() => setFabOpen(false)} aria-label="สแกนเอกสาร" title="สแกนเอกสาร" className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-blue-700 shadow-md"><Camera className="h-5 w-5" /></Link>
            {[
              { to: '/profile', label: 'โปรไฟล์', icon: User },
              { to: '/#stats', label: 'สถิติ', icon: BarChart3 },
              { to: '/about', label: 'เกี่ยวกับเรา', icon: Info },
            ].map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} onClick={() => setFabOpen(false)} aria-label={label} title={label}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-blue-700 shadow-md"><Icon className="h-5 w-5" /></Link>
            ))}
          </>
        )}
        <button type="button" aria-label={fabOpen ? 'ปิดเมนู' : 'เปิดเมนูด่วน'} aria-expanded={fabOpen}
          onClick={() => setFabOpen(v => !v)} className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-700 text-white shadow-lg">
          {fabOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {/* Page Body */}
      <main id="main-content" tabIndex={-1} className="flex-1">
        <AnimatedOutlet />
      </main>

      {/* Footer (3 columns + quick links + college contact) */}
      <footer className="mt-16 rounded-t-3xl sm:rounded-t-[2rem] overflow-hidden border-t border-slate-200 dark:border-slate-800 bg-[#0f294a] dark:bg-slate-900 text-slate-200">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {/* Column 1: Site identity */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center -space-x-2 shrink-0">
                  <MstcLogo className="h-11 w-11 relative z-10" />
                  <DbtLogo className="h-11 w-11" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">ฐานข้อมูลโครงงาน</h2>
                  <p className="text-xs text-sky-200">สาขาเทคโนโลยีธุรกิจดิจิทัล วิทยาลัยเทคนิคแม่สอด</p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                ระบบคลังจัดเก็บ สืบค้น และเผยแพร่ข้อมูลโครงงาน สิ่งประดิษฐ์ และนวัตกรรมดิจิทัลของนักเรียน นักศึกษา
                ระดับ ปวช. และ ปวส. เพื่อการต่อยอดองค์ความรู้ทางวิชาชีพ
              </p>
            </div>

            {/* Column 2: Categories */}
            <div className="hidden md:block">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-amber-400" />
                หมวดหมู่ผลงาน
              </h3>
              <div className="flex flex-col gap-2 text-xs sm:text-sm">
                {categories.slice(0, 4).map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/projects?category=${cat.id}`}
                    className="text-slate-300 hover:text-sky-200 truncate transition-colors"
                  >
                    · {cat.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Column 3: College Contact */}
            <div className="hidden md:block">
              <h3 className="text-sm font-bold text-white mb-4">ติดต่อวิทยาลัยเทคนิคแม่สอด</h3>
              <div className="space-y-3 text-xs sm:text-sm text-slate-300">
                <p className="flex items-start gap-2.5 leading-relaxed">
                  <MapPin className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>หมู่ที่ 10 ถนนสายแม่สอด-แม่ปะใต้ ตำบลแม่ปะ อำเภอแม่สอด จังหวัดตาก 63110</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-teal-400 shrink-0" />
                  <span>โทรศัพท์ / โทรสาร: 055-532-644</span>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} สาขาเทคโนโลยีธุรกิจดิจิทัล วิทยาลัยเทคนิคแม่สอด <span className="block sm:inline">· Digital Business Technology</span></p>
            <p className="w-full sm:w-auto truncate text-center sm:text-left">สร้างโดย นักเรียนระดับชั้น ปวช.3/1 (นาย ซานซาน, นาย ตรีเทพ วังสิงห์, นาย พงษ์)</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

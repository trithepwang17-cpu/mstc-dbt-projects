import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  FolderKanban,
  GraduationCap,
  Home,
  Info,
  Layers,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Phone,
  Search,
  ShieldCheck,
  Star,
  Sun,
  User,
  X,
} from 'lucide-react';
import { DbtLogo, MstcLogo } from './BrandLogos';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { getInitials } from '../utils/helpers';

export const PublicLayout: React.FC = () => {
  const { currentStudent, currentStaff, openAuthModal, logoutStudent, categories } = useApp();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [scrolledHome, setScrolledHome] = useState(false);
  const [dockedQuery, setDockedQuery] = useState('');
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => {
      if (isHome) {
        setScrolledHome(window.scrollY > 240);
      } else {
        setScrolledHome(true);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHome]);

  useEffect(() => {
    setPopoverOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleDockedSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = dockedQuery.trim();
    navigate(q ? `/projects?q=${encodeURIComponent(q)}` : '/projects');
  };

  const navItems = [
    { to: '/', label: 'หน้าหลัก', icon: Home, end: true },
    { to: '/projects', label: 'ผลงานทั้งหมด', icon: FolderKanban, end: false },
    { to: '/projects?view=categories', label: 'หมวดหมู่', icon: Layers, end: false, isCategory: true },
    { to: '/profile', label: 'โปรไฟล์', icon: User, end: false },
    { to: '/about', label: 'เกี่ยวกับเรา', icon: Info, end: false },
  ];

  const isCategoryRouteActive = location.pathname === '/projects' && location.search.includes('view=categories');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 dark:border-slate-800/80 dark:bg-slate-900/95 backdrop-blur-md shadow-2xs">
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
                <p className="text-[11px] sm:text-xs font-medium text-slate-600 dark:text-slate-400 truncate">
                  สาขาเทคโนโลยีธุรกิจดิจิทัล · วิทยาลัยเทคนิคแม่สอด
                </p>
              </div>
            </Link>

            {/* Docked Search (appears automatically on scroll on Home or on inner pages) */}
            <div
              className={`hidden md:block flex-1 max-w-xs lg:max-w-sm transition-all duration-300 ${
                scrolledHome ? 'opacity-100 translate-y-0' : 'opacity-0 pointer-events-none -translate-y-2 w-0 max-w-0 overflow-hidden'
              }`}
            >
              <form onSubmit={handleDockedSearchSubmit} className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={dockedQuery}
                  onChange={(e) => setDockedQuery(e.target.value)}
                  placeholder="ค้นหาโครงงาน รหัส ผู้จัดทำ..."
                  className="w-full rounded-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-9 pr-4 py-1.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 outline-hidden"
                />
              </form>
            </div>

            {/* Desktop Main Nav */}
            <nav className="hidden lg:flex items-center gap-1" aria-label="เมนูหลัก">
              {navItems.map((item) => {
                if (item.isCategory) {
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                        isCategoryRouteActive
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-sky-300'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                }
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) => {
                      const active = isActive && !(item.to === '/projects' && isCategoryRouteActive);
                      return `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-sky-300'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`;
                    }}
                  >
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>

            {/* Account & Options Popover + Theme Toggle + Mobile Toggle */}
            <div className="flex items-center gap-2 shrink-0" ref={popoverRef}>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setPopoverOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-2 pr-3 py-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors cursor-pointer"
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
                  <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl py-2 z-50">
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
                className="lg:hidden inline-flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="เปิดเมนูนำทาง"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Menu Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 py-3 space-y-3">
              <form onSubmit={handleDockedSearchSubmit} className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={dockedQuery}
                  onChange={(e) => setDockedQuery(e.target.value)}
                  placeholder="ค้นหาชื่อผลงาน ผู้จัดทำ รหัสโครงงาน..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-9 pr-4 py-2 text-sm text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600 outline-hidden"
                />
              </form>
              <div className="grid grid-cols-2 gap-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-sky-300"
                    >
                      <Icon className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                      {item.label}
                    </Link>
                  );
                })}
                <Link
                  to={currentStaff ? '/admin' : '/staff/login'}
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-teal-700 dark:text-teal-300 bg-teal-50/70 dark:bg-teal-950/50"
                >
                  <ShieldCheck className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  ระบบเจ้าหน้าที่
                </Link>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Page Body */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer (3 columns + quick links + college contact) */}
      <footer className="mt-16 border-t border-slate-200 dark:border-slate-800 bg-[#0f294a] dark:bg-slate-900 text-slate-200">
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

            {/* Column 2: Quick Links & Categories */}
            <div>
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-amber-400" />
                เมนูลัดและหมวดหมู่ผลงาน
              </h3>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:text-sm">
                <Link to="/" className="text-slate-300 hover:text-white transition-colors">หน้าหลัก</Link>
                <Link to="/projects" className="text-slate-300 hover:text-white transition-colors">ผลงานทั้งหมด</Link>
                <Link to="/projects?view=categories" className="text-slate-300 hover:text-white transition-colors">หมวดหมู่ผลงาน</Link>
                <Link to="/profile" className="text-slate-300 hover:text-white transition-colors">โปรไฟล์ของฉัน</Link>
                <Link to="/about" className="text-slate-300 hover:text-white transition-colors">เกี่ยวกับเรา</Link>
                <Link to="/staff/login" className="text-sky-300 hover:text-white transition-colors">เข้าสู่ระบบเจ้าหน้าที่</Link>
                {categories.slice(0, 4).map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/projects?category=${cat.id}`}
                    className="text-slate-400 hover:text-sky-200 truncate col-span-2 transition-colors"
                  >
                    · {cat.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Column 3: College Contact */}
            <div>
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
            <p>© {new Date().getFullYear()} สาขาเทคโนโลยีธุรกิจดิจิทัล วิทยาลัยเทคนิคแม่สอด · Digital Business Technology</p>
            <p>พัฒนาโดย นักเรียนระดับชั้น ปวช.3/1 (นาย พงษ์, นาย ตรีเทพ วังสิงห์, นาย ซานซาน)</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

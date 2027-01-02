import { AnimatedOutlet } from './AnimatedOutlet';
import React, { useState } from 'react';
import { Link, NavLink, Navigate, useNavigate } from 'react-router-dom';
import {
  Camera,
  CheckSquare,
  ExternalLink,
  FolderKanban,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PlusCircle,
  ShieldCheck,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { DbtLogo, MstcLogo } from './BrandLogos';

export const AdminLayout: React.FC = () => {
  const { currentStaff, logoutStaff, projects } = useApp();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);

  if (!currentStaff) {
    return <Navigate to="/staff/login" replace />;
  }

  const pendingCount = projects.filter((p) => p.status === 'pending').length;

  const navItems = [
    { to: '/profile?type=staff', label: 'โปรไฟล์ของฉัน', icon: User, end: true },
    { to: '/admin/scanner', label: 'สแกนเอกสาร', icon: Camera, end: true },
    { to: '/admin', label: 'แดชบอร์ดภาพรวม', icon: LayoutDashboard, end: true },
    { to: '/admin/projects', label: 'จัดการโครงงาน', icon: FolderKanban, end: true },
    { to: '/admin/projects/new', label: 'เพิ่มโครงงานใหม่', icon: PlusCircle, end: true },
    { to: '/admin/review', label: 'ตรวจสอบและอนุมัติ', icon: CheckSquare, badge: pendingCount, end: true },
    { to: '/admin/taxonomy', label: 'หมวดหมู่และแผนกวิชา', icon: Layers, end: true },
  ];

  const handleLogout = () => {
    logoutStaff();
    navigate('/staff/login');
  };

  return (
    <div className="min-h-screen flex bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#0f294a] text-white flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
          <Link to="/admin" className="flex items-center gap-2.5">
            <div className="flex items-center -space-x-2">
              <MstcLogo className="h-9 w-9 relative z-10" />
              <DbtLogo className="h-9 w-9" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-extrabold">ระบบจัดการหลังบ้าน</p>
              <p className="text-[11px] text-sky-200">DBT · วิทยาลัยเทคนิคแม่สอด</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-white/80 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Staff info card */}
        <div className="mx-4 mt-4 rounded-2xl bg-white/10 border border-white/15 p-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <ShieldCheck className="h-4 w-4" />
            {currentStaff.roleLabel} ({currentStaff.role})
          </div>
          <p className="mt-1 text-sm font-bold text-white truncate">{currentStaff.name}</p>
          <p className="text-[11px] text-sky-200 truncate">{currentStaff.position}</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-extrabold text-slate-950">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom actions */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4" />}
            {isDark ? 'สลับเป็นโหมดสว่าง' : 'สลับเป็นโหมดมืด'}
          </button>
          <Link
            to="/"
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            ไปยังหน้าเว็บไซต์สาธารณะ
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/15 hover:bg-rose-500/25 py-2.5 text-xs sm:text-sm font-semibold text-rose-200 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            ออกจากระบบเจ้าหน้าที่
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 sm:px-6 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            aria-label="เปิดเมนูจัดการ"
          >
            <Menu className="h-4 w-4" />
            เมนูจัดการ
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{currentStaff.name}</span>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-amber-300 cursor-pointer"
              aria-label={isDark ? 'สลับเป็นโหมดสว่าง' : 'สลับเป็นโหมดมืด'}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <AnimatedOutlet />
        </main>

        {/* Mobile Floating Action Button */}
        <div className="fixed bottom-5 right-5 z-50 flex flex-col items-center gap-2 lg:hidden">
          {fabOpen && (
            <>
              {[
                { to: '/admin/scanner', label: 'สแกนเอกสาร', icon: Camera },
                { to: '/admin/projects/new', label: 'เพิ่มโครงงานใหม่', icon: PlusCircle },
                { to: '/admin/projects', label: 'จัดการโครงงาน', icon: FolderKanban },
                { to: '/admin', label: 'แดชบอร์ดภาพรวม', icon: LayoutDashboard },
                { to: '/', label: 'หน้าเว็บไซต์สาธารณะ', icon: ExternalLink },
              ].map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setFabOpen(false)}
                  aria-label={label}
                  title={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-slate-800 text-blue-700 dark:text-sky-300 shadow-md border border-slate-200 dark:border-slate-700"
                >
                  <Icon className="h-5 w-5" />
                </Link>
              ))}
            </>
          )}
          <button
            type="button"
            aria-label={fabOpen ? 'ปิดเมนูด่วน' : 'เปิดเมนูด่วน'}
            aria-expanded={fabOpen}
            onClick={() => setFabOpen((v) => !v)}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-700 hover:bg-blue-800 text-white shadow-lg cursor-pointer transition-colors"
          >
            {fabOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>
    </div>
  );
};

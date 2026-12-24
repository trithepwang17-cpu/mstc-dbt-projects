import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, GraduationCap, KeyRound, Lock, UserCheck, UserPlus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EducationLevel } from '../types';

const PasswordVisibilityButton: React.FC<{ visible: boolean; setVisible: (value: boolean) => void }> = ({ visible, setVisible }) => (
  <button
    type="button"
    aria-label="กดค้างเพื่อดูรหัสผ่าน"
    className="absolute right-1 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 touch-none select-none"
    onPointerDown={(e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      setVisible(true);
    }}
    onPointerUp={() => setVisible(false)}
    onPointerCancel={() => setVisible(false)}
    onLostPointerCapture={() => setVisible(false)}
    onBlur={() => setVisible(false)}
    onKeyDown={(e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setVisible(true);
      }
    }}
    onKeyUp={(e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setVisible(false);
      }
    }}
  >
    {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
  </button>
);

export const AuthGateModal: React.FC = () => {
  const { authModalOpen, closeAuthModal, pendingAction, loginStudent, registerStudent } = useApp();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [studentCode, setStudentCode] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [name, setName] = useState('');
  const [level, setLevel] = useState<EducationLevel>('ปวช.');
  const [classroom, setClassroom] = useState('ปวช.3/1');
  const [error, setError] = useState('');

  useEffect(() => {
    setPasswordVisible(false);
  }, [authModalOpen, tab]);

  useEffect(() => {
    const hide = () => setPasswordVisible(false);
    window.addEventListener('blur', hide);
    return () => window.removeEventListener('blur', hide);
  }, []);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!authModalOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAuthModal();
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
      previousFocusRef.current?.focus();
    };
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  const actionContextMessage = (() => {
    if (!pendingAction) return 'เข้าสู่ระบบนักศึกษาเพื่อใช้งานฟีเจอร์ส่วนตัวและบันทึกรายการโปรด';
    switch (pendingAction.type) {
      case 'star':
        return 'กรุณาเข้าสู่ระบบด้วยรหัสนักศึกษาเพื่อบันทึกผลงานลงในรายการดาวของคุณ';
      case 'follow':
        return `กรุณาเข้าสู่ระบบนักศึกษาเพื่อติดตาม ${pendingAction.authorName} และดูช่องทางติดต่อ`;
      case 'download':
        return `กรุณาเข้าสู่ระบบนักศึกษาเพื่อดาวน์โหลดไฟล์ "${pendingAction.fileName}"`;
      case 'profile':
        return 'กรุณาเข้าสู่ระบบนักศึกษาเพื่อเข้าถึงหน้าโปรไฟล์ของฉัน';
      default:
        return 'กรุณาเข้าสู่ระบบนักศึกษาเพื่อดำเนินการต่อ';
    }
  })();

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await loginStudent(studentCode, password);
    if (!res.ok) setError(res.error ?? 'เข้าสู่ระบบไม่สำเร็จ');
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await registerStudent({ studentCode, password, name, level, classroom });
    if (!res.ok) setError(res.error ?? 'ลงทะเบียนไม่สำเร็จ');
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto overflow-x-hidden bg-slate-950/60 backdrop-blur-xs p-4"
      onClick={closeAuthModal}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="ยืนยันตัวตนนักศึกษา"
        onClick={(e) => e.stopPropagation()}
        className="relative my-auto flex max-h-[90dvh] w-full max-w-md min-w-0 flex-col rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden"
      >
        {/* Top banner */}
        <div className="relative shrink-0 bg-gradient-to-r from-[#0f294a] to-[#1e40af] px-4 sm:px-6 py-4 sm:py-5 pr-14 text-white">
          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeAuthModal}
            className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full text-white/90 hover:bg-white/15 hover:text-white focus:outline-hidden focus:ring-2 focus:ring-white/60 transition-colors cursor-pointer"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2 text-sky-200 text-xs font-semibold uppercase tracking-wider mb-1">
            <Lock className="h-4 w-4 shrink-0" />
            <span className="truncate">Student Auth Gate</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold leading-snug">ยืนยันตัวตนนักศึกษา</h2>
          <p className="mt-1 text-xs sm:text-sm text-sky-100 leading-relaxed break-words">{actionContextMessage}</p>
        </div>

        {/* Tabs */}
        <div className="shrink-0 grid grid-cols-2 min-w-0 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError('');
            }}
            className={`flex min-h-11 min-w-0 items-center justify-center gap-1.5 sm:gap-2 px-2 py-3 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              tab === 'login'
                ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-sky-400 border-b-2 border-blue-700 dark:border-sky-400'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <UserCheck className="h-4 w-4 shrink-0" />
            <span className="truncate">เข้าสู่ระบบ</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setError('');
            }}
            className={`flex min-h-11 min-w-0 items-center justify-center gap-1.5 sm:gap-2 px-2 py-3 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              tab === 'register'
                ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-sky-400 border-b-2 border-blue-700 dark:border-sky-400'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <UserPlus className="h-4 w-4 shrink-0" />
            <span className="truncate">ลงทะเบียนใหม่</span>
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
          {error && (
            <div className="mb-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-3.5 py-2.5 text-xs sm:text-sm text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label htmlFor="auth-login-student-code" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  รหัสนักศึกษา (ไม่ต้องใช้อีเมล)
                </label>
                <div className="relative">
                  <GraduationCap className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="auth-login-student-code"
                    name="studentCode"
                    type="text"
                    autoComplete="username"
                    required
                    value={studentCode}
                    onChange={(e) => setStudentCode(e.target.value)}
                    placeholder="เช่น 6720204001"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 pl-10 pr-3.5 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 outline-hidden"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="auth-login-password" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">รหัสผ่าน</label>
                <div className="relative">
                  <KeyRound className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="auth-login-password"
                    name="password"
                    type={passwordVisible ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="กรอกรหัสผ่านของคุณ"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 pl-10 pr-11 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 outline-hidden"
                  />
                  <PasswordVisibilityButton visible={passwordVisible} setVisible={setPasswordVisible} />
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-11 rounded-xl bg-blue-700 hover:bg-blue-800 focus:outline-hidden focus:ring-2 focus:ring-blue-400 text-white font-semibold py-2.5 text-sm shadow-sm transition-colors cursor-pointer"
              >
                เข้าสู่ระบบและดำเนินการต่อ
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label htmlFor="auth-register-student-code" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">รหัสนักศึกษา *</label>
                <input
                  id="auth-register-student-code"
                  name="studentCode"
                  type="text"
                  autoComplete="username"
                  required
                  value={studentCode}
                  onChange={(e) => setStudentCode(e.target.value)}
                  placeholder="เช่น 6720204099"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 outline-hidden"
                />
              </div>
              <div>
                <label htmlFor="auth-register-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">ชื่อ - นามสกุล *</label>
                <input
                  id="auth-register-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="เช่น นาย ภูมิใจ รักเรียน"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 outline-hidden"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                <div className="min-w-0">
                  <label htmlFor="auth-register-level" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">ระดับชั้น</label>
                  <select
                    id="auth-register-level"
                    name="level"
                    value={level}
                    onChange={(e) => {
                      const val = e.target.value as EducationLevel;
                      setLevel(val);
                      setClassroom(val === 'ปวช.' ? 'ปวช.3/1' : 'ปวส.2/1');
                    }}
                    className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-blue-600 outline-hidden"
                  >
                    <option value="ปวช.">ปวช.</option>
                    <option value="ปวส.">ปวส.</option>
                  </select>
                </div>
                <div className="min-w-0">
                  <label htmlFor="auth-register-classroom" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">ห้องเรียน</label>
                  <input
                    id="auth-register-classroom"
                    name="classroom"
                    type="text"
                    required
                    value={classroom}
                    onChange={(e) => setClassroom(e.target.value)}
                    placeholder="เช่น ปวช.3/1"
                    className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2 text-sm focus:border-blue-600 outline-hidden"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="auth-register-password" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">ตั้งรหัสผ่าน *</label>
                <div className="relative">
                  <input
                  id="auth-register-password"
                  name="password"
                  type={passwordVisible ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="อย่างน้อย 4 ตัวอักษร"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 pl-3.5 pr-11 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 outline-hidden"
                />
                  <PasswordVisibilityButton visible={passwordVisible} setVisible={setPasswordVisible} />
                </div>
              </div>
              <button
                type="submit"
                className="w-full min-h-11 rounded-xl bg-teal-600 hover:bg-teal-700 focus:outline-hidden focus:ring-2 focus:ring-teal-400 text-white font-semibold py-2.5 text-sm shadow-sm transition-colors cursor-pointer"
              >
                ลงทะเบียนและดำเนินการต่อทันที
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

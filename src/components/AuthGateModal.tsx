import React, { useState } from 'react';
import { GraduationCap, KeyRound, Lock, UserCheck, UserPlus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EducationLevel } from '../types';

export const AuthGateModal: React.FC = () => {
  const { authModalOpen, closeAuthModal, pendingAction, loginStudent, registerStudent } = useApp();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [studentCode, setStudentCode] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [level, setLevel] = useState<EducationLevel>('ปวช.');
  const [classroom, setClassroom] = useState('ปวช.3/1');
  const [error, setError] = useState('');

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
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="ยืนยันตัวตนนักศึกษา"
        className="relative w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden"
      >
        {/* Top banner */}
        <div className="bg-gradient-to-r from-[#0f294a] to-[#1e40af] px-6 py-5 text-white">
          <button
            type="button"
            onClick={closeAuthModal}
            className="absolute top-4 right-4 rounded-full p-1.5 text-white/80 hover:bg-white/15 hover:text-white transition-colors"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2.5 text-sky-200 text-xs font-semibold uppercase tracking-wider mb-1">
            <Lock className="h-4 w-4" />
            Student Auth Gate
          </div>
          <h2 className="text-lg font-bold leading-snug">ยืนยันตัวตนนักศึกษา</h2>
          <p className="mt-1 text-xs sm:text-sm text-sky-100 leading-relaxed">{actionContextMessage}</p>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError('');
            }}
            className={`flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-colors ${
              tab === 'login'
                ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-sky-400 border-b-2 border-blue-700 dark:border-sky-400'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <UserCheck className="h-4 w-4" />
            เข้าสู่ระบบ
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setError('');
            }}
            className={`flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-colors ${
              tab === 'register'
                ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-sky-400 border-b-2 border-blue-700 dark:border-sky-400'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <UserPlus className="h-4 w-4" />
            ลงทะเบียนใหม่
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-3.5 py-2.5 text-xs sm:text-sm text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  รหัสนักศึกษา (ไม่ต้องใช้อีเมล)
                </label>
                <div className="relative">
                  <GraduationCap className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={studentCode}
                    onChange={(e) => setStudentCode(e.target.value)}
                    placeholder="เช่น 6720204001"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 pl-10 pr-3.5 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 outline-hidden"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">รหัสผ่าน</label>
                <div className="relative">
                  <KeyRound className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="กรอกรหัสผ่านของคุณ"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 pl-10 pr-3.5 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 outline-hidden"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2.5 text-sm shadow-sm transition-colors cursor-pointer"
              >
                เข้าสู่ระบบและดำเนินการต่อ
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">รหัสนักศึกษา *</label>
                <input
                  type="text"
                  required
                  value={studentCode}
                  onChange={(e) => setStudentCode(e.target.value)}
                  placeholder="เช่น 6720204099"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">ชื่อ - นามสกุล *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="เช่น นาย ภูมิใจ รักเรียน"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 outline-hidden"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">ระดับชั้น</label>
                  <select
                    value={level}
                    onChange={(e) => {
                      const val = e.target.value as EducationLevel;
                      setLevel(val);
                      setClassroom(val === 'ปวช.' ? 'ปวช.3/1' : 'ปวส.2/1');
                    }}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-blue-600 outline-hidden"
                  >
                    <option value="ปวช.">ปวช.</option>
                    <option value="ปวส.">ปวส.</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">ห้องเรียน</label>
                  <input
                    type="text"
                    required
                    value={classroom}
                    onChange={(e) => setClassroom(e.target.value)}
                    placeholder="เช่น ปวช.3/1"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2 text-sm focus:border-blue-600 outline-hidden"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">ตั้งรหัสผ่าน *</label>
                <input
                  type="password"
                  required
                  minLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="อย่างน้อย 4 ตัวอักษร"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 outline-hidden"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2.5 text-sm shadow-sm transition-colors cursor-pointer"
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

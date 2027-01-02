import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, Lock, ShieldCheck, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DbtLogo, MstcLogo } from '../components/BrandLogos';

export const StaffLoginPage: React.FC = () => {
  const { currentStaff, loginStaff } = useApp();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (currentStaff) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await loginStaff(username, password);
    if (res.ok) {
      navigate('/admin');
    } else {
      setError(res.error ?? 'เข้าสู่ระบบไม่สำเร็จ');
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:py-16">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-700 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        กลับหน้าหลัก
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-[#0f294a] to-[#0f766e] px-6 py-7 text-white">
          <div className="flex items-center gap-2.5 mb-3">
            <MstcLogo className="h-10 w-10" />
            <DbtLogo className="h-10 w-10" />
          </div>
          <div className="inline-flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-teal-200">
            <ShieldCheck className="h-4 w-4" />
            Staff & Admin Portal
          </div>
          <h1 className="text-[28px] sm:text-[34px] font-extrabold mt-2 leading-tight">เข้าสู่ระบบเจ้าหน้าที่</h1>
          <p className="text-[15px] text-sky-100 mt-1">
            สำหรับอาจารย์ คณะกรรมการตรวจสอบ และผู้ดูแลระบบฐานข้อมูลโครงงาน
          </p>
        </div>

        <div className="p-4 sm:p-8 space-y-6">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-[15px] text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="staff-login-username" className="block text-[13px] font-bold text-slate-700 mb-2">ชื่อบัญชีเจ้าหน้าที่</label>
              <div className="relative">
                <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="staff-login-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="กรอกชื่อบัญชีเจ้าหน้าที่"
                  className="w-full min-h-11 rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-[15px] focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-hidden"
                />
              </div>
            </div>

            <div>
              <label htmlFor="staff-login-password" className="block text-[13px] font-bold text-slate-700 mb-2">รหัสผ่าน</label>
              <div className="relative">
                <KeyRound className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="staff-login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่านเจ้าหน้าที่"
                  className="w-full min-h-11 rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-[15px] focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-hidden"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-11 rounded-xl bg-[#0f294a] hover:bg-blue-900 py-3 text-[15px] font-bold text-white shadow-sm transition-colors cursor-pointer"
            >
              เข้าสู่ระบบจัดการหลังบ้าน
            </button>
          </form>

          <p className="text-center text-[13px] text-slate-500 flex items-center justify-center gap-2 pt-1">
            <Lock className="h-3.5 w-3.5 text-slate-400" />
            เฉพาะอาจารย์ คณะกรรมการตรวจสอบ และผู้ดูแลระบบที่ได้รับสิทธิ์เท่านั้น
          </p>
        </div>
      </div>
    </div>
  );
};

import { formStyles } from '../utils/formStyles';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Camera,
  FolderCheck,
  GraduationCap,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  Save,
  Star,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProjectCard } from '../components/ProjectCard';
import { formatThaiDate, getInitials } from '../utils/helpers';
import { EducationLevel } from '../types';

type ProfileTab = 'edit' | 'starred' | 'coauthored' | 'password';

export const MyProfilePage: React.FC = () => {
  const {
    currentStudent,
    currentStaff,
    projects,
    authors,
    openAuthModal,
    logoutStudent,
    updateStudentProfile,
    changeStudentPassword,
    handleStarProject,
    showToast,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as ProfileTab) || 'edit';
  const [activeTab, setActiveTab] = useState<ProfileTab>(
    ['edit', 'starred', 'coauthored', 'password'].includes(initialTab) ? initialTab : 'edit'
  );

  useEffect(() => {
    const t = searchParams.get('tab') as ProfileTab | null;
    if (t && ['edit', 'starred', 'coauthored', 'password'].includes(t)) {
      setActiveTab(t);
    }
  }, [searchParams]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [level, setLevel] = useState<EducationLevel>('ปวช.');
  const [classroom, setClassroom] = useState('');
  const [bio, setBio] = useState('');
  const [facebook, setFacebook] = useState('');
  const [line, setLine] = useState('');
  const [github, setGithub] = useState('');
  const [portfolio, setPortfolio] = useState('');

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passError, setPassError] = useState('');

  useEffect(() => {
    if (currentStudent) {
      setName(currentStudent.name);
      setLevel(currentStudent.level);
      setClassroom(currentStudent.classroom);
      setBio(currentStudent.bio);
      setFacebook(currentStudent.contacts.facebook ?? '');
      setLine(currentStudent.contacts.line ?? '');
      setGithub(currentStudent.contacts.github ?? '');
      setPortfolio(currentStudent.contacts.portfolio ?? '');
    }
  }, [currentStudent]);

  const starredProjects = useMemo(() => {
    if (!currentStudent) return [];
    return projects.filter(
      (p) => p.status === 'published' && currentStudent.starredProjectIds.includes(p.id)
    );
  }, [currentStudent, projects]);

  const coauthoredProjects = useMemo(() => {
    if (!currentStudent) return [];
    const matchedAuthor = authors.find(
      (a) => a.id === currentStudent.linkedAuthorId || a.studentCode === currentStudent.studentCode
    );
    if (!matchedAuthor) return [];
    return projects.filter((p) => p.authorIds.includes(matchedAuthor.id));
  }, [currentStudent, authors, projects]);

  const switchTab = (tab: ProfileTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  if (currentStaff && (!currentStudent || searchParams.get('type') === 'staff')) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:py-16">
        <section className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0f294a] to-teal-600 text-xl font-bold text-white">
              {getInitials(currentStaff.name)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-teal-700 dark:text-teal-300">โปรไฟล์อาจารย์ / เจ้าหน้าที่</p>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white break-words">{currentStaff.name}</h1>
            </div>
          </div>
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-4">
              <dt className="text-xs text-slate-500 dark:text-slate-400">บทบาท</dt>
              <dd className="mt-1 font-semibold text-slate-900 dark:text-white">{currentStaff.roleLabel}</dd>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-4">
              <dt className="text-xs text-slate-500 dark:text-slate-400">ตำแหน่ง</dt>
              <dd className="mt-1 font-semibold text-slate-900 dark:text-white">{currentStaff.position || 'ยังไม่ระบุ'}</dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-3">
            <Link to="/admin" className="inline-flex items-center rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-800">
              ไปยังระบบเจ้าหน้าที่
            </Link>
            {currentStudent && <Link to="/profile?type=student" className="text-sm font-semibold text-blue-700 dark:text-sky-300">ดูโปรไฟล์นักศึกษา</Link>}
          </div>
        </section>
      </div>
    );
  }

  if (!currentStudent) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-700">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">โปรไฟล์ของฉัน</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            กรุณาเข้าสู่ระบบหรือลงทะเบียนด้วย <strong>รหัสนักศึกษาและรหัสผ่าน</strong> (ไม่ต้องใช้อีเมล)
            เพื่อจัดการรูปโปรไฟล์ ข้อมูลส่วนตัว ดูรายการผลงานที่บันทึกไว้ และติดตามผลงานที่ร่วมจัดทำ
          </p>
          <button
            type="button"
            onClick={() => openAuthModal({ type: 'profile' })}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            เข้าสู่ระบบ / ลงทะเบียนนักศึกษา
          </button>
          <div>
            <Link to="/staff/login" className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300">
              <LogIn className="h-4 w-4" /> เข้าสู่ระบบอาจารย์ / เจ้าหน้าที่
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('ขนาดรูปภาพต้องไม่เกิน 2 MB', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateStudentProfile({ avatarUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateStudentProfile({
      name: name.trim(),
      level,
      classroom: classroom.trim(),
      bio: bio.trim(),
      contacts: {
        facebook: facebook.trim() || undefined,
        line: line.trim() || undefined,
        github: github.trim() || undefined,
        portfolio: portfolio.trim() || undefined,
      },
    });
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    if (newPassword !== confirmPassword) {
      setPassError('รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }
    const res = await changeStudentPassword(oldPassword, newPassword);
    if (!res.ok) {
      setPassError(res.error ?? 'เปลี่ยนรหัสผ่านไม่สำเร็จ');
    } else {
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-5 sm:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
        {/* Left Column: Avatar Upload, Student ID, Class/Department, Joined Date */}
        <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-2xs space-y-5 sm:space-y-6">
          <div className="flex flex-col items-center text-center">
            <div className="relative group">
              <div className="h-28 w-28 rounded-full overflow-hidden border-4 border-blue-100 bg-gradient-to-br from-[#0f294a] to-blue-600 flex items-center justify-center text-2xl font-extrabold text-white shadow-md">
                {currentStudent.avatarUrl ? (
                  <img src={currentStudent.avatarUrl} alt={currentStudent.name} className="h-full w-full object-cover" />
                ) : (
                  getInitials(currentStudent.name)
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-blue-700 text-white shadow-md hover:bg-blue-800 transition-colors cursor-pointer"
                title="อัปโหลดรูปโปรไฟล์"
              >
                <Camera className="h-4 w-4" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </div>

            {currentStudent.avatarUrl && (
              <button
                type="button"
                onClick={() => updateStudentProfile({ avatarUrl: undefined })}
                className="mt-2 inline-flex items-center gap-1 text-xs text-rose-600 hover:underline cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                ลบรูปโปรไฟล์
              </button>
            )}

            <h1 className="mt-3 text-xl font-extrabold text-slate-900">{currentStudent.name}</h1>
            <p className="mt-1 rounded-full bg-blue-50 border border-blue-200 px-3 py-0.5 text-xs font-mono font-bold text-blue-700">
              รหัสนักศึกษา: {currentStudent.studentCode}
            </p>
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-5 text-sm">
            <div className="flex items-start gap-3">
              <GraduationCap className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500">ระดับชั้น / สาขา</p>
                <p className="font-semibold text-slate-800">
                  {currentStudent.classroom} ({currentStudent.level}) · {currentStudent.department}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Calendar className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500">วันที่เป็นสมาชิก</p>
                <p className="font-semibold text-slate-800">{formatThaiDate(currentStudent.joinedAt)}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4 text-center">
            <div className="rounded-xl bg-amber-50 p-3">
              <p className="text-xl font-extrabold text-amber-700">{starredProjects.length}</p>
              <p className="text-xs text-amber-900">บันทึกดาว</p>
            </div>
            <div className="rounded-xl bg-teal-50 p-3">
              <p className="text-xl font-extrabold text-teal-700">{coauthoredProjects.length}</p>
              <p className="text-xs text-teal-900">ผลงานที่ร่วมจัดทำ</p>
            </div>
          </div>

          <button
            type="button"
            onClick={logoutStudent}
            className="hidden lg:inline-flex w-full min-h-11 items-center justify-center gap-2 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/40 py-2.5 text-sm font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/70 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            ออกจากระบบ
          </button>
        </aside>

        {/* Right Column: Tabs */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden">
          <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50">
            {[
              { id: 'edit', label: 'แก้ไขข้อมูลส่วนตัว', icon: User },
              { id: 'starred', label: `ผลงานที่บันทึกไว้ (${starredProjects.length})`, icon: Star },
              { id: 'coauthored', label: `ผลงานที่ร่วมจัดทำ (${coauthoredProjects.length})`, icon: FolderCheck },
              { id: 'password', label: 'เปลี่ยนรหัสผ่าน', icon: KeyRound },
            ].map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => switchTab(t.id as ProfileTab)}
                  className={`shrink-0 whitespace-nowrap min-h-11 inline-flex items-center gap-2 px-4 sm:px-5 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-blue-700 dark:border-sky-400 bg-white dark:bg-slate-900 text-blue-700 dark:text-sky-400'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="p-4 sm:p-6">
            {activeTab === 'edit' && (
              <form onSubmit={handleProfileSave} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="profile-name" className="block text-xs font-bold text-slate-700 mb-1.5">ชื่อ - นามสกุล</label>
                    <input
                      id="profile-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-hidden"
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-level" className="block text-xs font-bold text-slate-700 mb-1.5">ระดับชั้น</label>
                    <select
                      id="profile-level"
                      name="level"
                      value={level}
                      onChange={(e) => setLevel(e.target.value as EducationLevel)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-blue-600 outline-hidden"
                    >
                      <option value="ปวช.">ปวช.</option>
                      <option value="ปวส.">ปวส.</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="profile-classroom" className="block text-xs font-bold text-slate-700 mb-1.5">ห้องเรียน</label>
                    <input
                      id="profile-classroom"
                      name="classroom"
                      type="text"
                      required
                      value={classroom}
                      onChange={(e) => setClassroom(e.target.value)}
                      className={formStyles.inputRegular}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="profile-bio" className="block text-xs font-bold text-slate-700 mb-1.5">แนะนำตัว / ความสนใจ</label>
                    <textarea
                      id="profile-bio"
                      name="bio"
                      rows={3}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-hidden"
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-facebook" className="block text-xs font-bold text-slate-700 mb-1.5">Facebook</label>
                    <input
                      id="profile-facebook"
                      name="facebook"
                      type="text"
                      value={facebook}
                      onChange={(e) => setFacebook(e.target.value)}
                      placeholder="เช่น facebook.com/username"
                      className={formStyles.inputCompact}
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-line" className="block text-xs font-bold text-slate-700 mb-1.5">LINE ID</label>
                    <input
                      id="profile-line"
                      name="line"
                      type="text"
                      value={line}
                      onChange={(e) => setLine(e.target.value)}
                      placeholder="เช่น @line_id"
                      className={formStyles.inputCompact}
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-github" className="block text-xs font-bold text-slate-700 mb-1.5">GitHub</label>
                    <input
                      id="profile-github"
                      name="github"
                      type="text"
                      value={github}
                      onChange={(e) => setGithub(e.target.value)}
                      placeholder="เช่น github.com/username"
                      className={formStyles.inputCompact}
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-portfolio" className="block text-xs font-bold text-slate-700 mb-1.5">ลิงก์พอร์ตโฟลิโอ</label>
                    <input
                      id="profile-portfolio"
                      name="portfolio"
                      type="url"
                      autoComplete="url"
                      value={portfolio}
                      onChange={(e) => setPortfolio(e.target.value)}
                      placeholder="https://..."
                      className={formStyles.inputCompact}
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 focus:outline-hidden focus:ring-2 focus:ring-blue-400 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-colors cursor-pointer"
                  >
                    <Save className="h-4 w-4" />
                    บันทึกการเปลี่ยนแปลง
                  </button>
                </div>
              </form>
            )}

            {activeTab === 'starred' && (
              <div className="space-y-4">
                {starredProjects.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center">
                    <Star className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-700">ยังไม่มีผลงานที่บันทึกไว้</p>
                    <p className="text-xs text-slate-500 mt-1">
                      กดไอคอนรูปดาวบนการ์ดโครงงานเพื่อเก็บไว้ศึกษาภายหลัง
                    </p>
                    <Link
                      to="/projects"
                      className="mt-4 inline-block rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white"
                    >
                      สำรวจคลังผลงาน
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                    {starredProjects.map((proj) => (
                      <div key={proj.id} className="space-y-2">
                        <ProjectCard project={proj} compact />
                        <button
                          type="button"
                          onClick={() => handleStarProject(proj.id)}
                          className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                        >
                          นำออกจากรายการบันทึก
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'coauthored' && (
              <div className="space-y-4">
                {coauthoredProjects.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center">
                    <FolderCheck className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-700">ยังไม่มีรายการผลงานที่ร่วมจัดทำเชื่อมโยงกับรหัสนักศึกษานี้</p>
                    <p className="text-xs text-slate-500 mt-1">
                      เมื่ออาจารย์หรือเจ้าหน้าที่เพิ่มชื่อคุณในโครงงาน รายการจะปรากฏที่นี่โดยอัตโนมัติ
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                    {coauthoredProjects.map((proj) => (
                      <ProjectCard key={proj.id} project={proj} compact />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'password' && (
              <form onSubmit={handlePasswordSubmit} className="max-w-md space-y-4">
                {passError && (
                  <div className="rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-3.5 py-2.5 text-xs sm:text-sm text-rose-700 dark:text-rose-300">
                    {passError}
                  </div>
                )}
                <div>
                  <label htmlFor="profile-old-password" className="block text-xs font-bold text-slate-700 mb-1.5">รหัสผ่านปัจจุบัน</label>
                  <input
                    id="profile-old-password"
                    name="oldPassword"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className={formStyles.inputRegular}
                  />
                </div>
                <div>
                  <label htmlFor="profile-new-password" className="block text-xs font-bold text-slate-700 mb-1.5">รหัสผ่านใหม่</label>
                  <input
                    id="profile-new-password"
                    name="newPassword"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={4}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={formStyles.inputRegular}
                  />
                </div>
                <div>
                  <label htmlFor="profile-confirm-password" className="block text-xs font-bold text-slate-700 mb-1.5">ยืนยันรหัสผ่านใหม่</label>
                  <input
                    id="profile-confirm-password"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={4}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={formStyles.inputRegular}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 focus:outline-hidden focus:ring-2 focus:ring-blue-400 px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
                >
                  <KeyRound className="h-4 w-4" />
                  อัปเดตรหัสผ่าน
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Code2,
  Compass,
  GraduationCap,
  Layers,
  MapPin,
  Phone,
  ShieldCheck,
  Target,
  UserCheck,
  Users,
} from 'lucide-react';
import { DbtLogo, MstcLogo } from '../components/BrandLogos';

export const AboutPage: React.FC = () => {
  const creators = [
    { no: 1, name: 'นาย พงษ์', authorId: 'author-1', role: 'สถาปัตยกรรมระบบ & พัฒนาเว็บแอปพลิเคชัน' },
    { no: 2, name: 'นาย ตรีเทพ วังสิงห์', authorId: 'author-2', role: 'ระบบจัดการข้อมูล & การทดสอบระบบ' },
    { no: 3, name: 'นาย ซานซาน', authorId: 'author-3', role: 'ออกแบบ UI/UX & สื่อดิจิทัล Responsive' },
  ];

  const userGroups = [
    {
      title: '1. ผู้เยี่ยมชมทั่วไป (Guest)',
      icon: Users,
      color: 'bg-sky-50 text-sky-700 border-sky-200',
      points: [
        'สืบค้นผลงานจากหน้าแรกและคลังผลงานทั้งหมดด้วยตัวกรองแบบผสาน',
        'เปิดหน้าต่างดูย่อ (Quick View) หรืออ่านรายละเอียดโครงงานฉบับเต็ม',
        'กดดูโปรไฟล์และประวัติผลงานของผู้จัดทำแต่ละคนได้ทันทีโดยไม่ต้องเข้าสู่ระบบ',
      ],
    },
    {
      title: '2. นักศึกษา (Student)',
      icon: GraduationCap,
      color: 'bg-teal-50 text-teal-700 border-teal-200',
      points: [
        'ลงทะเบียนและเข้าสู่ระบบด้วยรหัสนักศึกษาและรหัสผ่าน (ไม่ต้องใช้อีเมล)',
        'บันทึกผลงานที่สนใจลงรายการดาว (Star) และติดตามผู้จัดทำพร้อมดูช่องทางติดต่อ',
        'ดาวน์โหลดไฟล์เอกสารแนบ และจัดการรูปโปรไฟล์/ข้อมูลส่วนตัวในหน้าโปรไฟล์ของฉัน',
      ],
    },
    {
      title: '3. เจ้าหน้าที่ / อาจารย์ / คณะกรรมการ (Staff)',
      icon: ShieldCheck,
      color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      points: [
        'ติดตามสถิติภาพรวมผลงานตามสถานะผ่านแดชบอร์ดผู้ดูแลระบบ',
        'เพิ่ม แก้ไข ลบ และเปลี่ยนสถานะโครงงาน พร้อมแนบแกลเลอรีและเอกสาร',
        'ตรวจทานผลงานที่รออนุมัติ บันทึกหมายเหตุส่งกลับแก้ไข หรืออนุมัติเผยแพร่สู่สาธารณะ',
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0f294a] via-[#1e3a8a] to-[#0f766e] p-8 sm:p-12 text-white shadow-lg">
        <div className="flex items-center gap-3 mb-5">
          <MstcLogo className="h-12 w-12" />
          <DbtLogo className="h-12 w-12" />
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight max-w-3xl">
          เกี่ยวกับเว็บไซต์ฐานข้อมูลโครงงาน สาขาเทคโนโลยีธุรกิจดิจิทัล วิทยาลัยเทคนิคแม่สอด
        </h1>
        <p className="mt-4 text-sm sm:text-base text-sky-100 max-w-3xl leading-relaxed">
          แพลตฟอร์มคลังจัดเก็บ สืบค้น และเผยแพร่ข้อมูลโครงงาน สิ่งประดิษฐ์ และนวัตกรรมดิจิทัลของนักเรียน นักศึกษา
          เพื่ออนุรักษ์องค์ความรู้วิชาชีพ ส่งเสริมการต่อยอดนวัตกรรม และสร้างเครือข่ายการเรียนรู้ร่วมกันภายในวิทยาลัยเทคนิคแม่สอด
        </p>
      </section>

      {/* Background & Objectives */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xs space-y-3">
          <div className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
            <BookOpen className="h-4 w-4" />
            ที่มาและความสำคัญ
          </div>
          <h2 className="text-xl font-bold text-slate-900">ยกระดับคลังความรู้โครงงานสู่ระบบดิจิทัล</h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            ในแต่ละปีการศึกษา นักเรียนและนักศึกษาสาขาเทคโนโลยีธุรกิจดิจิทัล วิทยาลัยเทคนิคแม่สอด
            ได้สร้างสรรค์โครงงานวิชาชีพ สิ่งประดิษฐ์ และนวัตกรรมดิจิทัลจำนวนมาก เว็บไซต์นี้จึงถูกพัฒนาขึ้นเพื่อรวบรวมข้อมูลโครงงาน
            บทคัดย่อ เอกสารแนบ และคณะผู้จัดทำไว้ในระบบกลางที่สืบค้นได้สะดวก ลดการสูญหายของเอกสารรูปเล่ม
            และเปิดโอกาสให้รุ่นน้องและผู้สนใจศึกษาต่อยอดได้ทุกที่ทุกเวลา
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xs space-y-3">
          <div className="inline-flex items-center gap-2 rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-700">
            <Target className="h-4 w-4" />
            วัตถุประสงค์ของระบบ
          </div>
          <h2 className="text-xl font-bold text-slate-900">เป้าหมายหลักในการพัฒนา</h2>
          <ul className="space-y-2.5 text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <Compass className="h-4 w-4 text-teal-600 shrink-0 mt-1" />
              <span>เป็นศูนย์กลางจัดเก็บและเผยแพร่ผลงานโครงงาน สิ่งประดิษฐ์ และนวัตกรรมอย่างเป็นมาตรฐาน</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Layers className="h-4 w-4 text-blue-600 shrink-0 mt-1" />
              <span>อำนวยความสะดวกในการสืบค้นด้วยคำสำคัญและตัวกรองหลายมิติ ทั้งระดับ ปวช. และ ปวส.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Award className="h-4 w-4 text-amber-500 shrink-0 mt-1" />
              <span>มีระบบตรวจทานและอนุมัติผลงานโดยอาจารย์และคณะกรรมการเพื่อรับรองคุณภาพก่อนเผยแพร่</span>
            </li>
          </ul>
        </div>
      </section>

      {/* 3 User Scope Groups */}
      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">ขอบเขตการใช้งาน 3 กลุ่มผู้ใช้งาน</h2>
          <p className="text-sm text-slate-600 mt-1">ออกแบบสิทธิ์และประสบการณ์ใช้งานให้เหมาะสมกับบทบาทของแต่ละกลุ่ม</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {userGroups.map((group) => {
            const Icon = group.icon;
            return (
              <div key={group.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
                <div className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-bold ${group.color}`}>
                  <Icon className="h-4 w-4" />
                  {group.title}
                </div>
                <ul className="space-y-2.5 text-sm text-slate-700">
                  {group.points.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2 leading-relaxed">
                      <UserCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-1" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Website Creators */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-700">
              <Code2 className="h-4 w-4" />
              Project Development Team
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-1">คณะผู้จัดทำโครงงานเว็บไซต์</h2>
            <p className="text-sm text-slate-600 mt-1">
              นักเรียนระดับชั้น <strong>ปวช.3/1 สาขาเทคโนโลยีธุรกิจดิจิทัล วิทยาลัยเทคนิคแม่สอด</strong>
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3.5 py-1.5 text-xs font-bold text-blue-800 self-start">
            ปวช.3/1 · DBT MSTC
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {creators.map((c) => (
            <Link
              key={c.no}
              to={`/authors/${c.authorId}`}
              className="group rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-blue-50/50 hover:border-blue-300 p-5 transition-all"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0f294a] to-blue-600 text-base font-extrabold text-white shadow-xs">
                  {c.no}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                    {c.name}
                  </h3>
                  <p className="text-xs text-slate-500">ปวช.3/1 สาขาเทคโนโลยีธุรกิจดิจิทัล</p>
                </div>
              </div>
              <p className="mt-3 text-xs sm:text-sm text-slate-600">{c.role}</p>
            </Link>
          ))}
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-slate-600">
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>วิทยาลัยเทคนิคแม่สอด: หมู่ที่ 10 ถนนสายแม่สอด-แม่ปะใต้ ตำบลแม่ปะ อำเภอแม่สอด จังหวัดตาก 63110</span>
          </div>
          <div className="flex items-center gap-2 shrink-0 font-semibold text-slate-800">
            <Phone className="h-4 w-4 text-teal-600" />
            <span>055-532-644</span>
          </div>
        </div>
      </section>
    </div>
  );
};

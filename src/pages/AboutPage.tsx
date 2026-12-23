import React from 'react';
import { Link } from 'react-router-dom';
import { Award, Code2, Target } from 'lucide-react';
import { DbtLogo, MstcLogo } from '../components/BrandLogos';

export const AboutPage: React.FC = () => {
  const creators = [
    { no: 1, name: 'นาย ซานซาน', authorId: 'author-3', role: 'ออกแบบ UI/UX & สื่อดิจิทัล Responsive' },
    { no: 2, name: 'นาย ตรีเทพ วังสิงห์', authorId: 'author-2', role: 'ระบบจัดการข้อมูล & การทดสอบระบบ' },
    { no: 3, name: 'นาย พงษ์', authorId: 'author-1', role: 'สถาปัตยกรรมระบบ & พัฒนาเว็บแอปพลิเคชัน' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0f294a] via-[#1e3a8a] to-[#0f766e] p-5 sm:p-12 text-white shadow-lg">
        <div className="flex items-center justify-center sm:justify-start gap-3 mb-4 sm:mb-5">
          <MstcLogo className="h-12 w-12" />
          <DbtLogo className="h-12 w-12" />
        </div>
        <h1 className="text-[clamp(12px,4vw,18px)] sm:text-4xl font-extrabold leading-snug max-w-3xl">
          <span className="block whitespace-nowrap">เกี่ยวกับเว็บไซต์ฐานข้อมูลโครงงาน</span>
          <span className="block sm:inline">สาขาเทคโนโลยีธุรกิจดิจิทัล</span>
          <span className="block sm:inline"> วิทยาลัยเทคนิคแม่สอด</span>
        </h1>
        <p className="mt-4 text-sm sm:text-base text-sky-100 max-w-3xl leading-relaxed">
          แพลตฟอร์มคลังจัดเก็บ สืบค้น และเผยแพร่ข้อมูลโครงงาน สิ่งประดิษฐ์ และนวัตกรรมดิจิทัลของนักเรียน นักศึกษา
          เพื่ออนุรักษ์องค์ความรู้วิชาชีพ ส่งเสริมการต่อยอดนวัตกรรม และสร้างเครือข่ายการเรียนรู้ร่วมกันภายในวิทยาลัยเทคนิคแม่สอด
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-2xs space-y-3">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">ความเป็นมาและความสำคัญของปัญหา</h2>
        <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
          นักเรียนและนักศึกษาวิทยาลัยเทคนิคแม่สอดจัดทำโครงงาน ผลงานวิชาการ และสิ่งประดิษฐ์เพื่อแสดงความรู้และทักษะที่ได้รับจากการศึกษา
          เมื่อผลงานเพิ่มขึ้นในแต่ละปี การจัดเก็บเอกสารและไฟล์แยกกันทำให้รวบรวมและค้นหาข้อมูลได้ยาก
          ผู้ที่ต้องการศึกษาผลงานของรุ่นพี่หรือแผนกอื่นจึงอาจเข้าถึงข้อมูลได้ไม่ทั่วถึง
        </p>
        <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
          คณะผู้จัดทำจึงมีแนวคิดพัฒนาเว็บไซต์ฐานข้อมูลโครงงานสาขาเทคโนโลยีธุรกิจดิจิทัล วิทยาลัยเทคนิคแม่สอด
          เพื่อรวบรวม จัดเก็บ และเผยแพร่ข้อมูลโครงงานในแหล่งเดียว จัดหมวดหมู่และค้นหาตามแผนกสาขาวิชา
          พร้อมแสดงรายละเอียดผลงานและข้อมูลผู้จัดทำ ช่วยให้นักเรียน นักศึกษา และบุคลากรศึกษาผลงานที่ผ่านมาและนำไปพัฒนาต่อยอดได้
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-2xs space-y-3">
          <div className="inline-flex items-center gap-2 rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-700">
            <Target className="h-4 w-4" /> วัตถุประสงค์ของโครงงาน
          </div>
          <ol className="list-decimal pl-5 space-y-2 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
            <li>เพื่อสร้างเว็บไซต์ฐานข้อมูลโครงงานสาขาเทคโนโลยีธุรกิจดิจิทัล วิทยาลัยเทคนิคแม่สอด</li>
            <li>เพื่อศึกษาความพึงพอใจของผู้ใช้งานเว็บไซต์ฐานข้อมูลโครงงานสาขาเทคโนโลยีธุรกิจดิจิทัล วิทยาลัยเทคนิคแม่สอด</li>
          </ol>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-2xs space-y-3">
          <div className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
            <Award className="h-4 w-4" /> ประโยชน์ที่คาดว่าจะได้รับ
          </div>
          <ol className="list-decimal pl-5 space-y-2 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
            <li>ได้เว็บไซต์ฐานข้อมูลโครงงานสาขาเทคโนโลยีธุรกิจดิจิทัล วิทยาลัยเทคนิคแม่สอด สำหรับรวบรวม จัดเก็บ และเผยแพร่ข้อมูลผลงานวิชาการและสิ่งประดิษฐ์อย่างเป็นระบบ</li>
            <li>ทราบระดับความพึงพอใจของผู้ใช้งานเว็บไซต์ เพื่อนำผลการประเมินไปเป็นแนวทางปรับปรุงและพัฒนาเว็บไซต์</li>
          </ol>
        </div>
      </section>
{/* Website Creators */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-6">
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {creators.map((c) => (
            <Link
              key={c.no}
              to={`/authors/${c.authorId}`}
              className="group rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-blue-50/50 hover:border-blue-300 p-5 transition-[background-color,border-color]"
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
      </section>
    </div>
  );
};

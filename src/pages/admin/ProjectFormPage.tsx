import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, Plus, Save, Send, Trash2, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EducationLevel, ProjectAttachment, ProjectStatus } from '../../types';
import { createProjectCoverSvg } from '../../utils/coverGenerator';

export const ProjectFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    projects,
    categories,
    departments,
    projectTypes,
    authors,
    upsertProject,
    upsertAuthor,
    showToast,
  } = useApp();

  const existing = id ? projects.find((p) => p.id === id) : undefined;
  const isEdit = Boolean(existing);

  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [projectCode, setProjectCode] = useState(
    existing?.projectCode ?? `DBT-2568-${String(projects.length + 1).padStart(3, '0')}`
  );
  const [title, setTitle] = useState(existing?.title ?? '');
  const [subtitle, setSubtitle] = useState(existing?.subtitle ?? '');
  const [type, setType] = useState(existing?.type ?? projectTypes[0] ?? 'โครงงานวิชาชีพ');
  const [categoryId, setCategoryId] = useState(existing?.categoryId ?? categories[0]?.id ?? 'cat-web');
  const [departmentName, setDepartmentName] = useState(
    existing?.departmentName ?? departments[0]?.name ?? 'สาขาเทคโนโลยีธุรกิจดิจิทัล'
  );
  const [level, setLevel] = useState<EducationLevel>(existing?.level ?? 'ปวช.');
  const [academicYear, setAcademicYear] = useState(existing?.academicYear ?? '2568');
  const [featured, setFeatured] = useState(existing?.featured ?? false);
  const [advisor, setAdvisor] = useState(existing?.advisor ?? 'อาจารย์ ดร.สมชาย ใจดี');
  const [abstract, setAbstract] = useState(existing?.abstract ?? '');
  const [background, setBackground] = useState(existing?.background ?? '');
  const [objectivesText, setObjectivesText] = useState(existing?.objectives.join('\n') ?? '');
  const [methodologyText, setMethodologyText] = useState(existing?.methodology.join('\n') ?? '');
  const [benefitsText, setBenefitsText] = useState(existing?.benefits.join('\n') ?? '');
  const [techInput, setTechInput] = useState(existing?.technologies.join(', ') ?? 'React, TypeScript, Tailwind CSS');
  const [selectedAuthorIds, setSelectedAuthorIds] = useState<string[]>(existing?.authorIds ?? []);
  const [coverImage, setCoverImage] = useState(existing?.coverImage ?? '');
  const [gallery, setGallery] = useState<string[]>(existing?.gallery ?? []);
  const [attachments, setAttachments] = useState<ProjectAttachment[]>(existing?.attachments ?? []);

  // Quick add new author inline
  const [newAuthorName, setNewAuthorName] = useState('');
  const [newAuthorCode, setNewAuthorCode] = useState('');
  const [newAuthorClass, setNewAuthorClass] = useState('ปวช.3/1');

  // Attachment inputs
  const [attName, setAttName] = useState('');
  const [attType, setAttType] = useState<ProjectAttachment['type']>('PDF');
  const [attSize, setAttSize] = useState('2.5 MB');

  useEffect(() => {
    if (!coverImage && title.trim()) {
      const catName = categories.find((c) => c.id === categoryId)?.name ?? type;
      setCoverImage(
        createProjectCoverSvg({
          code: projectCode || 'DBT-NEW',
          title: title.trim(),
          category: catName,
          palette: 'navy',
        })
      );
    }
  }, [coverImage, title, projectCode, categoryId, categories, type]);

  const toggleAuthor = (authorId: string) => {
    setSelectedAuthorIds((prev) =>
      prev.includes(authorId) ? prev.filter((x) => x !== authorId) : [...prev, authorId]
    );
  };

  const handleQuickAddAuthor = async () => {
    if (!newAuthorName.trim() || !newAuthorCode.trim()) {
      showToast('กรุณากรอกรหัสนักศึกษาและชื่อผู้จัดทำ', 'warning');
      return;
    }
    const created = await upsertAuthor({
      studentCode: newAuthorCode.trim(),
      name: newAuthorName.trim(),
      level,
      classroom: newAuthorClass.trim() || `${level}3/1`,
      department: departmentName,
      bio: `นักศึกษา${newAuthorClass} ${departmentName} วิทยาลัยเทคนิคแม่สอด`,
      skills: ['Digital Business'],
      contacts: {},
    });
    if (!created) return;
    setSelectedAuthorIds((prev) => [...prev, created.id]);
    setNewAuthorName('');
    setNewAuthorCode('');
    showToast(`เพิ่มผู้จัดทำ "${created.name}" แล้ว`, 'success');
  };

  const handleImageFile = (file: File, target: 'cover' | 'gallery') => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (target === 'cover') setCoverImage(reader.result);
        else setGallery((prev) => [...prev, reader.result as string]);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddAttachment = () => {
    if (!attName.trim()) return;
    setAttachments((prev) => [
      ...prev,
      { id: `att-${Date.now()}`, name: attName.trim(), type: attType, size: attSize.trim() || '1.5 MB' },
    ]);
    setAttName('');
  };

  const handleSave = async (targetStatus: ProjectStatus) => {
    if (!title.trim() || !projectCode.trim()) {
      showToast('กรุณากรอกรหัสโครงงานและชื่อเรื่อง', 'error');
      return;
    }
    const catName = categories.find((c) => c.id === categoryId)?.name ?? type;
    const finalCover =
      coverImage ||
      createProjectCoverSvg({
        code: projectCode.trim(),
        title: title.trim(),
        category: catName,
        palette: 'teal',
      });

    const saved = await upsertProject({
      id: existing?.id,
      projectCode: projectCode.trim(),
      title: title.trim(),
      subtitle: subtitle.trim() || title.trim(),
      type,
      categoryId,
      departmentName,
      level,
      academicYear: academicYear.trim() || '2568',
      status: targetStatus,
      featured,
      coverImage: finalCover,
      gallery,
      abstract: abstract.trim() || 'อยู่ระหว่างจัดทำบทคัดย่อ',
      background: background.trim() || '-',
      objectives: objectivesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      methodology: methodologyText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      benefits: benefitsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      authorIds: selectedAuthorIds.length > 0 ? selectedAuthorIds : [authors[0]?.id].filter(Boolean),
      advisor: advisor.trim(),
      technologies: techInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      attachments,
      reviewNotes: existing?.reviewNotes ?? [],
    });

    if (saved) navigate('/admin/projects');
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/admin/projects"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700 mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            กลับหน้ารายการโครงงาน
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {isEdit ? `แก้ไขโครงงาน: ${existing?.projectCode}` : 'เพิ่มโครงงาน / ผลงานใหม่'}
          </h1>
        </div>
      </div>

      <div className="space-y-6">
        {/* Basic Info */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">1. ข้อมูลพื้นฐานโครงงาน</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="project-code" className="block text-xs font-bold text-slate-700 mb-1">รหัสโครงงาน *</label>
              <input
                id="project-code"
                name="projectCode"
                type="text"
                value={projectCode}
                onChange={(e) => setProjectCode(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono focus:border-blue-600 outline-hidden"
              />
            </div>
            <div>
              <label htmlFor="project-academic-year" className="block text-xs font-bold text-slate-700 mb-1">ปีการศึกษา</label>
              <input
                id="project-academic-year"
                name="academicYear"
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 outline-hidden"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="project-title" className="block text-xs font-bold text-slate-700 mb-1">ชื่อโครงงาน *</label>
              <input
                id="project-title"
                name="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ระบุชื่อโครงงานฉบับเต็ม"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 outline-hidden"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="project-subtitle" className="block text-xs font-bold text-slate-700 mb-1">คำอธิบายย่อ (Subtitle)</label>
              <input
                id="project-subtitle"
                name="subtitle"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="สรุปจุดเด่นของโครงงาน 1 บรรทัด"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 outline-hidden"
              />
            </div>
            <div>
              <label htmlFor="project-type" className="block text-xs font-bold text-slate-700 mb-1">ประเภทผลงาน</label>
              <select
                id="project-type"
                name="type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white outline-hidden"
              >
                {projectTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="project-category" className="block text-xs font-bold text-slate-700 mb-1">หมวดหมู่</label>
              <select
                id="project-category"
                name="categoryId"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white outline-hidden"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="project-department" className="block text-xs font-bold text-slate-700 mb-1">แผนกวิชา / สาขา</label>
              <select
                id="project-department"
                name="departmentName"
                value={departmentName}
                onChange={(e) => setDepartmentName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white outline-hidden"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="project-level" className="block text-xs font-bold text-slate-700 mb-1">ระดับชั้น</label>
              <select
                id="project-level"
                name="level"
                value={level}
                onChange={(e) => setLevel(e.target.value as EducationLevel)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white outline-hidden"
              >
                <option value="ปวช.">ปวช.</option>
                <option value="ปวส.">ปวส.</option>
              </select>
            </div>
            <div>
              <label htmlFor="project-advisor" className="block text-xs font-bold text-slate-700 mb-1">อาจารย์ที่ปรึกษา</label>
              <input
                id="project-advisor"
                name="advisor"
                type="text"
                value={advisor}
                onChange={(e) => setAdvisor(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-hidden"
              />
            </div>
            <div>
              <label htmlFor="project-tech" className="block text-xs font-bold text-slate-700 mb-1">เทคโนโลยีที่ใช้ (คั่นด้วยลูกน้ำ ,)</label>
              <input
                id="project-tech"
                name="techInput"
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-hidden"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-700"
                />
                ปักหมุดเป็น “ผลงานแนะนำ” บนหน้าแรก
              </label>
            </div>
          </div>
        </section>

        {/* Detailed Content */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">2. เนื้อหาเชิงวิชาการ</h2>
          <div>
            <label htmlFor="project-abstract" className="block text-xs font-bold text-slate-700 mb-1">บทคัดย่อ (Abstract)</label>
            <textarea
              id="project-abstract"
              name="abstract"
              rows={4}
              value={abstract}
              onChange={(e) => setAbstract(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-hidden"
            />
          </div>
          <div>
            <label htmlFor="project-background" className="block text-xs font-bold text-slate-700 mb-1">ที่มาและความสำคัญ</label>
            <textarea
              id="project-background"
              name="background"
              rows={3}
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-hidden"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="project-objectives" className="block text-xs font-bold text-slate-700 mb-1">วัตถุประสงค์ (บรรทัดละ 1 ข้อ)</label>
              <textarea
                id="project-objectives"
                name="objectives"
                rows={4}
                value={objectivesText}
                onChange={(e) => setObjectivesText(e.target.value)}
                placeholder="ข้อที่ 1&#10;ข้อที่ 2"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-hidden"
              />
            </div>
            <div>
              <label htmlFor="project-methodology" className="block text-xs font-bold text-slate-700 mb-1">วิธีดำเนินงาน (บรรทัดละ 1 ขั้น)</label>
              <textarea
                id="project-methodology"
                name="methodology"
                rows={4}
                value={methodologyText}
                onChange={(e) => setMethodologyText(e.target.value)}
                placeholder="ขั้นตอนที่ 1&#10;ขั้นตอนที่ 2"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-hidden"
              />
            </div>
            <div>
              <label htmlFor="project-benefits" className="block text-xs font-bold text-slate-700 mb-1">ประโยชน์ที่ได้รับ (บรรทัดละ 1 ข้อ)</label>
              <textarea
                id="project-benefits"
                name="benefits"
                rows={4}
                value={benefitsText}
                onChange={(e) => setBenefitsText(e.target.value)}
                placeholder="ประโยชน์ข้อที่ 1&#10;ประโยชน์ข้อที่ 2"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-hidden"
              />
            </div>
          </div>
        </section>

        {/* Authors */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">3. คณะผู้จัดทำโครงงาน</h2>
          <div className="flex flex-wrap gap-2">
            {authors.map((a) => {
              const selected = selectedAuthorIds.includes(a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => toggleAuthor(a.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-blue-700 border-blue-700 text-white'
                      : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {a.name} ({a.classroom})
                </button>
              );
            })}
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
            <p className="text-xs font-bold text-slate-700">เพิ่มรายชื่อผู้จัดทำใหม่เข้าคลัง</p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                value={newAuthorCode}
                onChange={(e) => setNewAuthorCode(e.target.value)}
                placeholder="รหัสนักศึกษา"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-hidden"
              />
              <input
                type="text"
                value={newAuthorName}
                onChange={(e) => setNewAuthorName(e.target.value)}
                placeholder="ชื่อ - นามสกุล"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-hidden sm:col-span-2"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newAuthorClass}
                  onChange={(e) => setNewAuthorClass(e.target.value)}
                  placeholder="ห้องเรียน"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-hidden"
                />
                <button
                  type="button"
                  onClick={handleQuickAddAuthor}
                  className="shrink-0 rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                >
                  เพิ่ม
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Cover, Gallery & Attachments */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-2xs space-y-5">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
            4. ภาพปก แกลเลอรี และไฟล์เอกสารแนบ
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <label className="block text-xs font-bold text-slate-700">ภาพปกโครงงาน</label>
              {coverImage && (
                <div className="aspect-video rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
                  <img src={coverImage} alt="ภาพปก" className="h-full w-full object-cover" />
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  อัปโหลดภาพปก
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const catName = categories.find((c) => c.id === categoryId)?.name ?? type;
                    setCoverImage(
                      createProjectCoverSvg({
                        code: projectCode || 'DBT-NEW',
                        title: title || 'โครงงานสาขาเทคโนโลยีธุรกิจดิจิทัล',
                        category: catName,
                        palette: 'teal',
                      })
                    );
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 border border-sky-200 px-3.5 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100 cursor-pointer"
                >
                  สร้างปกอัตโนมัติ
                </button>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageFile(f, 'cover');
                  }}
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-bold text-slate-700">แกลเลอรีภาพประกอบ ({gallery.length})</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {gallery.map((img, i) => (
                  <div key={i} className="relative aspect-video rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
                    <img src={img} alt={`ภาพประกอบ ${i + 1}`} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setGallery((prev) => prev.filter((_, idx) => idx !== i))}
                      aria-label={`ลบภาพประกอบ ${i + 1}`}
                      className="absolute top-1.5 right-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-rose-600/95 hover:bg-rose-700 text-white shadow-sm cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-white"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="aspect-video rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-xs text-slate-500 dark:text-slate-400 hover:border-blue-400 hover:text-blue-700 dark:hover:text-sky-400 cursor-pointer"
                >
                  <ImagePlus className="h-5 w-5 mb-1" />
                  เพิ่มภาพ
                </button>
              </div>
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleImageFile(f, 'gallery');
                }}
              />
            </div>
          </div>

          {/* Attachments */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700">รายการไฟล์เอกสารแนบ</label>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                value={attName}
                onChange={(e) => setAttName(e.target.value)}
                placeholder="ชื่อไฟล์ เช่น รายงานบทที่1-5.pdf"
                className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-xs outline-hidden"
              />
              <select
                value={attType}
                onChange={(e) => setAttType(e.target.value as ProjectAttachment['type'])}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white outline-hidden"
              >
                <option value="PDF">PDF</option>
                <option value="DOCX">DOCX</option>
                <option value="SLIDES">SLIDES</option>
                <option value="ZIP">ZIP</option>
              </select>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={attSize}
                  onChange={(e) => setAttSize(e.target.value)}
                  placeholder="ขนาด"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs outline-hidden"
                />
                <button
                  type="button"
                  onClick={handleAddAttachment}
                  className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  เพิ่ม
                </button>
              </div>
            </div>
            {attachments.length > 0 && (
              <div className="space-y-1.5">
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs"
                  >
                    <span className="font-medium text-slate-800">
                      {att.name} ({att.type} · {att.size})
                    </span>
                    <button
                      type="button"
                      onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                      className="min-h-9 shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      ลบ
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-end gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => handleSave('draft')}
            className="min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            บันทึกเป็นฉบับร่าง
          </button>
          <button
            type="button"
            onClick={() => handleSave('pending')}
            className="min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-600 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-xs cursor-pointer"
          >
            <Send className="h-4 w-4" />
            ส่งสถานะรออนุมัติ
          </button>
          <button
            type="button"
            onClick={() => handleSave('published')}
            className="min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 px-5 py-2.5 text-sm font-bold text-white shadow-xs cursor-pointer"
          >
            <Save className="h-4 w-4" />
            บันทึกและเผยแพร่ทันที
          </button>
        </div>
      </div>
    </div>
  );
};

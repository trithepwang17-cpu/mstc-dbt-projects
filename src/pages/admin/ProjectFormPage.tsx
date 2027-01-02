import { formStyles } from '../../utils/formStyles';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  FileText,
  FileUp,
  ImagePlus,
  Info,
  Plus,
  Save,
  Send,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EducationLevel, ProjectAttachment, ProjectStatus } from '../../types';
import { createProjectCoverSvg } from '../../utils/coverGenerator';

const STEPS = [
  { id: 1, label: '1. ข้อมูลพื้นฐาน' },
  { id: 2, label: '2. เนื้อหาวิชาการ' },
  { id: 3, label: '3. คณะผู้จัดทำ' },
  { id: 4, label: '4. ภาพปกและเอกสาร' },
] as const;

const formatFileSize = (bytes: number): string => {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
};

const parseAdvisors = (raw?: string): string[] =>
  (raw ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export const ProjectFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    projects,
    categories,
    departments,
    projectTypes,
    authors,
    staffNames,
    currentStaff,
    upsertProject,
    upsertAuthor,
    showToast,
  } = useApp();

  const existing = id ? projects.find((p) => p.id === id) : undefined;
  const isEdit = Boolean(existing);

  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const attachmentInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<number>(1);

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

  const [advisorsList, setAdvisorsList] = useState<string[]>(() => {
    const parsed = parseAdvisors(existing?.advisor);
    if (parsed.length > 0) return parsed;
    return currentStaff?.name ? [currentStaff.name] : [];
  });
  const [advisorCustomInput, setAdvisorCustomInput] = useState('');
  const [advisorInfoOpen, setAdvisorInfoOpen] = useState(false);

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

  const advisorOptions = useMemo(() => {
    const set = new Set<string>();
    for (const name of staffNames) {
      if (name.trim()) set.add(name.trim());
    }
    if (currentStaff?.name) set.add(currentStaff.name.trim());
    for (const p of projects) {
      for (const a of parseAdvisors(p.advisor)) set.add(a);
    }
    return Array.from(set).filter((name) => !advisorsList.includes(name));
  }, [staffNames, currentStaff, projects, advisorsList]);

  const generateCover = useCallback(
    (palette: 'navy' | 'teal', code: string, coverTitle: string) =>
      createProjectCoverSvg({
        code,
        title: coverTitle,
        category: categories.find((c) => c.id === categoryId)?.name ?? type,
        palette,
      }),
    [categories, categoryId, type]
  );

  useEffect(() => {
    if (!coverImage && title.trim()) {
      setCoverImage(generateCover('navy', projectCode || 'DBT-NEW', title.trim()));
    }
  }, [coverImage, title, projectCode, generateCover]);

  const addAdvisors = (raw: string) => {
    const items = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) return;
    setAdvisorsList((prev) => {
      const next = [...prev];
      for (const item of items) {
        if (!next.includes(item)) next.push(item);
      }
      return next;
    });
  };

  const removeAdvisor = (name: string) => {
    setAdvisorsList((prev) => prev.filter((item) => item !== name));
  };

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

  const handleAttachmentFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const allowedExt = /\.(pdf|docx?)$/i;
    const nextItems: ProjectAttachment[] = [];
    let rejected = 0;

    Array.from(files).forEach((file, index) => {
      if (!allowedExt.test(file.name)) {
        rejected += 1;
        return;
      }
      const isPdf = /\.pdf$/i.test(file.name);
      nextItems.push({
        id: `att-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        type: isPdf ? 'PDF' : 'DOCX',
        size: formatFileSize(file.size),
      });
    });

    if (rejected > 0) {
      showToast('รองรับเฉพาะไฟล์ .pdf, .doc และ .docx เท่านั้น', 'warning');
    }
    if (nextItems.length > 0) {
      setAttachments((prev) => [...prev, ...nextItems]);
    }
  };

  const moveAttachment = (index: number, direction: 'up' | 'down') => {
    setAttachments((prev) => {
      const target = direction === 'up' ? index - 1 : index + 1;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const validateStep1 = (): boolean => {
    if (!projectCode.trim() || !title.trim()) {
      showToast('กรุณากรอกรหัสโครงงานและชื่อโครงงาน', 'error');
      return false;
    }
    if (advisorsList.length === 0) {
      showToast('กรุณาระบุอาจารย์ที่ปรึกษาอย่างน้อย 1 ท่าน', 'error');
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (step === 1 && !validateStep1()) return;
    setStep((prev) => Math.min(STEPS.length, prev + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevStep = () => {
    setStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSave = async (targetStatus: ProjectStatus) => {
    if (!validateStep1()) {
      setStep(1);
      return;
    }
    const finalCover = coverImage || generateCover('teal', projectCode.trim(), title.trim());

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
      advisor: advisorsList.join(', '),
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
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-700 dark:hover:text-sky-400 mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            กลับหน้ารายการโครงงาน
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {isEdit ? `แก้ไขโครงงาน: ${existing?.projectCode}` : 'เพิ่มโครงงาน / ผลงานใหม่'}
          </h1>
        </div>
      </div>

      {/* Stepper Header */}
      <div className="flex flex-nowrap overflow-x-auto no-scrollbar gap-2 pb-1">
        {STEPS.map((item) => {
          const active = step === item.id;
          const completed = step > item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id > 1 && step === 1 && !validateStep1()) return;
                setStep(item.id);
              }}
              className={`shrink-0 inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? 'bg-blue-700 text-white shadow-xs'
                  : completed
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {completed && <Check className="h-3.5 w-3.5" />}
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-6">
        {/* Step 1: Basic Info */}
        {step === 1 && (
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
              1. ข้อมูลพื้นฐานโครงงาน
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label htmlFor="project-code" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  รหัสโครงงาน *
                </label>
                <input
                  id="project-code"
                  name="projectCode"
                  type="text"
                  value={projectCode}
                  onChange={(e) => setProjectCode(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-mono focus:border-blue-600 outline-hidden"
                />
              </div>
              <div>
                <label htmlFor="project-academic-year" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  ปีการศึกษา
                </label>
                <input
                  id="project-academic-year"
                  name="academicYear"
                  type="text"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className={formStyles.inputCompact}
                />
              </div>
              <div className="col-span-2">
                <label htmlFor="project-title" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  ชื่อโครงงาน *
                </label>
                <input
                  id="project-title"
                  name="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="ระบุชื่อโครงงานฉบับเต็ม"
                  className={formStyles.inputCompact}
                />
              </div>
              <div className="col-span-2">
                <label htmlFor="project-subtitle" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  คำอธิบายย่อ (Subtitle)
                </label>
                <input
                  id="project-subtitle"
                  name="subtitle"
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="สรุปจุดเด่นของโครงงาน 1 บรรทัด"
                  className={formStyles.inputCompact}
                />
              </div>
              <div>
                <label htmlFor="project-type" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  ประเภทผลงาน
                </label>
                <select
                  id="project-type"
                  name="type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className={formStyles.inputWhite}
                >
                  {projectTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="project-category" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  หมวดหมู่
                </label>
                <select
                  id="project-category"
                  name="categoryId"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className={formStyles.inputWhite}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="project-department" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  แผนกวิชา / สาขา
                </label>
                <select
                  id="project-department"
                  name="departmentName"
                  value={departmentName}
                  onChange={(e) => setDepartmentName(e.target.value)}
                  className={formStyles.inputWhite}
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="project-level" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  ระดับชั้น
                </label>
                <select
                  id="project-level"
                  name="level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as EducationLevel)}
                  className={formStyles.inputWhite}
                >
                  <option value="ปวช.">ปวช.</option>
                  <option value="ปวส.">ปวส.</option>
                </select>
              </div>

              {/* Advisor field with * + Info icon + Dropdown + Custom multiple input */}
              <div className="col-span-2 space-y-2">
                <div className="flex items-center gap-1.5">
                  <label htmlFor="project-advisor-select" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    อาจารย์ที่ปรึกษา *
                  </label>
                  <div className="relative group/info inline-flex items-center">
                    <button
                      type="button"
                      onClick={() => setAdvisorInfoOpen((prev) => !prev)}
                      aria-label="คำอธิบายการระบุอาจารย์ที่ปรึกษา"
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:text-blue-600 focus-visible:text-blue-600 group-hover/info:text-blue-600 transition-colors cursor-pointer"
                    >
                      <Info className="h-4 w-4" />
                    </button>
                    <div
                      role="tooltip"
                      className={`absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-64 sm:w-72 rounded-xl bg-slate-900 dark:bg-slate-800 px-3 py-2 text-[11px] leading-relaxed text-white shadow-lg border border-slate-700 z-30 transition-opacity ${
                        advisorInfoOpen
                          ? 'opacity-100 pointer-events-auto'
                          : 'opacity-0 pointer-events-none group-hover/info:opacity-100 group-focus-within/info:opacity-100'
                      }`}
                    >
                      เลือกอาจารย์จากรายชื่อในระบบ หรือพิมพ์เพิ่มชื่ออาจารย์ที่ปรึกษาร่วม/บุคคลภายนอกได้หลายคน (คั่นด้วยลูกน้ำ , หรือกดปุ่มเพิ่ม)
                    </div>
                  </div>
                </div>

                {advisorsList.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {advisorsList.map((name) => (
                      <span
                        key={name}
                        className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-1 text-xs font-semibold text-blue-800 dark:text-sky-300"
                      >
                        {name}
                        <button
                          type="button"
                          onClick={() => removeAdvisor(name)}
                          aria-label={`ลบ ${name}`}
                          className="rounded-full p-0.5 hover:bg-blue-200/60 dark:hover:bg-blue-900 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    id="project-advisor-select"
                    value=""
                    onChange={(e) => {
                      if (e.target.value) addAdvisors(e.target.value);
                    }}
                    className={formStyles.inputWhite}
                  >
                    <option value="">-- เลือกอาจารย์จากระบบ --</option>
                    {advisorOptions.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={advisorCustomInput}
                      onChange={(e) => setAdvisorCustomInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addAdvisors(advisorCustomInput);
                          setAdvisorCustomInput('');
                        }
                      }}
                      placeholder="พิมพ์ชื่ออาจารย์ / บุคคลภายนอก..."
                      className={formStyles.inputPlain}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        addAdvisors(advisorCustomInput);
                        setAdvisorCustomInput('');
                      }}
                      className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      เพิ่ม
                    </button>
                  </div>
                </div>
              </div>

              <div className="col-span-2">
                <label htmlFor="project-tech" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  เทคโนโลยีที่ใช้ (คั่นด้วยลูกน้ำ ,)
                </label>
                <input
                  id="project-tech"
                  name="techInput"
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  className={formStyles.inputPlain}
                />
              </div>
              <div className="col-span-2">
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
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
        )}

        {/* Step 2: Detailed Content */}
        {step === 2 && (
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
              2. เนื้อหาเชิงวิชาการ
            </h2>
            <div>
              <label htmlFor="project-abstract" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                บทคัดย่อ (Abstract)
              </label>
              <textarea
                id="project-abstract"
                name="abstract"
                rows={4}
                value={abstract}
                onChange={(e) => setAbstract(e.target.value)}
                className={formStyles.inputPlain}
              />
            </div>
            <div>
              <label htmlFor="project-background" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                ที่มาและความสำคัญ
              </label>
              <textarea
                id="project-background"
                name="background"
                rows={3}
                value={background}
                onChange={(e) => setBackground(e.target.value)}
                className={formStyles.inputPlain}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="project-objectives" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  วัตถุประสงค์ (บรรทัดละ 1 ข้อ)
                </label>
                <textarea
                  id="project-objectives"
                  name="objectives"
                  rows={4}
                  value={objectivesText}
                  onChange={(e) => setObjectivesText(e.target.value)}
                  placeholder="ข้อที่ 1&#10;ข้อที่ 2"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm outline-hidden"
                />
              </div>
              <div>
                <label htmlFor="project-methodology" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  วิธีดำเนินงาน (บรรทัดละ 1 ขั้น)
                </label>
                <textarea
                  id="project-methodology"
                  name="methodology"
                  rows={4}
                  value={methodologyText}
                  onChange={(e) => setMethodologyText(e.target.value)}
                  placeholder="ขั้นตอนที่ 1&#10;ขั้นตอนที่ 2"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm outline-hidden"
                />
              </div>
              <div>
                <label htmlFor="project-benefits" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  ประโยชน์ที่ได้รับ (บรรทัดละ 1 ข้อ)
                </label>
                <textarea
                  id="project-benefits"
                  name="benefits"
                  rows={4}
                  value={benefitsText}
                  onChange={(e) => setBenefitsText(e.target.value)}
                  placeholder="ประโยชน์ข้อที่ 1&#10;ประโยชน์ข้อที่ 2"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm outline-hidden"
                />
              </div>
            </div>
          </section>
        )}

        {/* Step 3: Authors */}
        {step === 3 && (
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
              3. คณะผู้จัดทำโครงงาน
            </h2>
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
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {a.name} ({a.classroom})
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-2.5">
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">เพิ่มรายชื่อผู้จัดทำใหม่เข้าคลัง</p>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  value={newAuthorCode}
                  onChange={(e) => setNewAuthorCode(e.target.value)}
                  placeholder="รหัสนักศึกษา"
                  className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-hidden"
                />
                <input
                  type="text"
                  value={newAuthorName}
                  onChange={(e) => setNewAuthorName(e.target.value)}
                  placeholder="ชื่อ - นามสกุล"
                  className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-hidden sm:col-span-2"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newAuthorClass}
                    onChange={(e) => setNewAuthorClass(e.target.value)}
                    placeholder="ห้องเรียน"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={handleQuickAddAuthor}
                    className="shrink-0 rounded-lg bg-slate-900 dark:bg-blue-700 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                  >
                    เพิ่ม
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Step 4: Cover, Gallery & Attachments */}
        {step === 4 && (
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-2xs space-y-5">
            <h2 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
              4. ภาพปก แกลเลอรี และไฟล์เอกสารแนบ
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">ภาพปกโครงงาน</label>
                {coverImage && (
                  <div className="aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900">
                    <img src={coverImage} alt="ภาพปก" className="h-full w-full object-cover" />
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    อัปโหลดภาพปก
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCoverImage(
                        generateCover('teal', projectCode || 'DBT-NEW', title || 'โครงงานสาขาเทคโนโลยีธุรกิจดิจิทัล')
                      );
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 px-3.5 py-2 text-xs font-semibold text-sky-800 dark:text-sky-300 hover:bg-sky-100 cursor-pointer"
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

              <div className="space-y-4">
                <label className="block text-[13px] font-bold text-slate-700 dark:text-slate-300">
                  แกลเลอรีภาพประกอบ ({gallery.length})
                </label>
                {gallery.length === 0 ? (
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      className="w-full max-w-[14rem] aspect-video rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-[13px] font-semibold text-slate-500 dark:text-slate-400 hover:border-blue-400 hover:text-blue-700 dark:hover:text-sky-400 cursor-pointer transition-colors"
                    >
                      <ImagePlus className="h-5 w-5 mb-1" />
                      เพิ่มภาพ
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {gallery.map((img, i) => (
                      <div
                        key={i}
                        className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700"
                      >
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
                      className="aspect-video rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-[13px] font-semibold text-slate-500 dark:text-slate-400 hover:border-blue-400 hover:text-blue-700 dark:hover:text-sky-400 cursor-pointer transition-colors"
                    >
                      <ImagePlus className="h-5 w-5 mb-1" />
                      เพิ่มภาพ
                    </button>
                  </div>
                )}
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const files = e.target.files;
                    if (files) {
                      Array.from(files).forEach((f) => handleImageFile(f, 'gallery'));
                    }
                    e.target.value = '';
                  }}
                />
              </div>
            </div>

            {/* Attachments */}
            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                รายการไฟล์เอกสารแนบ ({attachments.length})
              </label>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => attachmentInputRef.current?.click()}
                  className="w-full max-w-[16rem] aspect-video rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center px-4 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 hover:border-blue-400 hover:text-blue-700 dark:hover:text-sky-400 cursor-pointer transition-colors"
                >
                  <FileUp className="h-6 w-6 mb-1.5" />
                  เพิ่มไฟล์ PDF, DOCX
                </button>
              </div>
              <input
                ref={attachmentInputRef}
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                multiple
                className="hidden"
                onChange={(e) => {
                  handleAttachmentFiles(e.target.files);
                  e.target.value = '';
                }}
              />

              {attachments.length > 0 && (
                <div className="space-y-2">
                  {attachments.map((att, index) => (
                    <div
                      key={att.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-3 py-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{att.name}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {att.type} · {att.size}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveAttachment(index, 'up')}
                          disabled={index === 0}
                          aria-label={`เลื่อน ${att.name} ขึ้น`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveAttachment(index, 'down')}
                          disabled={index === attachments.length - 1}
                          aria-label={`เลื่อน ${att.name} ลง`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                          aria-label={`ลบ ${att.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Navigation / Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
          <div>
            {step > 1 && (
              <button
                type="button"
                onClick={handlePrevStep}
                className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                ย้อนกลับ
              </button>
            )}
          </div>

          {step < STEPS.length ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 px-6 py-2.5 text-sm font-bold text-white shadow-xs cursor-pointer"
            >
              ถัดไป
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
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
          )}
        </div>
      </div>
    </div>
  );
};

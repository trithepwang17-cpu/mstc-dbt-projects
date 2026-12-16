import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpDown, ChevronDown, Layers, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProjectCard } from '../components/ProjectCard';
import { CategoryIcon } from '../components/CategoryIcon';

type SortOption = 'latest' | 'popular' | 'title';

export const ProjectsCatalogPage: React.FC = () => {
  const { projects, categories, authors, projectTypes } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [selectedType, setSelectedType] = useState(searchParams.get('type') ?? 'all');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') ?? 'all');
  const [selectedLevel, setSelectedLevel] = useState(searchParams.get('level') ?? 'all');
  const [selectedYear, setSelectedYear] = useState(searchParams.get('year') ?? 'all');
  const [selectedTech, setSelectedTech] = useState(searchParams.get('tech') ?? 'all');
  const [sortBy, setSortBy] = useState<SortOption>((searchParams.get('sort') as SortOption) || 'latest');
  const [filtersOpen, setFiltersOpen] = useState(true);

  useEffect(() => {
    setQuery(searchParams.get('q') ?? '');
    setSelectedType(searchParams.get('type') ?? 'all');
    setSelectedCategory(searchParams.get('category') ?? 'all');
    setSelectedLevel(searchParams.get('level') ?? 'all');
    setSelectedYear(searchParams.get('year') ?? 'all');
    setSelectedTech(searchParams.get('tech') ?? 'all');
    setSortBy((searchParams.get('sort') as SortOption) || 'latest');
  }, [searchParams]);

  const showCategoryShowcase = searchParams.get('view') === 'categories';

  const publishedProjects = useMemo(
    () => projects.filter((p) => p.status === 'published'),
    [projects]
  );

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(publishedProjects.map((p) => p.academicYear)));
    return years.sort((a, b) => b.localeCompare(a));
  }, [publishedProjects]);

  const availableTechnologies = useMemo(() => {
    const set = new Set<string>();
    publishedProjects.forEach((p) => p.technologies.forEach((t) => set.add(t)));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [publishedProjects]);

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = publishedProjects.filter((project) => {
      if (selectedType !== 'all' && project.type !== selectedType) return false;
      if (selectedCategory !== 'all' && project.categoryId !== selectedCategory) return false;
      if (selectedLevel !== 'all' && project.level !== selectedLevel) return false;
      if (selectedYear !== 'all' && project.academicYear !== selectedYear) return false;
      if (selectedTech !== 'all' && !project.technologies.includes(selectedTech)) return false;

      if (q) {
        const projectAuthors = authors
          .filter((a) => project.authorIds.includes(a.id))
          .map((a) => `${a.name} ${a.classroom}`)
          .join(' ');
        const haystack = [
          project.title,
          project.subtitle,
          project.projectCode,
          project.abstract,
          project.advisor,
          project.type,
          project.technologies.join(' '),
          projectAuthors,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'popular') {
        return b.views + b.starsCount * 5 - (a.views + a.starsCount * 5);
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title, 'th');
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [
    publishedProjects,
    authors,
    query,
    selectedType,
    selectedCategory,
    selectedLevel,
    selectedYear,
    selectedTech,
    sortBy,
  ]);

  const resetFilters = () => {
    setQuery('');
    setSelectedType('all');
    setSelectedCategory('all');
    setSelectedLevel('all');
    setSelectedYear('all');
    setSelectedTech('all');
    setSortBy('latest');
    setSearchParams({});
  };

  const hasActiveFilter =
    query.trim() !== '' ||
    selectedType !== 'all' ||
    selectedCategory !== 'all' ||
    selectedLevel !== 'all' ||
    selectedYear !== 'all' ||
    selectedTech !== 'all';

  const activeFilterCount = [
    selectedType !== 'all',
    selectedCategory !== 'all',
    selectedLevel !== 'all',
    selectedYear !== 'all',
    selectedTech !== 'all',
  ].filter(Boolean).length;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-10 space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0f294a] to-[#1e3a8a] p-6 sm:p-8 text-white shadow-md">
        <h1 className="text-2xl sm:text-3xl font-extrabold">
          {showCategoryShowcase ? 'หมวดหมู่และคลังผลงานโครงงาน' : 'ฐานข้อมูลโครงงานต่างๆทั้งหมด'}
        </h1>
        <p className="mt-1.5 text-sm text-sky-100 max-w-2xl">
          สืบค้นผลงานจากชื่อเรื่อง รหัสโครงงาน ผู้จัดทำ เทคโนโลยี หรือกรองแบบผสานตามประเภท หมวดหมู่ ชั้นปี และปีการศึกษา
        </p>

        {/* Category Pills Strip */}
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            ทุกหมวดหมู่ ({publishedProjects.length})
          </button>
          {[...categories]
            .sort((a, b) => a.order - b.order)
            .map((cat) => {
              const count = publishedProjects.filter((p) => p.categoryId === cat.id).length;
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(active ? 'all' : cat.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active ? 'bg-amber-400 text-slate-950 shadow-xs' : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  <CategoryIcon iconName={cat.iconName} className="h-3.5 w-3.5" />
                  {cat.name} ({count})
                </button>
              );
            })}
        </div>
      </div>

      {/* Search Bar (above Filter Bar) */}
      <div className="space-y-4">
        <div className="relative w-full">
          <Search className="h-4 w-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="What project are you looking for?"
            className="w-full rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-11 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 shadow-2xs focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 outline-hidden"
          />
        </div>

        {/* Dribbble-style Horizontal Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Left: Toggle Filters Button + Horizontal Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                filtersOpen
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
              aria-expanded={filtersOpen}
              aria-label="เปิด-ปิดตัวกรอง"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>ตัวกรอง</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[11px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {filtersOpen && (
              <>
                {/* หมวดหมู่ */}
                <div className="relative flex items-center">
                  <select
                    aria-label="กรองตามหมวดหมู่"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="appearance-none rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-4 pr-8 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 focus:border-blue-600 outline-hidden cursor-pointer max-w-[200px] truncate"
                  >
                    <option value="all">ทุกหมวดหมู่</option>
                    {[...categories]
                      .sort((a, b) => a.order - b.order)
                      .map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                  </select>
                  <ChevronDown className="h-4 w-4 text-slate-400 pointer-events-none absolute right-3" />
                </div>

                {/* ประเภทผลงาน */}
                <div className="relative flex items-center">
                  <select
                    aria-label="กรองตามประเภทผลงาน"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="appearance-none rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-4 pr-8 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 focus:border-blue-600 outline-hidden cursor-pointer"
                  >
                    <option value="all">ทุกประเภทผลงาน</option>
                    {projectTypes.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="h-4 w-4 text-slate-400 pointer-events-none absolute right-3" />
                </div>

                {/* ระดับชั้น */}
                <div className="relative flex items-center">
                  <select
                    aria-label="กรองตามระดับชั้น"
                    value={selectedLevel}
                    onChange={(e) => setSelectedLevel(e.target.value)}
                    className="appearance-none rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-4 pr-8 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 focus:border-blue-600 outline-hidden cursor-pointer"
                  >
                    <option value="all">ทุกระดับชั้น</option>
                    <option value="ปวช.">ระดับ ปวช.</option>
                    <option value="ปวส.">ระดับ ปวส.</option>
                  </select>
                  <ChevronDown className="h-4 w-4 text-slate-400 pointer-events-none absolute right-3" />
                </div>

                {/* ปีการศึกษา */}
                <div className="relative flex items-center">
                  <select
                    aria-label="กรองตามปีการศึกษา"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="appearance-none rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-4 pr-8 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 focus:border-blue-600 outline-hidden cursor-pointer"
                  >
                    <option value="all">ทุกปีการศึกษา</option>
                    {availableYears.map((y) => (
                      <option key={y} value={y}>
                        ปี {y}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="h-4 w-4 text-slate-400 pointer-events-none absolute right-3" />
                </div>

                {/* เทคโนโลยี */}
                <div className="relative flex items-center">
                  <select
                    aria-label="กรองตามเทคโนโลยี"
                    value={selectedTech}
                    onChange={(e) => setSelectedTech(e.target.value)}
                    className="appearance-none rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-4 pr-8 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 focus:border-blue-600 outline-hidden cursor-pointer max-w-[180px] truncate"
                  >
                    <option value="all">ทุกเทคโนโลยี</option>
                    {availableTechnologies.map((tech) => (
                      <option key={tech} value={tech}>
                        {tech}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="h-4 w-4 text-slate-400 pointer-events-none absolute right-3" />
                </div>

                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    ล้างตัวกรอง
                  </button>
                )}
              </>
            )}
          </div>

          {/* Right: Sort Dropdown */}
          <div className="flex items-center gap-2 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 shadow-2xs shrink-0">
            <ArrowUpDown className="h-4 w-4 text-slate-400 shrink-0" />
            <select
              id="sort-select"
              aria-label="เรียงตาม"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="text-sm font-semibold text-slate-800 dark:text-slate-200 bg-transparent outline-hidden cursor-pointer"
            >
              <option value="latest" className="bg-white dark:bg-slate-900">ล่าสุด</option>
              <option value="popular" className="bg-white dark:bg-slate-900">ยอดนิยม</option>
              <option value="title" className="bg-white dark:bg-slate-900">ชื่อ ก-ฮ</option>
            </select>
          </div>
        </div>

        {/* Results Count (below Filter Bar, above Cards) */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            พบผลงานทั้งหมด <strong className="text-slate-900 dark:text-white">{filteredProjects.length}</strong> รายการ
          </p>
        </div>
      </div>

      {/* Results Grid (4 cards per row on desktop) */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
          <Search className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">ไม่พบโครงงานที่ตรงกับเงื่อนไข</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองเพื่อดูรายการอื่น ๆ</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            ล้างตัวกรองทั้งหมด
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
};

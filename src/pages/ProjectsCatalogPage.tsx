import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpDown, Filter, Layers, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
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
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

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

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0f294a] to-[#1e3a8a] p-6 sm:p-8 text-white shadow-md">
        <h1 className="text-2xl sm:text-3xl font-extrabold">
          {showCategoryShowcase ? 'หมวดหมู่และคลังผลงานโครงงาน' : 'คลังผลงานโครงงานทั้งหมด'}
        </h1>
        <p className="mt-1.5 text-sm text-sky-100 max-w-2xl">
          สืบค้นผลงานจากชื่อเรื่อง รหัสโครงงาน ผู้จัดทำ เทคโนโลยี หรือกรองแบบผสานตามประเภท หมวดหมู่ ชั้นปี และปีการศึกษา
        </p>

        {/* Category Pills Strip when viewing categories or filtering */}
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

      {/* Search + Sort Bar + Mobile Filter Toggle */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="พิมพ์คำค้น: ชื่อผลงาน, ผู้จัดทำ, รหัสโครงงาน, เทคโนโลยี..."
            className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm shadow-2xs focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-hidden"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4" />
            ตัวกรอง
          </button>

          <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 shadow-2xs">
            <ArrowUpDown className="h-4 w-4 text-slate-400 shrink-0" />
            <label htmlFor="sort-select" className="text-xs font-semibold text-slate-500 hidden sm:inline">
              เรียงตาม:
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="text-sm font-semibold text-slate-800 bg-transparent outline-hidden cursor-pointer"
            >
              <option value="latest">ล่าสุด</option>
              <option value="popular">ยอดนิยม</option>
              <option value="title">ชื่อ ก-ฮ</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Multi-Filter Sidebar */}
        <aside
          className={`${
            mobileFiltersOpen ? 'block' : 'hidden'
          } lg:block rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-5 lg:sticky lg:top-24`}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Filter className="h-4 w-4 text-blue-600" />
              ตัวกรองแบบผสาน
            </h2>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                ล้างตัวกรอง
              </button>
            )}
          </div>

          {/* ประเภทผลงาน */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">ประเภทผลงาน</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:border-blue-600 outline-hidden"
            >
              <option value="all">ทั้งหมด</option>
              {projectTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* หมวดหมู่ */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">หมวดหมู่</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:border-blue-600 outline-hidden"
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
          </div>

          {/* ระดับชั้น */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">ระดับชั้น</label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['all', 'ปวช.', 'ปวส.'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedLevel(lvl)}
                  className={`rounded-xl border py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedLevel === lvl
                      ? 'bg-blue-700 border-blue-700 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {lvl === 'all' ? 'ทั้งหมด' : lvl}
                </button>
              ))}
            </div>
          </div>

          {/* ปีการศึกษา */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">ปีการศึกษา</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:border-blue-600 outline-hidden"
            >
              <option value="all">ทุกปีการศึกษา</option>
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  ปีการศึกษา {y}
                </option>
              ))}
            </select>
          </div>

          {/* เทคโนโลยี */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">เทคโนโลยีที่ใช้</label>
            <select
              value={selectedTech}
              onChange={(e) => setSelectedTech(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:border-blue-600 outline-hidden"
            >
              <option value="all">ทุกเทคโนโลยี</option>
              {availableTechnologies.map((tech) => (
                <option key={tech} value={tech}>
                  {tech}
                </option>
              ))}
            </select>
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between text-sm text-slate-600">
            <p>
              พบผลงานทั้งหมด <strong className="text-slate-900">{filteredProjects.length}</strong> รายการ
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
              >
                แสดงทั้งหมด
              </button>
            )}
          </div>

          {filteredProjects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <Search className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-900">ไม่พบโครงงานที่ตรงกับเงื่อนไข</h3>
              <p className="mt-1 text-sm text-slate-500">ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองเพื่อดูรายการอื่น ๆ</p>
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api, ApiError, type PaginatedProjects } from '../api';
import { ProjectCard } from '../components/ProjectCard';
import { RelatedProfiles } from '../components/RelatedProfiles';
import { CategoryIcon } from '../components/CategoryIcon';

type SortOption = 'latest' | 'popular' | 'title';
const PAGE_SIZE = 12;

export const ProjectsCatalogPage: React.FC = () => {
  const { projects: contextProjects, categories, projectTypes } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [debouncedQuery, setDebouncedQuery] = useState(searchParams.get('q') ?? '');
  const [selectedType, setSelectedType] = useState(searchParams.get('type') ?? 'all');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') ?? 'all');
  const [selectedLevel, setSelectedLevel] = useState(searchParams.get('level') ?? 'all');
  const [selectedYear, setSelectedYear] = useState(searchParams.get('year') ?? 'all');
  const [selectedTech, setSelectedTech] = useState(searchParams.get('tech') ?? 'all');
  const [sortBy, setSortBy] = useState<SortOption>((searchParams.get('sort') as SortOption) || 'latest');
  const [page, setPage] = useState(() => {
    const p = Number(searchParams.get('page') ?? 1);
    return Number.isFinite(p) && p >= 1 ? Math.floor(p) : 1;
  });
  const [filtersOpen, setFiltersOpen] = useState(true);

  const [data, setData] = useState<PaginatedProjects | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const cacheRef = useRef<Map<string, PaginatedProjects>>(new Map());

  useEffect(() => {
    setQuery(searchParams.get('q') ?? '');
    setDebouncedQuery(searchParams.get('q') ?? '');
    setSelectedType(searchParams.get('type') ?? 'all');
    setSelectedCategory(searchParams.get('category') ?? 'all');
    setSelectedLevel(searchParams.get('level') ?? 'all');
    setSelectedYear(searchParams.get('year') ?? 'all');
    setSelectedTech(searchParams.get('tech') ?? 'all');
    setSortBy((searchParams.get('sort') as SortOption) || 'latest');
    const p = Number(searchParams.get('page') ?? 1);
    setPage(Number.isFinite(p) && p >= 1 ? Math.floor(p) : 1);
  }, [searchParams]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery((prev) => {
        if (prev !== query) setPage(1);
        return query;
      });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  const showCategoryShowcase = searchParams.get('view') === 'categories';

  const makeKey = useCallback(
    (targetPage: number) =>
      JSON.stringify({
        page: targetPage,
        pageSize: PAGE_SIZE,
        q: debouncedQuery.trim(),
        type: selectedType,
        category: selectedCategory,
        level: selectedLevel,
        year: selectedYear,
        tech: selectedTech,
        sort: sortBy,
      }),
    [debouncedQuery, selectedType, selectedCategory, selectedLevel, selectedYear, selectedTech, sortBy]
  );

  const loadPage = useCallback(
    async (targetPage: number, ignoreCache = false) => {
      const key = makeKey(targetPage);
      const cached = !ignoreCache ? cacheRef.current.get(key) : undefined;
      if (cached) {
        setData(cached);
        setLoading(false);
        setError(null);
      } else {
        setLoading(true);
        setError(null);
      }

      try {
        const res = await api.getProjects({
          page: targetPage,
          pageSize: PAGE_SIZE,
          q: debouncedQuery,
          type: selectedType,
          category: selectedCategory,
          level: selectedLevel,
          year: selectedYear,
          tech: selectedTech,
          sort: sortBy,
        });
        cacheRef.current.set(key, res);
        setData(res);
        setError(null);
        if (res.page !== targetPage) setPage(res.page);

        // โหลดหน้าถัดไปล่วงหน้าแบบเบื้องหลัง (ถ้ามี)
        if (res.page < res.totalPages) {
          const nextPage = res.page + 1;
          const nextKey = makeKey(nextPage);
          if (!cacheRef.current.has(nextKey)) {
            api
              .getProjects({
                page: nextPage,
                pageSize: PAGE_SIZE,
                q: debouncedQuery,
                type: selectedType,
                category: selectedCategory,
                level: selectedLevel,
                year: selectedYear,
                tech: selectedTech,
                sort: sortBy,
              })
              .then((nextRes) => {
                cacheRef.current.set(nextKey, nextRes);
              })
              .catch(() => {
                // เพิกเฉยถ้า prefetch ไม่สำเร็จ
              });
          }
        }
      } catch (e) {
        if (!cached) {
          setError(e instanceof ApiError ? e.message : 'ไม่สามารถโหลดรายการโครงงานได้ กรุณาลองใหม่');
        }
      } finally {
        setLoading(false);
      }
    },
    [makeKey, debouncedQuery, selectedType, selectedCategory, selectedLevel, selectedYear, selectedTech, sortBy]
  );

  useEffect(() => {
    void loadPage(page);
  }, [loadPage, page]);

  // ซิงค์ยอดดาวล่าสุดจาก AppContext เมื่อผู้ใช้กดดาวในการ์ด
  const pageItems = useMemo(() => {
    const items = data?.items ?? [];
    if (contextProjects.length === 0) return items;
    const byId = new Map(contextProjects.map((p) => [p.id, p]));
    return items.map((item) => {
      const live = byId.get(item.id);
      return live ? { ...item, starsCount: live.starsCount, views: live.views } : item;
    });
  }, [data, contextProjects]);

  const availableYears = data?.facets.years ?? [];
  const availableTechnologies = data?.facets.technologies ?? [];
  const categoryCounts = data?.facets.categoryCounts ?? {};
  const totalPublishedCount = data?.facets.totalPublished ?? 0;
  const totalItems = data?.total ?? 0;
  const currentPage = data?.page ?? page;
  const totalPages = data?.totalPages ?? 1;

  const updateFilter = (setter: React.Dispatch<React.SetStateAction<string>>, value: string) => {
    setter(value);
    setPage(1);
  };

  const resetFilters = () => {
    setQuery('');
    setDebouncedQuery('');
    setSelectedType('all');
    setSelectedCategory('all');
    setSelectedLevel('all');
    setSelectedYear('all');
    setSelectedTech('all');
    setSortBy('latest');
    setPage(1);
    setSearchParams({});
  };

  const goToPage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) return;
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const paginationNumbers = useMemo(() => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages: (number | 'ellipsis')[] = [1];
    if (currentPage > 3) pages.push('ellipsis');
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (currentPage < totalPages - 2) pages.push('ellipsis');
    pages.push(totalPages);
    return pages;
  }, [currentPage, totalPages]);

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
    <div className="w-full px-3 sm:px-6 lg:px-10 xl:px-12 py-5 sm:py-10 space-y-5 sm:space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0f294a] to-[#1e3a8a] p-4 sm:p-8 text-white shadow-md">
        <h1 className="text-xl sm:text-3xl font-extrabold">
          {showCategoryShowcase ? 'หมวดหมู่และคลังผลงานโครงงาน' : 'ฐานข้อมูลโครงงานต่างๆทั้งหมด'}
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-sky-100 max-w-2xl">
          สืบค้นผลงานจากชื่อเรื่อง รหัสโครงงาน ผู้จัดทำ เทคโนโลยี หรือกรองแบบผสานตามประเภท หมวดหมู่ ชั้นปี และปีการศึกษา
        </p>

        {/* Category Pills Strip */}
        <div className="mt-4 sm:mt-5 flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => updateFilter(setSelectedCategory, 'all')}
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            ทุกหมวดหมู่ ({totalPublishedCount})
          </button>
          {[...categories]
            .sort((a, b) => a.order - b.order)
            .map((cat) => {
              const count = categoryCounts[cat.id] ?? 0;
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => updateFilter(setSelectedCategory, active ? 'all' : cat.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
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
            name="q"
            aria-label="ค้นหาผลงาน"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="What project are you looking for?"
            className="w-full min-h-11 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-11 pr-4 py-2.5 text-[15px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 shadow-2xs focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 outline-hidden"
          />
        </div>

        {/* Dribbble-style Horizontal Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Left: Toggle Filters Button + Horizontal Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              className={`min-h-11 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[15px] font-semibold transition-colors cursor-pointer ${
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
                    onChange={(e) => updateFilter(setSelectedCategory, e.target.value)}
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
                    onChange={(e) => updateFilter(setSelectedType, e.target.value)}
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
                    onChange={(e) => updateFilter(setSelectedLevel, e.target.value)}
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
                    onChange={(e) => updateFilter(setSelectedYear, e.target.value)}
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
                    onChange={(e) => updateFilter(setSelectedTech, e.target.value)}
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
              onChange={(e) => {
                setSortBy(e.target.value as SortOption);
                setPage(1);
              }}
              className="text-sm font-semibold text-slate-800 dark:text-slate-200 bg-transparent outline-hidden cursor-pointer"
            >
              <option value="latest" className="bg-white dark:bg-slate-900">ล่าสุด</option>
              <option value="popular" className="bg-white dark:bg-slate-900">ยอดนิยม</option>
              <option value="title" className="bg-white dark:bg-slate-900">ชื่อ ก-ฮ</option>
            </select>
          </div>
        </div>

        {/* Active Filter Chips */}
        {hasActiveFilter && (
          <div className="flex flex-wrap items-center gap-2">
            {query.trim() !== '' && (
              <button
                type="button"
                onClick={() => updateFilter(setQuery, '')}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-1 text-xs font-semibold text-blue-800 dark:text-sky-300 cursor-pointer"
              >
                คำค้น: {query.trim()}
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            {selectedCategory !== 'all' && (
              <button
                type="button"
                onClick={() => updateFilter(setSelectedCategory, 'all')}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-1 text-xs font-semibold text-blue-800 dark:text-sky-300 cursor-pointer"
              >
                หมวดหมู่: {categories.find((c) => c.id === selectedCategory)?.name ?? selectedCategory}
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            {selectedType !== 'all' && (
              <button
                type="button"
                onClick={() => updateFilter(setSelectedType, 'all')}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-1 text-xs font-semibold text-blue-800 dark:text-sky-300 cursor-pointer"
              >
                ประเภท: {selectedType}
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            {selectedLevel !== 'all' && (
              <button
                type="button"
                onClick={() => updateFilter(setSelectedLevel, 'all')}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-1 text-xs font-semibold text-blue-800 dark:text-sky-300 cursor-pointer"
              >
                ระดับ: {selectedLevel}
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            {selectedYear !== 'all' && (
              <button
                type="button"
                onClick={() => updateFilter(setSelectedYear, 'all')}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-1 text-xs font-semibold text-blue-800 dark:text-sky-300 cursor-pointer"
              >
                ปี: {selectedYear}
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            {selectedTech !== 'all' && (
              <button
                type="button"
                onClick={() => updateFilter(setSelectedTech, 'all')}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-1 text-xs font-semibold text-blue-800 dark:text-sky-300 cursor-pointer"
              >
                เทคโนโลยี: {selectedTech}
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-8 items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              ล้างทั้งหมด
            </button>
          </div>
        )}

        <RelatedProfiles key={query.trim()} query={query} />
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">ผลงานที่เกี่ยวข้อง</h2>

        {/* Results Count (below Filter Bar, above Cards) */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            พบผลงานทั้งหมด <strong className="text-slate-900 dark:text-white">{totalItems}</strong> รายการ
            {totalItems > 0 && (
              <span className="ml-2 text-slate-500 dark:text-slate-400">
                · หน้า <strong className="text-slate-800 dark:text-slate-200">{currentPage}</strong> จาก{' '}
                <strong className="text-slate-800 dark:text-slate-200">{totalPages}</strong>
              </span>
            )}
          </p>
          {loading && data && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-sky-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              กำลังอัปเดต...
            </span>
          )}
        </div>
      </div>

      {/* Results Grid (4 cards per row on desktop) */}
      {loading && !data ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-5">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden animate-pulse"
            >
              <div className="aspect-16/9 w-full bg-slate-200 dark:bg-slate-800" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 p-10 text-center">
          <AlertCircle className="h-10 w-10 text-rose-500 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">เกิดข้อผิดพลาดในการโหลดข้อมูล</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{error}</p>
          <button
            type="button"
            onClick={() => void loadPage(page, true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            ลองใหม่อีกครั้ง
          </button>
        </div>
      ) : pageItems.length === 0 ? (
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
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-5">
            {pageItems.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="แบ่งหน้าผลงาน"
              className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800 pt-6"
            >
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                หน้า <strong className="text-slate-900 dark:text-white">{currentPage}</strong> จาก{' '}
                <strong className="text-slate-900 dark:text-white">{totalPages}</strong> (ทั้งหมด {totalItems} รายการ)
              </p>

              <div className="flex flex-wrap items-center justify-center gap-1.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage <= 1}
                  className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  ก่อนหน้า
                </button>

                <div className="flex flex-wrap items-center justify-center gap-1">
                  {paginationNumbers.map((item, idx) =>
                    item === 'ellipsis' ? (
                      <span key={`e-${idx}`} className="px-2 text-sm text-slate-400">
                        …
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => goToPage(item)}
                        aria-current={item === currentPage ? 'page' : undefined}
                        className={`h-10 min-w-10 rounded-xl px-3 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                          item === currentPage
                            ? 'bg-blue-700 text-white shadow-xs'
                            : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {item}
                      </button>
                    )
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                >
                  ถัดไป
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </nav>
          )}
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Edit2, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CategoryIcon } from '../../components/CategoryIcon';

const ICON_OPTIONS = ['Globe', 'Bot', 'Cpu', 'BarChart3', 'Palette', 'Smartphone', 'Sparkles', 'FolderKanban'];

export const TaxonomyPage: React.FC = () => {
  const {
    categories,
    departments,
    projectTypes,
    projects,
    upsertCategory,
    deleteCategory,
    moveCategoryOrder,
    upsertDepartment,
    deleteDepartment,
    addProjectType,
    deleteProjectType,
  } = useApp();

  // Category Form State
  const [editingCatId, setEditingCatId] = useState<string | undefined>(undefined);
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catIcon, setCatIcon] = useState('Globe');
  const [catColor, setCatColor] = useState('#1d4ed8');

  // Department Form State
  const [deptCode, setDeptCode] = useState('');
  const [deptName, setDeptName] = useState('');

  // Project Type State
  const [newType, setNewType] = useState('');

  const sortedCategories = [...categories].sort((a, b) => a.order - b.order);

  const handleCatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    upsertCategory({
      id: editingCatId,
      name: catName.trim(),
      slug: catSlug.trim() || catName.trim().toLowerCase().replace(/\s+/g, '-'),
      description: catDesc.trim() || '-',
      iconName: catIcon,
      color: catColor,
      order: editingCatId
        ? categories.find((c) => c.id === editingCatId)?.order ?? categories.length + 1
        : categories.length + 1,
    });
    setEditingCatId(undefined);
    setCatName('');
    setCatSlug('');
    setCatDesc('');
    setCatIcon('Globe');
    setCatColor('#1d4ed8');
  };

  const startEditCategory = (catId: string) => {
    const found = categories.find((c) => c.id === catId);
    if (!found) return;
    setEditingCatId(found.id);
    setCatName(found.name);
    setCatSlug(found.slug);
    setCatDesc(found.description);
    setCatIcon(found.iconName);
    setCatColor(found.color);
  };

  const handleDeptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptCode.trim() || !deptName.trim()) return;
    upsertDepartment({
      code: deptCode.trim().toUpperCase(),
      name: deptName.trim(),
      order: departments.length + 1,
    });
    setDeptCode('');
    setDeptName('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[34px] sm:text-4xl font-extrabold text-slate-900 leading-tight">จัดการหมวดหมู่และแผนกวิชา</h1>
        <p className="text-[15px] text-slate-600 mt-1">
          เพิ่ม แก้ไข ลบ และจัดลำดับหมวดหมู่ผลงาน แผนกวิชา และประเภทโครงงาน
        </p>
      </div>

      {/* Categories Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
          <div className="px-4 py-4 border-b border-slate-200 bg-slate-50">
            <h2 className="text-[17px] font-semibold text-slate-900">หมวดหมู่ผลงาน ({sortedCategories.length})</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {sortedCategories.map((cat, idx) => {
              const count = projects.filter((p) => p.categoryId === cat.id).length;
              return (
                <div key={cat.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                      style={{ backgroundColor: cat.color }}
                    >
                      <CategoryIcon iconName={cat.iconName} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {cat.name}{' '}
                        <span className="text-xs font-normal text-slate-500">({count} ผลงาน)</span>
                      </p>
                      <p className="text-xs text-slate-500 truncate">{cat.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveCategoryOrder(cat.id, 'up')}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                      title="เลื่อนขึ้น"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sortedCategories.length - 1}
                      onClick={() => moveCategoryOrder(cat.id, 'down')}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                      title="เลื่อนลง"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditCategory(cat.id)}
                      className="rounded-lg border border-slate-200 p-1.5 text-blue-700 hover:bg-blue-50 cursor-pointer"
                      title="แก้ไข"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCategory(cat.id)}
                      className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="ลบ"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Add/Edit Form */}
        <form
          onSubmit={handleCatSubmit}
          className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4"
        >
          <h2 className="text-base font-bold text-slate-900">
            {editingCatId ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่ใหม่'}
          </h2>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อหมวดหมู่ *</label>
            <input
              type="text"
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="เช่น ระบบคลาวด์และความปลอดภัย"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-hidden"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">คำอธิบาย</label>
            <textarea
              rows={2}
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-hidden"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">ไอคอน</label>
              <select
                value={catIcon}
                onChange={(e) => setCatIcon(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white outline-hidden"
              >
                {ICON_OPTIONS.map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">สีประจำหมวดหมู่</label>
              <input
                type="color"
                value={catColor}
                onChange={(e) => setCatColor(e.target.value)}
                className="h-9 w-full rounded-xl border border-slate-300 p-1 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 py-2.5 text-sm font-bold text-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              {editingCatId ? 'บันทึกการแก้ไข' : 'เพิ่มหมวดหมู่'}
            </button>
            {editingCatId && (
              <button
                type="button"
                onClick={() => {
                  setEditingCatId(undefined);
                  setCatName('');
                  setCatDesc('');
                }}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                ยกเลิก
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Departments & Project Types */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">สาขา / แผนกวิชา ({departments.length})</h2>
          <div className="space-y-2">
            {departments.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
              >
                <div>
                  <span className="font-mono text-xs font-bold text-blue-700 mr-2">{d.code}</span>
                  <span className="font-semibold text-slate-800">{d.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => deleteDepartment(d.id)}
                  className="text-rose-600 hover:text-rose-700 p-1 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <form onSubmit={handleDeptSubmit} className="flex gap-2 pt-2">
            <input
              type="text"
              value={deptCode}
              onChange={(e) => setDeptCode(e.target.value)}
              placeholder="รหัส (เช่น IT)"
              className="w-24 rounded-xl border border-slate-300 px-3 py-2 text-xs outline-hidden"
            />
            <input
              type="text"
              value={deptName}
              onChange={(e) => setDeptName(e.target.value)}
              placeholder="ชื่อสาขาวิชา..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs outline-hidden"
            />
            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
            >
              เพิ่ม
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">ประเภทผลงาน ({projectTypes.length})</h2>
          <div className="flex flex-wrap gap-2">
            {projectTypes.map((pt) => (
              <span
                key={pt}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-800"
              >
                {pt}
                <button
                  type="button"
                  onClick={() => deleteProjectType(pt)}
                  className="text-rose-500 hover:text-rose-700 cursor-pointer"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2 pt-2">
            <input
              type="text"
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              placeholder="เพิ่มประเภทผลงานใหม่..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs outline-hidden"
            />
            <button
              type="button"
              onClick={() => {
                addProjectType(newType);
                setNewType('');
              }}
              className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
            >
              เพิ่ม
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

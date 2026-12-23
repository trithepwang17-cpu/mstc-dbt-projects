import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getInitials } from '../utils/helpers';

export const RelatedProfiles: React.FC<{ query: string }> = ({ query }) => {
  const { authors } = useApp();
  const [expanded, setExpanded] = useState(false);
  const matches = useMemo(() => {
    const q = query.trim().normalize('NFC').toLocaleLowerCase();
    if (!q) return [];
    return authors.filter((author) => author.name.normalize('NFC').toLocaleLowerCase().includes(q));
  }, [authors, query]);
  if (!matches.length) return null;
  return (
    <section aria-label="โปรไฟล์ที่เกี่ยวข้อง" className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Users className="h-5 w-5 text-blue-600 dark:text-sky-400" aria-hidden="true" />
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">โปรไฟล์ที่เกี่ยวข้อง</h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">{matches.length} คน</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {(expanded ? matches : matches.slice(0, 3)).map((author) => (
          <Link key={author.id} to={'/authors/' + encodeURIComponent(author.id)}
            className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 p-3 hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800 focus-visible:ring-2 focus-visible:ring-blue-500">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-sky-300 font-bold">
              {author.avatarUrl ? <img src={author.avatarUrl} alt="" className="h-full w-full object-cover" /> : getInitials(author.name)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-slate-900 dark:text-white">{author.name}</span>
              <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" /> {author.classroom}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-blue-600 dark:text-sky-400" aria-hidden="true" />
          </Link>
        ))}
      </div>
      {matches.length > 3 && (
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-sky-400 hover:underline cursor-pointer">
          {expanded ? 'แสดงน้อยลง' : 'ดูโปรไฟล์เพิ่มเติม (More)'}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </section>
  );
};
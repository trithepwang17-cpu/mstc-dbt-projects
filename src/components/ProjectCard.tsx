import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Sparkles, Star } from 'lucide-react';
import { Project } from '../types';
import { useApp } from '../context/AppContext';

interface ProjectCardProps {
  project: Project;
  compact?: boolean;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const { currentStudent, handleStarProject } = useApp();
  const isStarred = currentStudent?.starredProjectIds.includes(project.id) ?? false;

  return (
    <article className="group flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs hover:shadow-lg hover:border-blue-200 dark:hover:border-sky-700 transition-[box-shadow,border-color] duration-200">
      <div className="relative aspect-16/9 w-full overflow-hidden bg-slate-900">
        <Link to={`/projects/${project.id}`} className="block h-full w-full">
          <img
            src={project.coverImage}
            alt={project.title}
            className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        </Link>
        <div className="absolute bottom-1.5 left-1.5 sm:top-3 sm:bottom-auto sm:left-3 flex flex-wrap items-center gap-1">
          <span className="rounded-full bg-slate-950/75 backdrop-blur-xs text-white px-2.5 py-0.5 text-[11px] font-semibold">
            {project.level} · {project.academicYear}
          </span>
          {project.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/95 text-white px-2.5 py-0.5 text-[11px] font-semibold shadow-xs">
              <Sparkles className="h-3 w-3" />
              แนะนำ
            </span>
          )}
        </div>
        <div className="absolute top-1.5 right-1.5 sm:top-3 sm:right-3 flex items-center gap-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/65 px-2 py-1 text-xs font-semibold text-white backdrop-blur-xs" aria-label={`ยอดชม ${project.views}`}>
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            {project.views}
          </span>
        <button
          type="button"
          onClick={() => handleStarProject(project.id)}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur-xs transition-[background-color,color,border-color,transform] cursor-pointer ${
            isStarred
              ? 'bg-amber-400 text-slate-950 shadow-sm'
              : 'bg-slate-950/65 text-white hover:bg-slate-950/85'
          }`}
          title="บันทึกผลงาน (รูปดาว)"
        >
          <Star className={`h-3.5 w-3.5 ${isStarred ? 'fill-slate-950' : ''}`} />
          <span>{project.starsCount}</span>
        </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-3 sm:p-5">
        <Link to={`/projects/${project.id}`} className="block">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-sky-400 leading-snug line-clamp-3">
            {project.title}
          </h3>
        </Link>
        <Link
          to={`/projects/${project.id}`}
          className="mt-auto flex min-h-10 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-950/60"
        >
          ดูรายละเอียด
        </Link>
      </div>
    </article>
  );
};

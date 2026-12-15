import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Layers, Sparkles, Star } from 'lucide-react';
import { Project } from '../types';
import { useApp } from '../context/AppContext';

interface ProjectCardProps {
  project: Project;
  compact?: boolean;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, compact = false }) => {
  const { categories, authors, currentStudent, handleStarProject, openQuickView } = useApp();
  const category = categories.find((c) => c.id === project.categoryId);
  const projectAuthors = authors.filter((a) => project.authorIds.includes(a.id));
  const isStarred = currentStudent?.starredProjectIds.includes(project.id) ?? false;

  return (
    <article className="group flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs hover:shadow-lg hover:border-blue-200 dark:hover:border-sky-700 transition-all duration-200">
      <div className="relative aspect-16/9 w-full overflow-hidden bg-slate-900">
        <Link to={`/projects/${project.id}`} className="block h-full w-full">
          <img
            src={project.coverImage}
            alt={project.title}
            className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        </Link>
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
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
        <button
          type="button"
          onClick={() => handleStarProject(project.id)}
          className={`absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur-xs transition-all cursor-pointer ${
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

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
          <span className="font-mono font-semibold text-blue-700 dark:text-sky-400 shrink-0">{project.projectCode}</span>
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate min-w-0">
            <Layers className="h-3 w-3 text-teal-600 dark:text-teal-400 shrink-0" />
            <span className="truncate">{category?.name ?? project.type}</span>
          </span>
        </div>

        <Link to={`/projects/${project.id}`} className="block">
          <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-sky-400 transition-colors line-clamp-2 leading-snug">
            {project.title}
          </h3>
        </Link>

        {!compact && (
          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {project.subtitle}
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.technologies.slice(0, 3).map((tech) => (
            <span
              key={tech}
              className="rounded-md bg-sky-50 dark:bg-sky-950/60 border border-sky-100 dark:border-sky-800/70 px-2 py-0.5 text-[11px] font-medium text-sky-800 dark:text-sky-300"
            >
              {tech}
            </span>
          ))}
          {project.technologies.length > 3 && (
            <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              +{project.technologies.length - 3}
            </span>
          )}
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 min-w-0">
            {projectAuthors[0] && (
              <Link
                to={`/authors/${projectAuthors[0].id}`}
                className="text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-sky-400 truncate"
              >
                {projectAuthors[0].name}
                {projectAuthors.length > 1 ? ` และคณะ (${projectAuthors.length})` : ''}
              </Link>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
              <Eye className="h-3.5 w-3.5" />
              {project.views}
            </span>
            <button
              type="button"
              onClick={() => openQuickView(project)}
              className="rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-blue-700 dark:hover:text-sky-300 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              ดูย่อ
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

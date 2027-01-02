import type { Author, Category, DepartmentItem, Project, ScannedDocument, StaffUser, StudentUser } from './types';

export type PublicStudent = Omit<StudentUser, 'password'>;
export type PublicStaff = Omit<StaffUser, 'password'>;

export interface Bootstrap {
  projects: Project[];
  authors: Author[];
  categories: Category[];
  departments: DepartmentItem[];
  projectTypes: string[];
  currentStudent: PublicStudent | null;
  currentStaff: PublicStaff | null;
  staffNames?: string[];
}
export interface Taxonomy {
  categories: Category[];
  departments: DepartmentItem[];
  projectTypes: string[];
}

export interface ProjectQueryParams {
  page?: number;
  pageSize?: number;
  q?: string;
  type?: string;
  category?: string;
  level?: string;
  year?: string;
  tech?: string;
  sort?: 'latest' | 'popular' | 'title';
}

export interface PaginatedProjects {
  items: Project[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  facets: {
    totalPublished: number;
    years: string[];
    technologies: string[];
    categoryCounts: Record<string, number>;
  };
}

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function request<T>(method: string, path: string, body?: unknown, responseType: 'json' | 'blob' = 'json'): Promise<T> {
  let res: Response;
  const multipart = body instanceof FormData;
  try {
    res = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers: body !== undefined && !multipart ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? (multipart ? body : JSON.stringify(body)) : undefined,
    });
  } catch {
    throw new ApiError(0, 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่');
  }
  if (res.ok && responseType === 'blob') return await res.blob() as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data?.error ?? 'เกิดข้อผิดพลาด กรุณาลองใหม่');
  return data as T;
}

const get = <T,>(p: string) => request<T>('GET', p);
const post = <T,>(p: string, b: unknown = {}) => request<T>('POST', p, b);
const put = <T,>(p: string, b: unknown) => request<T>('PUT', p, b);
const patch = <T,>(p: string, b: unknown) => request<T>('PATCH', p, b);
const del = <T,>(p: string) => request<T>('DELETE', p);

export const api = {
  bootstrap: () => get<Bootstrap>('/api/bootstrap'),
  getProjects: (params: ProjectQueryParams = {}) => {
    const sp = new URLSearchParams();
    if (params.page) sp.set('page', String(params.page));
    if (params.pageSize) sp.set('pageSize', String(params.pageSize));
    if (params.q?.trim()) sp.set('q', params.q.trim());
    if (params.type && params.type !== 'all') sp.set('type', params.type);
    if (params.category && params.category !== 'all') sp.set('category', params.category);
    if (params.level && params.level !== 'all') sp.set('level', params.level);
    if (params.year && params.year !== 'all') sp.set('year', params.year);
    if (params.tech && params.tech !== 'all') sp.set('tech', params.tech);
    if (params.sort) sp.set('sort', params.sort);
    const qs = sp.toString();
    return get<PaginatedProjects>(qs ? `/api/projects?${qs}` : '/api/projects');
  },

  studentLogin: (studentCode: string, password: string) =>
    post<{ student: PublicStudent }>('/api/auth/student/login', { studentCode, password }),
  studentRegister: (payload: Record<string, unknown>) =>
    post<{ student: PublicStudent }>('/api/auth/student/register', payload),
  studentLogout: () => post('/api/auth/student/logout'),
  updateProfile: (updates: Record<string, unknown>) => patch<{ student: PublicStudent }>('/api/me/profile', updates),
  changePassword: (currentPassword: string, newPassword: string) =>
    post('/api/me/password', { currentPassword, newPassword }),

  toggleStar: (projectId: string) =>
    post<{ starred: boolean; starsCount: number }>(`/api/projects/${encodeURIComponent(projectId)}/star`),
  toggleFollow: (authorId: string) =>
    post<{ followed: boolean; author: Author }>(`/api/authors/${encodeURIComponent(authorId)}/follow`),
  countView: (projectId: string) => post(`/api/projects/${encodeURIComponent(projectId)}/view`),

  staffLogin: (username: string, password: string) =>
    post<{ staff: PublicStaff }>('/api/auth/staff/login', { username, password }),
  staffLogout: () => post('/api/auth/staff/logout'),

  getScannedDocuments: () => get<{ documents: ScannedDocument[] }>('/api/admin/scanned-documents'),
  saveScannedDocument: (name: string, pageCount: number, pdf: Blob) => {
    const form = new FormData();
    form.set('name', name);
    form.set('pageCount', String(pageCount));
    form.set('pdf', pdf, 'scan.pdf');
    return post<{ document: ScannedDocument }>('/api/admin/scanned-documents', form);
  },
  getScannedDocumentFile: (id: string) =>
    request<Blob>('GET', `/api/admin/scanned-documents/${encodeURIComponent(id)}/file`, undefined, 'blob'),

  saveProject: (project: unknown) => put<{ project: Project }>('/api/admin/projects', project),
  deleteProject: (id: string) => del(`/api/admin/projects/${encodeURIComponent(id)}`),
  setProjectStatus: (id: string, status: string, note?: string) =>
    post<{ project: Project }>(`/api/admin/projects/${encodeURIComponent(id)}/status`, { status, note }),
  saveAuthor: (author: unknown) => put<{ author: Author }>('/api/admin/authors', author),

  saveCategory: (c: unknown) => put<Taxonomy>('/api/admin/categories', c),
  deleteCategory: (id: string) => del<Taxonomy>(`/api/admin/categories/${encodeURIComponent(id)}`),
  moveCategory: (id: string, direction: 'up' | 'down') =>
    post<Taxonomy>(`/api/admin/categories/${encodeURIComponent(id)}/move`, { direction }),
  saveDepartment: (d: unknown) => put<Taxonomy>('/api/admin/departments', d),
  deleteDepartment: (id: string) => del<Taxonomy>(`/api/admin/departments/${encodeURIComponent(id)}`),
  addProjectType: (name: string) => post<Taxonomy>('/api/admin/project-types', { name }),
  deleteProjectType: (name: string) => del<Taxonomy>(`/api/admin/project-types/${encodeURIComponent(name)}`),
};

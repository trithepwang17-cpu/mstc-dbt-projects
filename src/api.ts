import type { Author, Category, DepartmentItem, Project, StaffUser, StudentUser } from './types';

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
}
export interface Taxonomy {
  categories: Category[];
  departments: DepartmentItem[];
  projectTypes: string[];
}

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่');
  }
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

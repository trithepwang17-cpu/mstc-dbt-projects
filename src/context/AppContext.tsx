import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Author,
  Category,
  DepartmentItem,
  EducationLevel,
  PendingAuthAction,
  Project,
  ProjectStatus,
  StudentUser,
  ToastItem,
} from '../types';
import { api, ApiError, type PublicStaff, type PublicStudent, type Taxonomy } from '../api';

interface RegisterStudentPayload {
  studentCode: string;
  password: string;
  name: string;
  level: EducationLevel;
  classroom: string;
}

type Result = { ok: boolean; error?: string };

interface AppContextValue {
  projects: Project[];
  authors: Author[];
  categories: Category[];
  departments: DepartmentItem[];
  projectTypes: string[];
  currentStudent: PublicStudent | null;
  currentStaff: PublicStaff | null;

  // Modals & notifications
  authModalOpen: boolean;
  pendingAction: PendingAuthAction | null;
  openAuthModal: (action?: PendingAuthAction | null) => void;
  closeAuthModal: () => void;
  quickViewProject: Project | null;
  openQuickView: (project: Project) => void;
  closeQuickView: () => void;
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;

  // Student auth & profile actions
  loginStudent: (studentCode: string, password: string) => Promise<Result>;
  registerStudent: (payload: RegisterStudentPayload) => Promise<Result>;
  logoutStudent: () => Promise<void>;
  updateStudentProfile: (updates: Partial<Pick<StudentUser, 'name' | 'level' | 'classroom' | 'bio' | 'avatarUrl' | 'contacts'>>) => Promise<void>;
  changeStudentPassword: (currentPassword: string, newPassword: string) => Promise<Result>;

  // Interactive gated actions
  handleStarProject: (projectId: string) => void;
  handleFollowAuthor: (authorId: string, authorName: string) => void;
  handleDownloadAttachment: (projectId: string, attachmentId: string, fileName: string) => void;
  incrementProjectView: (projectId: string) => void;

  // Staff auth & admin mutations
  loginStaff: (username: string, password: string) => Promise<Result>;
  logoutStaff: () => Promise<void>;
  upsertProject: (project: Omit<Project, 'id' | 'views' | 'starsCount' | 'createdAt' | 'updatedAt'> & { id?: string }) => Promise<Project | null>;
  deleteProject: (projectId: string) => Promise<void>;
  updateProjectStatus: (projectId: string, status: ProjectStatus, note?: string) => Promise<void>;
  upsertCategory: (category: Omit<Category, 'id'> & { id?: string }) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  moveCategoryOrder: (categoryId: string, direction: 'up' | 'down') => Promise<void>;
  upsertDepartment: (dept: Omit<DepartmentItem, 'id'> & { id?: string }) => Promise<void>;
  deleteDepartment: (deptId: string) => Promise<void>;
  addProjectType: (typeName: string) => Promise<void>;
  deleteProjectType: (typeName: string) => Promise<void>;
  upsertAuthor: (author: Omit<Author, 'id' | 'joinedAt' | 'followersCount'> & { id?: string }) => Promise<Author | null>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const errMsg = (e: unknown) => (e instanceof ApiError ? e.message : 'เกิดข้อผิดพลาด กรุณาลองใหม่');

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [projectTypes, setProjectTypes] = useState<string[]>([]);
  const [currentStudent, setCurrentStudent] = useState<PublicStudent | null>(null);
  const [currentStaff, setCurrentStaff] = useState<PublicStaff | null>(null);

  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAuthAction | null>(null);
  const [quickViewProject, setQuickViewProject] = useState<Project | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3600);
  }, []);

  // รันคำสั่งที่เรียก API; ถ้าพลาดให้แจ้งเตือนแล้วคืน null
  const attempt = useCallback(
    async <T,>(fn: () => Promise<T>): Promise<T | null> => {
      try {
        return await fn();
      } catch (e) {
        showToast(errMsg(e), 'error');
        return null;
      }
    },
    [showToast]
  );

  // ---------- โหลดข้อมูลจากเซิร์ฟเวอร์ (Turso) ----------
  const refresh = useCallback(async () => {
    const d = await api.bootstrap();
    setProjects(d.projects);
    setAuthors(d.authors);
    setCategories(d.categories);
    setDepartments(d.departments);
    setProjectTypes(d.projectTypes);
    setCurrentStudent(d.currentStudent);
    setCurrentStaff(d.currentStaff);
  }, []);

  const initialLoad = useCallback(() => {
    setLoadState('loading');
    refresh().then(() => setLoadState('ready')).catch(() => setLoadState('error'));
  }, [refresh]);

  useEffect(() => initialLoad(), [initialLoad]);

  const applyTaxonomy = useCallback((t: Taxonomy) => {
    setCategories(t.categories);
    setDepartments(t.departments);
    setProjectTypes(t.projectTypes);
  }, []);

  const openAuthModal = useCallback((action: PendingAuthAction | null = null) => {
    setPendingAction(action);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setPendingAction(null);
  }, []);

  const openQuickView = useCallback((project: Project) => setQuickViewProject(project), []);
  const closeQuickView = useCallback(() => setQuickViewProject(null), []);

  // ---------- ดาว / ติดตาม / ดาวน์โหลด ----------
  const executeStar = useCallback(
    async (projectId: string) => {
      const r = await attempt(() => api.toggleStar(projectId));
      if (!r) return;
      setCurrentStudent((s) =>
        s
          ? {
              ...s,
              starredProjectIds: r.starred
                ? [...new Set([...s.starredProjectIds, projectId])]
                : s.starredProjectIds.filter((id) => id !== projectId),
            }
          : s
      );
      setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, starsCount: r.starsCount } : p)));
      setQuickViewProject((prev) => (prev && prev.id === projectId ? { ...prev, starsCount: r.starsCount } : prev));
      showToast(r.starred ? 'บันทึกผลงานลงรายการดาวเรียบร้อยแล้ว' : 'นำออกจากรายการผลงานที่บันทึกไว้แล้ว', 'success');
    },
    [attempt, showToast]
  );

  const executeFollow = useCallback(
    async (authorId: string, authorName: string) => {
      const r = await attempt(() => api.toggleFollow(authorId));
      if (!r) return;
      setCurrentStudent((s) =>
        s
          ? {
              ...s,
              followedAuthorIds: r.followed
                ? [...new Set([...s.followedAuthorIds, authorId])]
                : s.followedAuthorIds.filter((id) => id !== authorId),
            }
          : s
      );
      // เซิร์ฟเวอร์ส่งช่องทางติดต่อกลับมาเฉพาะเมื่อติดตามอยู่
      setAuthors((prev) => prev.map((a) => (a.id === authorId ? r.author : a)));
      showToast(
        r.followed ? `ติดตามผู้จัดทำ ${authorName} และปลดล็อกช่องทางติดต่อแล้ว` : `ยกเลิกการติดตาม ${authorName} แล้ว`,
        'success'
      );
    },
    [attempt, showToast]
  );

  const executeDownload = useCallback(
    (projectId: string, attachmentId: string, fileName: string) => {
      const project = projects.find((p) => p.id === projectId);
      const attachment = project?.attachments.find((a) => a.id === attachmentId);
      const content = [
        'ฐานข้อมูลโครงงาน สาขาเทคโนโลยีธุรกิจดิจิทัล วิทยาลัยเทคนิคแม่สอด',
        '==============================================================',
        `รหัสโครงงาน: ${project?.projectCode ?? '-'}`,
        `ชื่อโครงงาน: ${project?.title ?? '-'}`,
        `ไฟล์เอกสาร: ${fileName} (${attachment?.size ?? '-'})`,
        '',
        'บทคัดย่อ:',
        project?.abstract ?? '-',
        '',
        'หมายเหตุ: เอกสารฉบับย่อที่สร้างจากระบบคลังโครงงาน',
      ].join('\n');

      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`กำลังดาวน์โหลด "${fileName}"`, 'success');
    },
    [projects, showToast]
  );

  const runPendingAction = useCallback(
    (action: PendingAuthAction | null) => {
      if (!action) return;
      if (action.type === 'star') void executeStar(action.projectId);
      else if (action.type === 'follow') void executeFollow(action.authorId, action.authorName);
      else if (action.type === 'download') executeDownload(action.projectId, action.attachmentId, action.fileName);
    },
    [executeStar, executeFollow, executeDownload]
  );

  // ---------- นักศึกษา: เข้าสู่ระบบ / สมัคร / โปรไฟล์ ----------
  const afterStudentAuth = useCallback(
    async (student: PublicStudent, welcome: string) => {
      setCurrentStudent(student);
      const actionToRun = pendingAction;
      setAuthModalOpen(false);
      setPendingAction(null);
      showToast(welcome, 'success');
      // โหลดใหม่เพื่อปลดล็อกข้อมูลที่เห็นได้เฉพาะผู้ล็อกอิน (เช่น ช่องทางติดต่อของโปรไฟล์ตนเอง)
      await refresh().catch(() => undefined);
      if (actionToRun) window.setTimeout(() => runPendingAction(actionToRun), 120);
    },
    [pendingAction, refresh, runPendingAction, showToast]
  );

  const loginStudent = useCallback(
    async (studentCode: string, password: string): Promise<Result> => {
      try {
        const { student } = await api.studentLogin(studentCode, password);
        await afterStudentAuth(student, `ยินดีต้อนรับ ${student.name}`);
        return { ok: true };
      } catch (e) {
        return { ok: false, error: errMsg(e) };
      }
    },
    [afterStudentAuth]
  );

  const registerStudent = useCallback(
    async (payload: RegisterStudentPayload): Promise<Result> => {
      try {
        const { student } = await api.studentRegister({ ...payload });
        await afterStudentAuth(student, `ลงทะเบียนสำเร็จ ยินดีต้อนรับ ${student.name}`);
        return { ok: true };
      } catch (e) {
        return { ok: false, error: errMsg(e) };
      }
    },
    [afterStudentAuth]
  );

  const logoutStudent = useCallback(async () => {
    await attempt(() => api.studentLogout());
    setCurrentStudent(null);
    await refresh().catch(() => undefined); // ซ่อนช่องทางติดต่อที่ปลดล็อกไว้
    showToast('ออกจากระบบนักศึกษาเรียบร้อยแล้ว', 'info');
  }, [attempt, refresh, showToast]);

  const updateStudentProfile = useCallback(
    async (updates: Partial<Pick<StudentUser, 'name' | 'level' | 'classroom' | 'bio' | 'avatarUrl' | 'contacts'>>) => {
      const r = await attempt(() => api.updateProfile(updates));
      if (!r) return;
      setCurrentStudent(r.student);
      await refresh().catch(() => undefined);
      showToast('บันทึกข้อมูลโปรไฟล์ส่วนตัวเรียบร้อยแล้ว', 'success');
    },
    [attempt, refresh, showToast]
  );

  const changeStudentPassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<Result> => {
      try {
        await api.changePassword(currentPassword, newPassword);
        showToast('เปลี่ยนรหัสผ่านเรียบร้อยแล้ว', 'success');
        return { ok: true };
      } catch (e) {
        return { ok: false, error: errMsg(e) };
      }
    },
    [showToast]
  );

  const handleStarProject = useCallback(
    (projectId: string) => {
      if (!currentStudent) return openAuthModal({ type: 'star', projectId });
      void executeStar(projectId);
    },
    [currentStudent, openAuthModal, executeStar]
  );

  const handleFollowAuthor = useCallback(
    (authorId: string, authorName: string) => {
      if (!currentStudent) return openAuthModal({ type: 'follow', authorId, authorName });
      void executeFollow(authorId, authorName);
    },
    [currentStudent, openAuthModal, executeFollow]
  );

  const handleDownloadAttachment = useCallback(
    (projectId: string, attachmentId: string, fileName: string) => {
      if (!currentStudent) return openAuthModal({ type: 'download', projectId, attachmentId, fileName });
      executeDownload(projectId, attachmentId, fileName);
    },
    [currentStudent, openAuthModal, executeDownload]
  );

  const incrementProjectView = useCallback((projectId: string) => {
    setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, views: p.views + 1 } : p)));
    api.countView(projectId).catch(() => undefined);
  }, []);

  // ---------- เจ้าหน้าที่ ----------
  const loginStaff = useCallback(
    async (username: string, password: string): Promise<Result> => {
      try {
        const { staff } = await api.staffLogin(username, password);
        setCurrentStaff(staff);
        await refresh().catch(() => undefined); // เจ้าหน้าที่เห็นโครงงานทุกสถานะ
        showToast(`เข้าสู่ระบบในฐานะ ${staff.name} (${staff.roleLabel})`, 'success');
        return { ok: true };
      } catch (e) {
        return { ok: false, error: errMsg(e) };
      }
    },
    [refresh, showToast]
  );

  const logoutStaff = useCallback(async () => {
    await attempt(() => api.staffLogout());
    setCurrentStaff(null);
    await refresh().catch(() => undefined); // กลับไปเห็นเฉพาะโครงงานที่เผยแพร่
    showToast('ออกจากระบบเจ้าหน้าที่แล้ว', 'info');
  }, [attempt, refresh, showToast]);

  const upsertProject = useCallback(
    async (data: Omit<Project, 'id' | 'views' | 'starsCount' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
      const r = await attempt(() => api.saveProject(data));
      if (!r) return null;
      setProjects((prev) => {
        const exists = prev.some((p) => p.id === r.project.id);
        return exists ? prev.map((p) => (p.id === r.project.id ? r.project : p)) : [r.project, ...prev];
      });
      showToast(data.id ? 'บันทึกการแก้ไขโครงงานเรียบร้อยแล้ว' : 'เพิ่มโครงงานใหม่เข้าสู่ระบบเรียบร้อยแล้ว', 'success');
      return r.project;
    },
    [attempt, showToast]
  );

  const deleteProject = useCallback(
    async (projectId: string) => {
      const r = await attempt(() => api.deleteProject(projectId));
      if (!r) return;
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      showToast('ลบรายการโครงงานเรียบร้อยแล้ว', 'info');
    },
    [attempt, showToast]
  );

  const updateProjectStatus = useCallback(
    async (projectId: string, status: ProjectStatus, note?: string) => {
      const r = await attempt(() => api.setProjectStatus(projectId, status, note));
      if (!r) return;
      setProjects((prev) => prev.map((p) => (p.id === projectId ? r.project : p)));
      const labelMap: Record<ProjectStatus, string> = {
        published: 'อนุมัติเผยแพร่สู่คลังสาธารณะแล้ว',
        pending: 'ส่งเข้าคิวรออนุมัติแล้ว',
        revision: 'ส่งกลับให้ผู้จัดทำแก้ไขแล้ว',
        draft: 'ย้ายเป็นฉบับร่างแล้ว',
      };
      showToast(labelMap[status], status === 'published' ? 'success' : 'info');
    },
    [attempt, showToast]
  );

  const upsertCategory = useCallback(
    async (cat: Omit<Category, 'id'> & { id?: string }) => {
      const r = await attempt(() => api.saveCategory(cat));
      if (!r) return;
      applyTaxonomy(r);
      showToast(cat.id ? 'อัปเดตหมวดหมู่เรียบร้อยแล้ว' : 'เพิ่มหมวดหมู่ใหม่เรียบร้อยแล้ว', 'success');
    },
    [attempt, applyTaxonomy, showToast]
  );

  const deleteCategory = useCallback(
    async (categoryId: string) => {
      const r = await attempt(() => api.deleteCategory(categoryId));
      if (!r) return;
      applyTaxonomy(r);
      showToast('ลบหมวดหมู่เรียบร้อยแล้ว', 'info');
    },
    [attempt, applyTaxonomy, showToast]
  );

  const moveCategoryOrder = useCallback(
    async (categoryId: string, direction: 'up' | 'down') => {
      const r = await attempt(() => api.moveCategory(categoryId, direction));
      if (r) applyTaxonomy(r);
    },
    [attempt, applyTaxonomy]
  );

  const upsertDepartment = useCallback(
    async (dept: Omit<DepartmentItem, 'id'> & { id?: string }) => {
      const r = await attempt(() => api.saveDepartment(dept));
      if (!r) return;
      applyTaxonomy(r);
      showToast(dept.id ? 'บันทึกข้อมูลแผนกวิชาเรียบร้อยแล้ว' : 'เพิ่มแผนกวิชาใหม่เรียบร้อยแล้ว', 'success');
    },
    [attempt, applyTaxonomy, showToast]
  );

  const deleteDepartment = useCallback(
    async (deptId: string) => {
      const r = await attempt(() => api.deleteDepartment(deptId));
      if (!r) return;
      applyTaxonomy(r);
      showToast('ลบแผนกวิชาเรียบร้อยแล้ว', 'info');
    },
    [attempt, applyTaxonomy, showToast]
  );

  const addProjectType = useCallback(
    async (typeName: string) => {
      const trimmed = typeName.trim();
      if (!trimmed) return;
      const r = await attempt(() => api.addProjectType(trimmed));
      if (!r) return;
      applyTaxonomy(r);
      showToast(`เพิ่มประเภทผลงาน "${trimmed}" แล้ว`, 'success');
    },
    [attempt, applyTaxonomy, showToast]
  );

  const deleteProjectType = useCallback(
    async (typeName: string) => {
      const r = await attempt(() => api.deleteProjectType(typeName));
      if (!r) return;
      applyTaxonomy(r);
      showToast(`ลบประเภทผลงาน "${typeName}" แล้ว`, 'info');
    },
    [attempt, applyTaxonomy, showToast]
  );

  const upsertAuthor = useCallback(
    async (authorData: Omit<Author, 'id' | 'joinedAt' | 'followersCount'> & { id?: string }) => {
      const r = await attempt(() => api.saveAuthor(authorData));
      if (!r) return null;
      setAuthors((prev) =>
        prev.some((a) => a.id === r.author.id) ? prev.map((a) => (a.id === r.author.id ? r.author : a)) : [...prev, r.author]
      );
      return r.author;
    },
    [attempt]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      projects, authors, categories, departments, projectTypes, currentStudent, currentStaff,
      authModalOpen, pendingAction, openAuthModal, closeAuthModal, quickViewProject, openQuickView, closeQuickView,
      toasts, showToast, dismissToast,
      loginStudent, registerStudent, logoutStudent, updateStudentProfile, changeStudentPassword,
      handleStarProject, handleFollowAuthor, handleDownloadAttachment, incrementProjectView,
      loginStaff, logoutStaff, upsertProject, deleteProject, updateProjectStatus,
      upsertCategory, deleteCategory, moveCategoryOrder, upsertDepartment, deleteDepartment,
      addProjectType, deleteProjectType, upsertAuthor,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      projects, authors, categories, departments, projectTypes, currentStudent, currentStaff,
      authModalOpen, pendingAction, quickViewProject, toasts,
      loginStudent, registerStudent, logoutStudent, updateStudentProfile, changeStudentPassword,
      handleStarProject, handleFollowAuthor, handleDownloadAttachment,
      loginStaff, logoutStaff, upsertProject, deleteProject, updateProjectStatus,
      upsertCategory, deleteCategory, moveCategoryOrder, upsertDepartment, deleteDepartment,
      addProjectType, deleteProjectType, upsertAuthor,
    ]
  );

  if (loadState !== 'ready') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-6 text-center">
        {loadState === 'loading' ? (
          <p className="text-slate-600">กำลังโหลดข้อมูลโครงงาน...</p>
        ) : (
          <>
            <p className="text-slate-700">ไม่สามารถเชื่อมต่อฐานข้อมูลได้ในขณะนี้</p>
            <button
              onClick={initialLoad}
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              ลองใหม่อีกครั้ง
            </button>
          </>
        )}
      </div>
    );
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

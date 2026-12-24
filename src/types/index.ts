export type EducationLevel = 'ปวช.' | 'ปวส.';

export type ProjectStatus = 'published' | 'pending' | 'revision' | 'draft';

export type StaffRole = 'Admin' | 'Reviewer' | 'Staff';

export interface AuthorContacts {
  facebook?: string;
  line?: string;
  github?: string;
  portfolio?: string;
}

export interface Author {
  id: string;
  studentCode: string;
  name: string;
  level: EducationLevel;
  classroom: string;
  department: string;
  bio: string;
  avatarUrl?: string;
  skills: string[];
  contacts: AuthorContacts;
  joinedAt: string;
  followersCount: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  color: string;
  order: number;
}

export interface DepartmentItem {
  id: string;
  code: string;
  name: string;
  order: number;
}

export interface ProjectAttachment {
  id: string;
  name: string;
  size: string;
  type: 'PDF' | 'DOCX' | 'ZIP' | 'SLIDES';
  contentSummary?: string;
}

export interface ScannedDocument {
  id: string;
  name: string;
  pageCount: number;
  size: number;
  createdBy: string;
  createdAt: string;
}

export interface ReviewNote {
  id: string;
  reviewerName: string;
  reviewerRole: string;
  action: 'approved' | 'revision' | 'submitted';
  note: string;
  createdAt: string;
}

export interface Project {
  id: string;
  projectCode: string;
  title: string;
  subtitle: string;
  type: string;
  categoryId: string;
  departmentName: string;
  level: EducationLevel;
  academicYear: string;
  status: ProjectStatus;
  featured: boolean;
  coverImage: string;
  gallery: string[];
  abstract: string;
  background: string;
  objectives: string[];
  methodology: string[];
  benefits: string[];
  authorIds: string[];
  advisor: string;
  technologies: string[];
  attachments: ProjectAttachment[];
  views: number;
  starsCount: number;
  reviewNotes: ReviewNote[];
  createdAt: string;
  updatedAt: string;
}

export interface StudentUser {
  id: string;
  studentCode: string;
  password: string;
  name: string;
  level: EducationLevel;
  classroom: string;
  department: string;
  bio: string;
  avatarUrl?: string;
  contacts: AuthorContacts;
  starredProjectIds: string[];
  followedAuthorIds: string[];
  linkedAuthorId?: string;
  joinedAt: string;
}

export interface StaffUser {
  id: string;
  username: string;
  password: string;
  name: string;
  role: StaffRole;
  roleLabel: string;
  position: string;
}

export type PendingAuthAction =
  | { type: 'star'; projectId: string }
  | { type: 'follow'; authorId: string; authorName: string }
  | { type: 'download'; projectId: string; attachmentId: string; fileName: string }
  | { type: 'profile' };

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

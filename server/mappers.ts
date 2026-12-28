import type { Row } from '@libsql/client';
import type { Author, Category, DepartmentItem, Project, ScannedDocument, StaffUser, StudentUser } from '../src/types';

const parse = <T>(v: unknown, fallback: T): T => {
  try { return typeof v === 'string' ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
};
const str = (v: unknown) => (v == null ? '' : String(v));
const num = (v: unknown) => Number(v ?? 0);

export const toCategory = (r: Row): Category => ({
  id: str(r.category_id), name: str(r.name), slug: str(r.slug), description: str(r.description),
  iconName: str(r.icon_name), color: str(r.color), order: num(r.sort_order),
});

export const toDepartment = (r: Row): DepartmentItem => ({
  id: str(r.department_id), code: str(r.code), name: str(r.name), order: num(r.sort_order),
});

export const toAuthor = (r: Row, withContacts: boolean): Author => ({
  id: str(r.author_id), studentCode: str(r.student_code), name: str(r.name),
  level: str(r.level) as Author['level'], classroom: str(r.classroom), department: str(r.department),
  bio: str(r.bio), avatarUrl: r.avatar_url == null ? undefined : str(r.avatar_url),
  skills: parse<string[]>(r.skills, []),
  contacts: withContacts ? parse(r.contacts, {}) : {},
  joinedAt: str(r.joined_at), followersCount: num(r.followers_count),
});

export const toProject = (r: Row): Project => ({
  id: str(r.project_id), projectCode: str(r.project_code), title: str(r.title), subtitle: str(r.subtitle),
  type: str(r.type), categoryId: str(r.category_id), departmentName: str(r.department_name),
  level: str(r.level) as Project['level'], academicYear: str(r.academic_year),
  status: str(r.status) as Project['status'], featured: num(r.featured) === 1,
  coverImage: str(r.cover_image), gallery: parse(r.gallery, []), abstract: str(r.abstract),
  background: str(r.background), objectives: parse(r.objectives, []), methodology: parse(r.methodology, []),
  benefits: parse(r.benefits, []), authorIds: parse(r.author_ids, []), advisor: str(r.advisor),
  technologies: parse(r.technologies, []), attachments: parse(r.attachments, []),
  views: num(r.views), starsCount: num(r.stars_count), reviewNotes: parse(r.review_notes, []),
  createdAt: str(r.created_at), updatedAt: str(r.updated_at),
});

// ไม่ส่ง password / password_hash ออกไปยัง client เด็ดขาด
export type PublicStudent = Omit<StudentUser, 'password'>;
export const toStudent = (r: Row, starred: string[], followed: string[]): PublicStudent => ({
  id: str(r.student_id), studentCode: str(r.student_code), name: str(r.name),
  level: str(r.level) as StudentUser['level'], classroom: str(r.classroom), department: str(r.department),
  bio: str(r.bio), avatarUrl: r.avatar_url == null ? undefined : str(r.avatar_url),
  contacts: parse(r.contacts, {}), starredProjectIds: starred, followedAuthorIds: followed,
  linkedAuthorId: r.linked_author_id == null ? undefined : str(r.linked_author_id),
  joinedAt: str(r.joined_at),
});

export type PublicStaff = Omit<StaffUser, 'password'>;
export const toStaff = (r: Row): PublicStaff => ({
  id: str(r.staff_id), username: str(r.username), name: str(r.name),
  role: str(r.role) as StaffUser['role'], roleLabel: str(r.role_label), position: str(r.position),
});

export const toScannedDocument = (r: Row): ScannedDocument => ({
  id: str(r.scanned_document_id), name: str(r.name), pageCount: num(r.page_count), size: num(r.size),
  createdBy: str(r.created_by), createdAt: str(r.created_at),
});

export const j = (v: unknown) => JSON.stringify(v ?? null);

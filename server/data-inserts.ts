export const CATEGORIES_INSERT = 'INSERT INTO categories (category_id,name,slug,description,icon_name,color,sort_order) VALUES (?,?,?,?,?,?,?)';

export const DEPARTMENTS_INSERT = 'INSERT INTO departments (department_id,code,name,sort_order) VALUES (?,?,?,?)';

export const AUTHORS_INSERT = 'INSERT INTO authors (author_id,student_code,name,level,classroom,department,bio,avatar_url,skills,contacts,joined_at,followers_count) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)';

export const PROJECTS_INSERT = `INSERT INTO projects (project_id,project_code,title,subtitle,type,category_id,department_name,level,academic_year,status,featured,cover_image,gallery,abstract,background,objectives,methodology,benefits,author_ids,advisor,technologies,attachments,views,stars_count,review_notes,created_at,updated_at) VALUES (${Array(27).fill('?').join(',')})`;

export const replaceInsert = (sql: string) => sql.replace(/^INSERT INTO/, 'INSERT OR REPLACE INTO');

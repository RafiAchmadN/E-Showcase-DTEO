export type UserRole = 'ADMIN' | 'DOSEN' | 'MAHASISWA';

export interface User {
  id: string;
  email: string;
  fullName: string;
  nim?: string;
  role: UserRole;
  avatarUrl?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  batchYear: number;
  thumbnailUrl?: string;
  videoUrl?: string;
  status: 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'REJECTED';
  supervisor?: User;
  members?: User[];
  images?: ProjectImage[];
  features?: ProjectFeature[];
  tools?: ProjectTool[];
  group?: Group;
  createdAt: string;
}

export interface ProjectImage {
  id: string;
  url: string;
  caption?: string;
  order: number;
}

export interface ProjectFeature {
  id: string;
  title: string;
  description: string;
}

export interface ProjectTool {
  id: string;
  name: string;
}

export interface Group {
  id: string;
  name: string;
  semester: number;
  department: string;
  supervisor?: User;
  members?: User[];
}

export interface Document {
  id: string;
  type: 'CHARTER' | 'LOGBOOK' | 'REPORT' | 'CORRELATION';
  fileUrl?: string;
  status: 'NOT_UPLOADED' | 'SUBMITTED' | 'APPROVED';
  submittedAt?: string;
}

export interface LogbookEntry {
  id: string;
  title: string;
  description: string;
  category: 'Development' | 'Meeting' | 'Research';
  date: string;
  week: number;
  attachments?: string[];
  createdBy?: User;
}

export interface Assessment {
  id: string;
  score: number;
  feedback?: string;
  criteria?: Record<string, number>;
  project?: Project;
  assessor?: User;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'GENERAL' | 'DEADLINE';
  createdBy?: User;
  createdAt: string;
  expiresAt?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

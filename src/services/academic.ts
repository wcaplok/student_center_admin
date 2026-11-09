import { authStorage } from '@/utils/storage/authStorage';

export type Role = 'admin' | 'teacher' | 'student' | 'manager' | 'assistant' | 'parent';
export type StudentStatus = 'active' | 'graduated' | 'suspended';
export interface Student {
  id: string;
  studentCode: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  major: string;
  className: string;
  enrollmentYear: number;
  status: StudentStatus;
  address: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}
export type StudentInput = Omit<Student, 'id' | 'createdAt' | 'updatedAt'>;
export interface Account {
  canGrade: boolean;
  branchIds: string[];
  classIds: string[];
  studentIds: string[];
  avatar: string;
  id: string;
  username: string;
  email: string;
  roles: Role[];
  role: Role;
  studentId: string | null;
  status: 'active' | 'inactive';
  lastLogin: string;
  createdAt: string;
}
export interface RoleDefinition {
  code: Role;
  name: string;
  description: string;
  permissions: string[];
  scope: string;
}
export interface Overview {
  total: number;
  active: number;
  graduated: number;
  suspended: number;
  majors: { name: string; count: number }[];
  classes: { name: string; count: number }[];
  recent: Student[];
}
export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

// FE and BE communicate only through HTTP. VITE_API_URL may be an absolute API
// origin for separate hosting, or empty to use the development/reverse proxy.
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = authStorage.getToken();
  const response = await fetch(`${(import.meta.env.VITE_API_URL || '').replace(/\/$/, '')}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || payload?.code !== 200) {
    if (response.status === 401 && path !== '/api/auth/login') window.dispatchEvent(new Event('session-expired'));
    throw new ApiError(payload?.message || `Request failed (${response.status})`, response.status);
  }
  return payload.data as T;
}
export const body = (data: unknown) => JSON.stringify(data);
export const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong. Please try again.';
export const roleLabels: Record<Role, string> = { admin: 'Administrator', teacher: 'Teacher', student: 'Student', manager: 'Branch manager', assistant: 'Teaching assistant', parent: 'Parent' };
export const statusColors: Record<StudentStatus, string> = { active: 'green', graduated: 'blue', suspended: 'orange' };
export const statusLabels: Record<StudentStatus, string> = { active: 'Active', graduated: 'Graduated', suspended: 'Suspended' };
export type StudentOption = Pick<Student, 'id' | 'studentCode' | 'fullName'>;

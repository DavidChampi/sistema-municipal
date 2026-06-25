export type { User } from '../../types/auth';

export interface UserFilters {
  search?: string;
  status?: string;
  role?: string;
  page?: number;
  per_page?: number;
  sort?: string;
  type?: 'citizen' | 'institutional';
  include_deleted?: boolean;
}

export interface UserFormData {
  first_name: string;
  last_name: string;
  identity_document: string;
  email: string;
  password?: string;
  birth_date?: string;
  gender?: string;
  phone?: string;
  address?: string;
  sector?: string;
  role: string;
}



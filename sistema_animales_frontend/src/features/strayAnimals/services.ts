import api from '../../api/axios';
import type { PaginatedResponse } from '../../shared/types/api';

export interface StrayAnimal {
  id: number;
  species_id: number;
  description?: string;
  location: string;
  latitude?: number;
  longitude?: number;
  status: string;
  risk_level?: string;
  estimated_age?: string;
  color?: string;
  size?: string;
  health_condition?: string;
  notes?: string;
  reported_by: number;
  created_at: string;
  species?: { id: number; name: string };
  reporter?: { id: number; first_name: string; last_name: string };
  photos?: { id: number; url: string }[];
}

export interface StrayAnimalFormData {
  species_id: number | string;
  breed_id?: number | string;
  approx_gender: string;
  description?: string;
  location: string;
  risk_level?: string;
  estimated_age?: string;
  color?: string;
  size?: string;
  health_condition?: string;
  notes?: string;
}

type StrayAnimalListParams = {
  page?: number;
  per_page?: number;
  search?: string;
  status?: string;
};

export const strayAnimalService = {
  list: (params: StrayAnimalListParams = {}) =>
    api.get<PaginatedResponse<StrayAnimal>>('/stray-animals', { params }),
  get: (id: number) =>
    api.get<StrayAnimal>(`/stray-animals/${id}`),
  create: (data: StrayAnimalFormData) =>
    api.post<StrayAnimal>('/stray-animals', data),
  update: (id: number, data: Partial<StrayAnimalFormData>) =>
    api.put<StrayAnimal>(`/stray-animals/${id}`, data),
  updateStatus: (id: number, status: string) =>
    api.patch(`/stray-animals/${id}/status`, { status }),
  delete: (id: number) =>
    api.delete(`/stray-animals/${id}`),
  addPhotos: (id: number, urls: string[]) =>
    api.post(`/stray-animals/${id}/photos`, { urls }),
};

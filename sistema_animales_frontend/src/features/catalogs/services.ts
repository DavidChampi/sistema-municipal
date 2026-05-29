import api from '../../api/axios';
import type { Species, Breed, CampaignType } from './types';

export const catalogService = {
  // SPECIES
  getSpecies: () => api.get<Species[]>('/catalogs/species'),
  createSpecies: (data: { name: string }) => api.post<Species>('/catalogs/species', data),
  updateSpecies: (id: number, data: { name?: string; active?: boolean }) =>
    api.put<Species>(`/catalogs/species/${id}`, data),
  deleteSpecies: (id: number, password: string) =>
    api.delete(`/catalogs/species/${id}`, { data: { password } }),

  // BREEDS
  getBreedsBySpecies: (speciesId: number) =>
    api.get<Breed[]>(`/catalogs/species/${speciesId}/breeds`),
  createBreed: (data: { species_id: number; name: string }) =>
    api.post<Breed>('/catalogs/breeds', data),
  updateBreed: (id: number, data: { name?: string; active?: boolean }) =>
    api.put<Breed>(`/catalogs/breeds/${id}`, data),
  deleteBreed: (id: number, password: string) =>
    api.delete(`/catalogs/breeds/${id}`, { data: { password } }),

  // CAMPAIGN TYPES
  getCampaignTypes: () => api.get<CampaignType[]>('/catalogs/campaign-types'),
  createCampaignType: (data: { name: string; description?: string }) =>
    api.post<CampaignType>('/catalogs/campaign-types', data),
  updateCampaignType: (id: number, data: { name?: string; description?: string; active?: boolean }) =>
    api.put<CampaignType>(`/catalogs/campaign-types/${id}`, data),
  deleteCampaignType: (id: number, password: string) =>
    api.delete(`/catalogs/campaign-types/${id}`, { data: { password } }),
};

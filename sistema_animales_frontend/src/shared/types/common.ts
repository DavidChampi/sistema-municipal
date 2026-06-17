/** Reusable status type used across modules */
export type AnimalStatus = 'ACTIVE' | 'LOST' | 'FOR_ADOPTION' | 'DECEASED';
export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'INACTIVE';
export type AdoptionStatus = 'AVAILABLE' | 'IN_PROCESS' | 'ADOPTED' | 'WITHDRAWN';
export type CampaignStatus = 'DRAFT' | 'PUBLISHED' | 'IN_PROGRESS' | 'FINISHED' | 'CANCELLED';
export type Gender = 'M' | 'F' | 'UNKNOWN';
export type AnimalSize = 'SMALL' | 'MEDIUM' | 'LARGE' | 'GIANT';
export type ReproductiveStatus = 'INTACT' | 'SPAYED' | 'NEUTERED' | 'UNKNOWN';

/** Catalog items */
export interface Species {
  id: number;
  name: string;
  active: boolean;
}

export interface Breed {
  id: number;
  species_id: number;
  name: string;
  active: boolean;
}

export interface VaccineCatalog {
  id: number;
  name: string;
  species_id: number;
}

export interface ProcedureType {
  id: number;
  name: string;
  description?: string;
}

export interface CampaignType {
  id: number;
  name: string;
  description?: string;
  requires_animal?: boolean;
}

/** Status color mapping helper */
export const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  ACTIVE:       { bg: 'var(--success-bg)', color: 'var(--success)' },
  SUSPENDED:    { bg: 'var(--warning-bg)', color: 'var(--warning)' },
  INACTIVE:     { bg: 'var(--error-bg)', color: 'var(--error)' },
  LOST:         { bg: 'var(--warning-bg)', color: 'var(--warning)' },
  FOR_ADOPTION: { bg: 'var(--info-bg)', color: 'var(--info)' },
  DECEASED:     { bg: 'var(--surface-hover)', color: 'var(--text-secondary)' },
  AVAILABLE:    { bg: 'var(--success-bg)', color: 'var(--success)' },
  IN_PROCESS:   { bg: 'var(--warning-bg)', color: 'var(--warning)' },
  ADOPTED:      { bg: 'var(--info-bg)', color: 'var(--info)' },
  WITHDRAWN:    { bg: 'var(--error-bg)', color: 'var(--error)' },
  DRAFT:        { bg: 'var(--surface-hover)', color: 'var(--text-secondary)' },
  PUBLISHED:    { bg: 'var(--success-bg)', color: 'var(--success)' },
  IN_PROGRESS:  { bg: 'var(--warning-bg)', color: 'var(--warning)' },
  FINISHED:     { bg: 'var(--info-bg)', color: 'var(--info)' },
  CANCELLED:    { bg: 'var(--error-bg)', color: 'var(--error)' },
};

/** Status label mapping */
export const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Activo',
  SUSPENDED: 'Suspendido',
  INACTIVE: 'Inactivo',
  LOST: 'Perdido',
  FOR_ADOPTION: 'En Adopción',
  DECEASED: 'Fallecido',
  AVAILABLE: 'Disponible',
  IN_PROCESS: 'En Proceso',
  ADOPTED: 'Adoptado',
  WITHDRAWN: 'Retirado',
  DRAFT: 'Borrador',
  PUBLISHED: 'Publicada',
  IN_PROGRESS: 'En Progreso',
  FINISHED: 'Finalizada',
  CANCELLED: 'Cancelada',
};

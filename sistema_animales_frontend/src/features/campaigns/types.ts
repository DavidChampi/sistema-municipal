import type { CampaignStatus, CampaignType } from '../../shared/types/common';

export interface Campaign {
  id: number;
  uuid?: string;
  title: string;
  campaign_type_id: number;
  description?: string;
  scheduled_at: string;
  end_time?: string;
  note_position?: 'left' | 'center' | 'right';
  services_position?: 'left' | 'center' | 'right';
  flyer_layout?: any;
  location?: string;
  google_maps_url?: string;
  capacity?: number;
  status: CampaignStatus;
  target_audience?: string;
  requirements?: string;
  created_by: number;
  created_at: string;
  campaign_type?: CampaignType;
  procedure_types?: { id: number; name: string }[];
  vaccine_catalogs?: { id: number; name: string }[];
  veterinarian?: { id: number; first_name: string; last_name: string };

  created_by_user?: { id: number; first_name: string; last_name: string };
  participants_count?: number;
  banner_url?: string | null;
}

export interface CampaignFormData {
  uuid?: string;
  title: string;
  campaign_type_id: number | string;
  description?: string;
  scheduled_at: string;
  end_time?: string;
  note_position?: 'left' | 'center' | 'right';
  services_position?: 'left' | 'center' | 'right';
  flyer_layout?: any;
  location?: string;
  google_maps_url?: string;
  capacity?: number | string;
  target_audience?: string;
  requirements?: string;
  procedure_type_ids?: number[];
  vaccine_catalog_ids?: number[];
  veterinarian_id?: number | string;
  banner_url?: string | null;
}

export interface CampaignFilters {
  status?: string;
  veterinarian_id?: string;
  search?: string;
  date?: string;
  page?: number;
  per_page?: number;
}

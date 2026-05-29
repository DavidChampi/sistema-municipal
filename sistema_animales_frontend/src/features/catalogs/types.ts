export interface Species {
  id: number;
  name: string;
  active: boolean;
  breeds?: Breed[];
  created_at?: string;
  updated_at?: string;
}

export interface Breed {
  id: number;
  species_id: number;
  name: string;
  active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CampaignType {
  id: number;
  name: string;
  description?: string;
  icon?: string;
  active?: boolean;
}

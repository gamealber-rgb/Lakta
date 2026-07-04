export interface Store {
  id: number;
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  banner?: string;
  phone?: string;
  email?: string;
  address?: string;
  owner_id?: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StoreCreatePayload {
  name: string;
  slug?: string;
  description?: string;
  logo?: string;
  banner?: string;
  phone?: string;
  email?: string;
  address?: string;
  owner_id?: number;
}

export interface StoreUpdatePayload extends Partial<StoreCreatePayload> {
  is_active?: boolean;
}

export interface ProductColorOption {
  name: string;
  hex?: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  description?: string;
  original_price?: number;
  has_warranty?: boolean;
  warranty_period?: number | null;
  warranty_unit?: 'months' | 'years' | null;
  available_sizes?: string[] | null;
  available_colors?: ProductColorOption[] | null;
  material?: string | null;
  in_stock?: boolean;
  store_id?: number | null;
  created_at: string;
  updated_at: string;
}

export interface ProductCreatePayload {
  name: string;
  price: number;
  image: string;
  category: string;
  description?: string;
  original_price?: number;
  has_warranty?: boolean;
  warranty_period?: number;
  warranty_unit?: 'months' | 'years';
  available_sizes?: string[];
  available_colors?: ProductColorOption[];
  material?: string;
  in_stock?: boolean;
  store_id?: number;
}

export interface ProductUpdatePayload extends Partial<ProductCreatePayload> {}

export interface PopularProduct extends Product {
  view_count: number;
}

export interface BestSellingProduct extends Product {
  order_count: number;
}

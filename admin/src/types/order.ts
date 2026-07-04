export type OrderStatus = 'pending' | 'completed' | 'cancelled';

export interface OrderUserBrief {
  id: number;
  name: string;
  email: string;
}

export interface OrderProductBrief {
  id: number;
  name: string;
  price: number;
  store_id?: number | null;
}

export interface Order {
  id: number;
  user_id: number;
  product_id: number;
  quantity: number;
  total_price: number;
  status: OrderStatus | string;
  created_at: string;
  user?: OrderUserBrief;
  product?: OrderProductBrief;
}

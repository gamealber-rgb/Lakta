import type { PopularProduct, BestSellingProduct } from './product';

export interface SalesDayItem {
  date: string;
  revenue: number;
  orders: number;
}

export interface CategoryCount {
  category: string;
  count: number;
}

export interface DashboardStats {
  users_count: number;
  active_stores_count: number;
  products_count: number;
  orders_count: number;
  total_revenue: number;
  popular_products: PopularProduct[];
  best_selling_products: BestSellingProduct[];
  sales_by_day: SalesDayItem[];
  category_breakdown: CategoryCount[];
}

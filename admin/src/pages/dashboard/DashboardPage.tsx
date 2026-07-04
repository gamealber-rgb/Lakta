import { useEffect, useState } from 'react';
import { Users, Store, Package, ShoppingCart, DollarSign } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { dashboardService } from '@/services/dashboardService';
import type { DashboardStats } from '@/types/dashboard';
import { StatCard } from '@/components/shared/StatCard';
import { formatPrice } from '@/utils/currency';
import { StatCardSkeleton } from '@/components/ui/Skeleton';
import { Card } from '@/components/ui';
import { PageHeader } from '@/components/shared/PageHeader';
import { useAuthStore } from '@/stores/authStore';
import { useToast } from '@/components/ui/Toast';

const CHART_COLORS = ['#16a34a', '#22c55e', '#4ade80', '#86efac', '#15803d', '#166534', '#14532d', '#bbf7d0'];

export const DashboardPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const toast = useToast();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService
      .getStats()
      .then(setStats)
      .catch(() => toast.error('تعذّر تحميل الإحصائيات'))
      .finally(() => setLoading(false));
  }, [toast]);

  const showUsers = user?.role === 'admin';

  const salesData =
    stats?.sales_by_day.map((d) => ({
      date: new Date(d.date).toLocaleDateString('ar-SY', { weekday: 'short', day: 'numeric' }),
      revenue: d.revenue,
      orders: d.orders,
    })) ?? [];

  const categoryData = stats?.category_breakdown ?? [];
  const bestSelling =
    stats?.best_selling_products.slice(0, 5).map((p) => ({
      name: p.name.length > 12 ? `${p.name.slice(0, 12)}…` : p.name,
      orders: p.order_count,
    })) ?? [];

  return (
    <div className="space-y-8">
      <PageHeader title="لوحة التحكم" description="نظرة عامة على أداء المنصة" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading
          ? Array.from({ length: showUsers ? 5 : 4 }).map((_, i) => <StatCardSkeleton key={i} />)
          : stats && (
              <>
                {showUsers && <StatCard title="المستخدمون" value={stats.users_count} icon={Users} />}
                <StatCard title="متاجر نشطة" value={stats.active_stores_count} icon={Store} />
                <StatCard title="المنتجات" value={stats.products_count} icon={Package} />
                <StatCard title="الطلبات" value={stats.orders_count} icon={ShoppingCart} />
                <StatCard
                  title="الإيرادات"
                  value={formatPrice(stats.total_revenue)}
                  icon={DollarSign}
                />
              </>
            )}
      </div>

      {!loading && (
        <div className="grid gap-6 lg:grid-cols-2">
          {salesData.length > 0 && (
            <Card title="المبيعات (آخر 7 أيام)" description="الإيرادات اليومية">
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis />
                  <Tooltip formatter={(v: number) => [formatPrice(v), 'الإيرادات']} />
                  <Line type="monotone" dataKey="revenue" stroke="#16a34a" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          )}

          {categoryData.length > 0 && (
            <Card title="المنتجات حسب الفئة">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="count"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label={({ category, percent }) =>
                      `${category} ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {categoryData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          )}

          {bestSelling.length > 0 && (
            <Card title="أكثر المنتجات مبيعاً" className="lg:col-span-2">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={bestSelling}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="orders" fill="#16a34a" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

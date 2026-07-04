import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminOrdersService } from '@/services/adminOrdersService';
import type { Order, OrderStatus } from '@/types/order';
import { Card, Button, Select } from '@/components/ui';
import { PageHeader } from '@/components/shared/PageHeader';
import { useToast } from '@/components/ui/Toast';
import { formatPrice } from '@/utils/currency';

const statusOptions = [
  { value: 'pending', label: 'قيد الانتظار' },
  { value: 'completed', label: 'مكتمل' },
  { value: 'cancelled', label: 'ملغى' },
];

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState<OrderStatus>('completed');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      adminOrdersService.getById(Number(id)).then((o) => {
        setOrder(o);
        setStatus(o.status as OrderStatus);
      });
    }
  }, [id]);

  if (!order) {
    return <p className="text-slate-500">جاري تحميل الطلب...</p>;
  }

  const saveStatus = async () => {
    setSaving(true);
    try {
      const updated = await adminOrdersService.updateStatus(order.id, status);
      setOrder(updated);
      toast.success('تم تحديث حالة الطلب');
    } catch {
      toast.error('فشل التحديث');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title={`طلب #${order.id}`} />
      <Button variant="ghost" onClick={() => navigate('/orders')}>
        ← رجوع للطلبات
      </Button>

      <Card title="تفاصيل الطلب">
        <dl className="divide-y divide-slate-100 text-sm">
          <div className="flex justify-between py-3">
            <dt className="text-slate-500">العميل</dt>
            <dd className="font-medium">{order.user?.name ?? `#${order.user_id}`}</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-slate-500">البريد</dt>
            <dd>{order.user?.email ?? '—'}</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-slate-500">المنتج</dt>
            <dd>
              {order.product ? (
                <Link to={`/products/${order.product_id}/edit`} className="admin-link">
                  {order.product.name}
                </Link>
              ) : (
                `#${order.product_id}`
              )}
            </dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-slate-500">الكمية</dt>
            <dd>{order.quantity}</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-slate-500">المجموع</dt>
            <dd className="font-semibold text-brand">
              {formatPrice(order.total_price)}
            </dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-slate-500">التاريخ</dt>
            <dd>{new Date(order.created_at).toLocaleString('ar-SY')}</dd>
          </div>
        </dl>
      </Card>

      <Card title="تحديث الحالة">
        <div className="flex flex-wrap items-end gap-3">
          <Select
            label="الحالة"
            options={statusOptions}
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
            className="min-w-[180px]"
          />
          <Button onClick={saveStatus} isLoading={saving}>
            حفظ
          </Button>
        </div>
      </Card>
    </div>
  );
};

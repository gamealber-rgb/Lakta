import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { type ColumnDef } from '@tanstack/react-table';
import { Download, Eye } from 'lucide-react';
import { adminOnlyEndpoints } from '@/config/apiEndpoints';
import { adminOrdersService } from '@/services/adminOrdersService';
import type { Order, OrderStatus } from '@/types/order';
import { DataTable } from '@/components/shared/DataTable';
import { PageHeader } from '@/components/shared/PageHeader';
import { formatPrice } from '@/utils/currency';
import { Select, Button } from '@/components/ui';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { useToast } from '@/components/ui/Toast';
import { downloadCsvFromApi } from '@/utils/csvExport';

const statusOptions = [
  { value: 'pending', label: 'قيد الانتظار' },
  { value: 'completed', label: 'مكتمل' },
  { value: 'cancelled', label: 'ملغى' },
];

export const OrdersListPage: React.FC = () => {
  const toast = useToast();
  const [exporting, setExporting] = useState(false);

  const fetcher = useCallback(
    (skip: number, limit: number) => adminOrdersService.list(skip, limit),
    []
  );
  const { data: orders, loading, page, hasMore, setPage, reload } = usePaginatedList<Order>(fetcher);

  const updateStatus = async (id: number, status: OrderStatus) => {
    try {
      await adminOrdersService.updateStatus(id, status);
      toast.success('تم تحديث حالة الطلب');
      reload();
    } catch {
      toast.error('فشل تحديث الحالة');
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await downloadCsvFromApi(adminOnlyEndpoints.exportOrders, 'orders.csv');
      toast.success('تم تصدير الطلبات');
    } catch {
      toast.error('فشل التصدير');
    } finally {
      setExporting(false);
    }
  };

  const columns: ColumnDef<Order>[] = [
    {
      accessorKey: 'id',
      header: '#',
      cell: ({ row }) => (
        <Link to={`/orders/${row.original.id}`} className="admin-link font-medium">
          #{row.original.id}
        </Link>
      ),
    },
    {
      accessorKey: 'user',
      header: 'العميل',
      cell: ({ row }) => row.original.user?.name ?? `#${row.original.user_id}`,
    },
    {
      accessorKey: 'product',
      header: 'المنتج',
      cell: ({ row }) => row.original.product?.name ?? `#${row.original.product_id}`,
    },
    {
      accessorKey: 'total_price',
      header: 'المجموع',
      cell: ({ row }) => formatPrice(row.original.total_price),
    },
    {
      accessorKey: 'status',
      header: 'الحالة',
      cell: ({ row }) => (
        <Select
          options={statusOptions}
          value={row.original.status}
          onChange={(e) => updateStatus(row.original.id, e.target.value as OrderStatus)}
          className="min-w-[130px]"
        />
      ),
    },
    {
      accessorKey: 'created_at',
      header: 'التاريخ',
      cell: ({ row }) => new Date(row.original.created_at).toLocaleDateString('ar-SY'),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <Link to={`/orders/${row.original.id}`} className="inline-flex items-center gap-1 admin-link text-sm">
          <Eye className="h-3.5 w-3.5" />
          تفاصيل
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="الطلبات" description="متابعة وتحديث حالات الطلبات" />
      <div className="flex justify-end">
        <Button variant="secondary" size="sm" isLoading={exporting} onClick={handleExport}>
          <Download className="ms-1.5 h-4 w-4" />
          تصدير CSV
        </Button>
      </div>
      <DataTable
        data={orders}
        columns={columns}
        isLoading={loading}
        pagination={{ page, pageSize: 20, hasMore, onPageChange: setPage }}
      />
    </div>
  );
};

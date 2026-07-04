import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { type ColumnDef } from '@tanstack/react-table';
import { Download, Pencil, Trash2 } from 'lucide-react';
import { adminOnlyEndpoints } from '@/config/apiEndpoints';
import { useCategories } from '@/hooks/useCategories';
import { adminProductsService } from '@/services/adminProductsService';
import { adminStoresService } from '@/services/adminStoresService';
import type { Product } from '@/types/product';
import type { Store } from '@/types/store';
import { DataTable } from '@/components/shared/DataTable';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { PageHeader } from '@/components/shared/PageHeader';
import { formatPrice } from '@/utils/currency';
import { Select, Button } from '@/components/ui';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { useToast } from '@/components/ui/Toast';
import { downloadCsvFromApi } from '@/utils/csvExport';

export const ProductsListPage: React.FC = () => {
  const { selectOptions: categoryOptions } = useCategories();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [storeFilter, setStoreFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stores, setStores] = useState<Store[]>([]);
  const [exporting, setExporting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filterKey = `${query}|${storeFilter}|${categoryFilter}`;

  const fetcher = useCallback(
    (skip: number, limit: number) =>
      adminProductsService.list({
        skip,
        limit,
        search: query || undefined,
        store_id: storeFilter ? Number(storeFilter) : undefined,
        category: categoryFilter || undefined,
      }),
    [query, storeFilter, categoryFilter]
  );

  const { data: products, setData, loading, page, hasMore, setPage, reload } = usePaginatedList<Product>(
    fetcher,
    filterKey
  );

  useEffect(() => {
    adminStoresService.list(0, 200).then(setStores);
  }, []);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminProductsService.remove(deleteTarget.id);
      setData((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success('تم حذف المنتج بنجاح');
      setDeleteTarget(null);
    } catch {
      toast.error('فشل حذف المنتج. حاول مرة أخرى.');
    } finally {
      setDeleting(false);
    }
  };

  const columns: ColumnDef<Product>[] = [
    { accessorKey: 'name', header: 'المنتج' },
    { accessorKey: 'category', header: 'التصنيف' },
    {
      accessorKey: 'store_id',
      header: 'المتجر',
      cell: ({ row }) => stores.find((s) => s.id === row.original.store_id)?.name ?? '—',
    },
    {
      accessorKey: 'price',
      header: 'السعر',
      cell: ({ row }) => formatPrice(row.original.price),
    },
    {
      accessorKey: 'in_stock',
      header: 'التوفر',
      cell: ({ row }) =>
        row.original.in_stock !== false ? (
          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
            متوفر
          </span>
        ) : (
          <span className="inline-flex rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700">
            نفذت الكمية
          </span>
        ),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <Link
            to={`/products/${row.original.id}/edit`}
            className="inline-flex items-center gap-1 admin-link text-sm"
          >
            <Pencil className="h-3.5 w-3.5" />
            تعديل
          </Link>
          <button
            type="button"
            onClick={() => setDeleteTarget(row.original)}
            className="inline-flex items-center gap-1 text-sm text-red-600 transition-colors hover:text-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            حذف
          </button>
        </div>
      ),
    },
  ];

  const applyFilters = () => {
    setQuery(search);
    setPage(0);
    reload();
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await downloadCsvFromApi(adminOnlyEndpoints.exportProducts, 'products.csv');
      toast.success('تم تصدير المنتجات');
    } catch {
      toast.error('فشل التصدير');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="المنتجات" action={{ label: 'إضافة منتج', to: '/products/new' }} />

      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-card">
        <Select
          label="المتجر"
          options={[
            { value: '', label: 'كل المتاجر' },
            ...stores.map((s) => ({ value: String(s.id), label: s.name })),
          ]}
          value={storeFilter}
          onChange={(e) => setStoreFilter(e.target.value)}
          className="min-w-[160px]"
        />
        <Select
          label="التصنيف"
          options={categoryOptions}
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="min-w-[140px]"
        />
        <Button onClick={applyFilters}>تطبيق الفلاتر</Button>
        <Button variant="secondary" size="sm" isLoading={exporting} onClick={handleExport} className="ms-auto">
          <Download className="ms-1.5 h-4 w-4" />
          CSV
        </Button>
      </div>

      <DataTable
        data={products}
        columns={columns}
        isLoading={loading}
        searchValue={search}
        onSearchChange={setSearch}
        onSearchSubmit={applyFilters}
        searchPlaceholder="بحث باسم المنتج..."
        pagination={{ page, pageSize: 20, hasMore, onPageChange: setPage }}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="حذف المنتج"
        message={
          deleteTarget
            ? `هل أنت متأكد من حذف «${deleteTarget.name}»؟ لا يمكن التراجع عن هذا الإجراء.`
            : ''
        }
        confirmLabel="حذف"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
        isLoading={deleting}
      />
    </div>
  );
};

import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { type ColumnDef } from '@tanstack/react-table';
import { Pencil } from 'lucide-react';
import { adminStoresService } from '@/services/adminStoresService';
import type { Store } from '@/types/store';
import { DataTable } from '@/components/shared/DataTable';
import { PageHeader } from '@/components/shared/PageHeader';
import { usePaginatedList } from '@/hooks/usePaginatedList';

export const StoresListPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');

  const fetcher = useCallback(
    (skip: number, limit: number) => adminStoresService.list(skip, limit, query || undefined),
    [query]
  );

  const { data: stores, loading, page, hasMore, setPage, reload } = usePaginatedList<Store>(
    fetcher,
    query
  );

  const columns: ColumnDef<Store>[] = [
    { accessorKey: 'name', header: 'الاسم' },
    { accessorKey: 'slug', header: 'الرابط' },
    {
      accessorKey: 'owner_id',
      header: 'المالك',
      cell: ({ row }) => (row.original.owner_id ? `#${row.original.owner_id}` : '—'),
    },
    {
      accessorKey: 'is_active',
      header: 'الحالة',
      cell: ({ row }) => (
        <span
          className={
            row.original.is_active
              ? 'rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800'
              : 'rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600'
          }
        >
          {row.original.is_active ? 'نشط' : 'معطّل'}
        </span>
      ),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <Link
          to={`/stores/${row.original.id}/edit`}
          className="inline-flex items-center gap-1 admin-link text-sm"
        >
          <Pencil className="h-3.5 w-3.5" />
          تعديل
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="المتاجر" action={{ label: 'إضافة متجر', to: '/stores/new' }} />
      <DataTable
        data={stores}
        columns={columns}
        isLoading={loading}
        searchValue={search}
        onSearchChange={setSearch}
        onSearchSubmit={() => {
          setQuery(search);
          setPage(0);
          reload();
        }}
        searchPlaceholder="بحث بالاسم أو الرابط..."
        pagination={{ page, pageSize: 20, hasMore, onPageChange: setPage }}
      />
    </div>
  );
};

import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { type ColumnDef } from '@tanstack/react-table';
import { adminUsersService } from '@/services/adminUsersService';
import type { User, UserRole } from '@/types/auth';
import { DataTable } from '@/components/shared/DataTable';
import { PageHeader } from '@/components/shared/PageHeader';
import { usePaginatedList } from '@/hooks/usePaginatedList';

const roleLabels: Record<UserRole, string> = {
  admin: 'مدير',
  mall_owner: 'مالك مول',
  store_owner: 'صاحب متجر',
  customer: 'عميل',
};

export const UsersListPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');

  const fetcher = useCallback(
    (skip: number, limit: number) =>
      adminUsersService.list({ skip, limit, search: query || undefined }),
    [query]
  );

  const { data: users, loading, page, hasMore, setPage, reload } = usePaginatedList<User>(fetcher, query);

  const columns: ColumnDef<User>[] = [
    { accessorKey: 'name', header: 'الاسم' },
    { accessorKey: 'email', header: 'البريد' },
    {
      accessorKey: 'role',
      header: 'الدور',
      cell: ({ row }) => roleLabels[row.original.role],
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
        <Link to={`/users/${row.original.id}`} className="admin-link text-sm">
          إدارة
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="المستخدمون" description="إدارة حسابات المنصة" />
      <DataTable
        data={users}
        columns={columns}
        isLoading={loading}
        searchValue={search}
        onSearchChange={setSearch}
        onSearchSubmit={() => {
          setQuery(search);
          setPage(0);
          reload();
        }}
        searchPlaceholder="بحث بالاسم أو البريد..."
        pagination={{ page, pageSize: 20, hasMore, onPageChange: setPage }}
      />
    </div>
  );
};

import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Store,
  Package,
  ShoppingCart,
  Settings,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { APP_NAME } from '@/constants/auth';
import { useAuthStore } from '@/stores/authStore';
import type { UserRole } from '@/types/auth';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  { to: '/dashboard', label: 'لوحة التحكم', icon: LayoutDashboard, roles: ['admin', 'mall_owner', 'store_owner'] },
  { to: '/users', label: 'المستخدمون', icon: Users, roles: ['admin'] },
  { to: '/stores', label: 'المتاجر', icon: Store, roles: ['admin', 'mall_owner', 'store_owner'] },
  { to: '/products', label: 'المنتجات', icon: Package, roles: ['admin', 'mall_owner', 'store_owner'] },
  { to: '/orders', label: 'الطلبات', icon: ShoppingCart, roles: ['admin', 'mall_owner', 'store_owner'] },
  { to: '/settings/profile', label: 'الإعدادات', icon: Settings, roles: ['admin', 'mall_owner', 'store_owner'] },
];

const roleLabels: Record<UserRole, string> = {
  admin: 'مدير النظام',
  mall_owner: 'مالك مول',
  store_owner: 'صاحب متجر',
  customer: 'عميل',
};

export const Sidebar: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const visible = navItems.filter((item) => user && item.roles.includes(user.role));

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col bg-sidebar text-sidebar-text">
      <div className="border-b border-sidebar-border px-5 py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-sm font-bold text-white">
            ل
          </div>
          <div>
            <h1 className="text-sm font-bold leading-tight text-white">{APP_NAME}</h1>
            {user && (
              <p className="mt-0.5 text-xs text-sidebar-text">{roleLabels[user.role]}</p>
            )}
          </div>
        </div>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {visible.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-sidebar-surface text-white shadow-sm ring-1 ring-brand/40'
                  : 'text-sidebar-text hover:bg-sidebar-surface hover:text-white'
              )
            }
          >
            <Icon className={cn('h-5 w-5 shrink-0')} />
            {label}
          </NavLink>
        ))}
      </nav>
      {user && (
        <div className="border-t border-sidebar-border p-4">
          <p className="truncate text-sm font-medium text-white">{user.name}</p>
          <p className="truncate text-xs text-sidebar-text">{user.email}</p>
        </div>
      )}
    </aside>
  );
};

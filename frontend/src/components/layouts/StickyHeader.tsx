import React from 'react';
import { Search, X, Bell, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFavoritesStore } from '@/stores/favoritesStore';
import { useNotificationStore } from '@/stores/notificationStore';

interface StickyHeaderProps {
  title: string;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onSearchSubmit?: (e: React.FormEvent) => void;
  placeholder?: string;
  icon?: React.ReactNode;
  notificationCount?: number;
  favoritesCount?: number;
  /** Show favorites & notifications buttons (home, products, cart only) */
  showActions?: boolean;
}

export const StickyHeader: React.FC<StickyHeaderProps> = ({
  title,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  placeholder = 'البحث...',
  icon,
  notificationCount: notificationCountProp,
  favoritesCount: favoritesCountProp,
  showActions = false,
}) => {
  const favoriteIds = useFavoritesStore((s) => s.favoriteIds);
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const favoritesCount = favoritesCountProp ?? (showActions ? favoriteIds.length : 0);
  const notificationCount = notificationCountProp ?? (showActions ? unreadCount : 0);

  const handleSubmit = (e: React.FormEvent) => {
    if (onSearchSubmit) {
      onSearchSubmit(e);
    } else {
      e.preventDefault();
    }
  };

  const handleClear = () => {
    onSearchChange?.('');
  };

  const hasSearch = searchQuery !== undefined && onSearchChange !== undefined;

  return (
    <header className="sticky top-0 z-50 bg-light-bg/95 dark:bg-dark-bg/95 backdrop-blur-md border-b border-light-border dark:border-dark-border">
      <div className="px-3 sm:px-4 py-2.5 sm:py-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-light-heading dark:text-dark-heading flex-shrink-0 flex items-center gap-1.5 sm:gap-2">
              {icon}
              <span className="truncate">{title}</span>
            </h1>

            {showActions && (
              <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0 mr-auto sm:mr-0 sm:order-last">
                <Link
                  to="/favorites"
                  className="relative p-1.5 sm:p-2 rounded-lg hover:bg-light-border dark:hover:bg-dark-border transition-colors group"
                  aria-label="المفضلة"
                >
                  <Heart className="w-5 h-5 text-light-icon dark:text-dark-heading group-hover:text-red-500 dark:group-hover:text-red-400 transition-colors" />
                  {favoritesCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 dark:bg-red-600 text-white text-[10px] sm:text-xs font-bold px-1 sm:px-1.5 py-0.5 rounded-full min-w-[1.1rem] sm:min-w-[1.25rem] text-center">
                      {favoritesCount > 9 ? '9+' : favoritesCount}
                    </span>
                  )}
                </Link>

                <Link
                  to="/notifications"
                  className="relative p-1.5 sm:p-2 rounded-lg hover:bg-light-border dark:hover:bg-dark-border transition-colors group"
                  aria-label="الإشعارات"
                >
                  <Bell className="w-5 h-5 text-light-icon dark:text-dark-heading group-hover:text-[#6EE7E7] dark:group-hover:text-[#6EE7E7] transition-colors" />
                  {notificationCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 dark:bg-red-600 text-white text-[10px] sm:text-xs font-bold px-1 sm:px-1.5 py-0.5 rounded-full min-w-[1.1rem] sm:min-w-[1.25rem] text-center">
                      {notificationCount > 9 ? '9+' : notificationCount}
                    </span>
                  )}
                </Link>
              </div>
            )}
          </div>

          {hasSearch && (
            <form onSubmit={handleSubmit} className="w-full sm:flex-1 relative min-w-0">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-light-icon dark:text-dark-heading pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={placeholder}
                className="w-full pr-9 pl-9 py-2 sm:py-2.5 bg-light-border/50 dark:bg-dark-bg/50 border border-light-border dark:border-dark-border rounded-lg text-sm text-light-text dark:text-dark-text placeholder-light-secondaryText dark:placeholder-light-secondaryText focus:ring-2 focus:ring-[#6EE7E7] focus:border-[#6EE7E7] focus:bg-light-bg dark:focus:bg-dark-bg transition-all shadow-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-0.5 hover:bg-light-border dark:hover:bg-dark-border rounded-full transition-colors"
                  aria-label="مسح البحث"
                >
                  <X className="w-3.5 h-3.5 text-light-icon dark:text-dark-heading" />
                </button>
              )}
            </form>
          )}
        </div>
      </div>
    </header>
  );
};

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { notificationService } from '@/services/notificationService';

interface FavoritesState {
  favoriteIds: number[];
  
  // Actions
  toggleFavorite: (productId: number) => void;
  isFavorite: (productId: number) => boolean;
  removeFavorite: (productId: number) => void;
  clearFavorites: () => void;
  syncToServer: () => Promise<void>;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favoriteIds: [],

      toggleFavorite: (productId: number) => {
        set((state) => {
          const isFavorite = state.favoriteIds.includes(productId);
          return {
            favoriteIds: isFavorite
              ? state.favoriteIds.filter((id) => id !== productId)
              : [...state.favoriteIds, productId],
          };
        });
        void get().syncToServer();
      },

      isFavorite: (productId: number) => {
        return get().favoriteIds.includes(productId);
      },

      removeFavorite: (productId: number) => {
        set((state) => ({
          favoriteIds: state.favoriteIds.filter((id) => id !== productId),
        }));
        void get().syncToServer();
      },

      clearFavorites: () => {
        set({ favoriteIds: [] });
        void get().syncToServer();
      },

      syncToServer: async () => {
        try {
          await notificationService.syncFavorites(get().favoriteIds);
        } catch {
          // user may be logged out
        }
      },
    }),
    {
      name: 'favorites-storage',
    }
  )
);

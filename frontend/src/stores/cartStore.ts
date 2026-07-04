import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '@/components/products';
import { buildCartKey } from '@/utils/productVariants';

export interface CartItem extends Product {
  quantity: number;
  cartKey: string;
  selectedSize?: string;
  selectedColor?: string;
}

export interface AddToCartOptions {
  quantity?: number;
  selectedSize?: string;
  selectedColor?: string;
}

interface CartState {
  items: CartItem[];

  addToCart: (product: Product, options?: AddToCartOptions) => void;
  removeFromCart: (cartKey: string) => void;
  updateQuantity: (cartKey: string, quantity: number) => void;
  increaseQuantity: (cartKey: string) => void;
  decreaseQuantity: (cartKey: string) => void;
  clearCart: () => void;
  getItemCount: () => number;
  getTotalPrice: () => number;
  isInCart: (productId: number, selectedSize?: string, selectedColor?: string) => boolean;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addToCart: (product: Product, options: AddToCartOptions = {}) => {
        const quantity = options.quantity ?? 1;
        const selectedSize = options.selectedSize;
        const selectedColor = options.selectedColor;
        const cartKey = buildCartKey(product.id, selectedSize, selectedColor);

        set((state) => {
          const existingItem = state.items.find((item) => item.cartKey === cartKey);

          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.cartKey === cartKey
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              ),
            };
          }

          return {
            items: [
              ...state.items,
              {
                ...product,
                quantity,
                cartKey,
                selectedSize,
                selectedColor,
              },
            ],
          };
        });
      },

      removeFromCart: (cartKey: string) => {
        set((state) => ({
          items: state.items.filter((item) => item.cartKey !== cartKey),
        }));
      },

      updateQuantity: (cartKey: string, quantity: number) => {
        if (quantity <= 0) {
          get().removeFromCart(cartKey);
          return;
        }

        set((state) => ({
          items: state.items.map((item) =>
            item.cartKey === cartKey ? { ...item, quantity } : item
          ),
        }));
      },

      increaseQuantity: (cartKey: string) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.cartKey === cartKey ? { ...item, quantity: item.quantity + 1 } : item
          ),
        }));
      },

      decreaseQuantity: (cartKey: string) => {
        set((state) => {
          const item = state.items.find((i) => i.cartKey === cartKey);
          if (!item) return state;

          if (item.quantity <= 1) {
            return {
              items: state.items.filter((i) => i.cartKey !== cartKey),
            };
          }

          return {
            items: state.items.map((i) =>
              i.cartKey === cartKey ? { ...i, quantity: i.quantity - 1 } : i
            ),
          };
        });
      },

      clearCart: () => {
        set({ items: [] });
      },

      getItemCount: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getTotalPrice: () => {
        return get().items.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );
      },

      isInCart: (productId: number, selectedSize?: string, selectedColor?: string) => {
        const cartKey = buildCartKey(productId, selectedSize, selectedColor);
        return get().items.some((item) => item.cartKey === cartKey);
      },
    }),
    {
      name: 'cart-storage',
      merge: (persisted, current) => {
        const persistedState = persisted as CartState | undefined;
        if (!persistedState?.items) {
          return { ...current, ...persistedState };
        }
        return {
          ...current,
          ...persistedState,
          items: persistedState.items.map((item) => ({
            ...item,
            cartKey:
              item.cartKey ??
              buildCartKey(item.id, item.selectedSize, item.selectedColor),
          })),
        };
      },
    }
  )
);

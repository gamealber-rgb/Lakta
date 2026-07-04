import React from 'react';
import { Heart, ShoppingCart } from 'lucide-react';
import { cn, formatPrice } from '@/utils';

export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  originalPrice?: number;
  availableSizes?: string[];
  availableColors?: { name: string; hex?: string }[];
  material?: string;
  inStock?: boolean;
}

interface ProductCardProps {
  product: Product;
  isFavorite?: boolean;
  onFavoriteToggle?: (productId: number) => void;
  onAddToCart?: (productId: number) => void;
  onClick?: () => void;
  showAddToCart?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isFavorite = false,
  onFavoriteToggle,
  onAddToCart,
  onClick,
  showAddToCart = true,
}) => {
  const isOutOfStock = product.inStock === false;
  const hasDiscount =
    !isOutOfStock &&
    product.originalPrice !== undefined &&
    product.originalPrice > product.price;
  const discountPercentage =
    hasDiscount && product.originalPrice
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  return (
    <div className="group bg-light-bg dark:bg-dark-bg rounded-xl shadow-sm border border-light-border dark:border-dark-border overflow-hidden hover:shadow-xl hover:border-light-heading dark:hover:border-dark-heading transition-all duration-300 ease-out">
      {/* Image Container */}
      <div
        className="relative aspect-square overflow-hidden bg-light-border dark:bg-dark-border cursor-pointer"
        onClick={onClick}
      >
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
        />

        {isOutOfStock && (
          <span className="absolute top-2 right-2 bg-slate-700 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
            نفذت الكمية
          </span>
        )}

        {hasDiscount && (
          <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
            -{discountPercentage}%
          </span>
        )}

        {/* Favorite Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onFavoriteToggle?.(product.id);
          }}
          className="absolute top-2 left-2 w-9 h-9 bg-light-bg/90 dark:bg-dark-bg/90 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center hover:scale-110 hover:bg-light-bg dark:hover:bg-dark-bg transition-all duration-200"
        >
          <Heart
            className={cn(
              "w-4 h-4 transition-all duration-200",
              isFavorite ? "fill-red-500 text-red-500 scale-110" : "text-light-icon dark:text-dark-heading hover:text-red-400"
            )}
          />
        </button>
      </div>

      {/* Content */}
      <div className="p-3 sm:p-4">
        {/* Category */}
        <span className="text-xs text-light-secondaryText dark:text-dark-text mb-1 block">{product.category}</span>

        {/* Product Name */}
        <h3
          className="font-medium text-sm sm:text-base text-light-text dark:text-dark-text mb-2 line-clamp-2 min-h-[2.25rem] sm:min-h-[2.5rem] cursor-pointer hover:text-light-heading dark:hover:text-dark-heading transition-colors duration-200"
          onClick={onClick}
        >
          {product.name}
        </h3>

        {/* Price */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-base sm:text-lg font-bold text-light-price dark:text-dark-link">
            {formatPrice(product.price)}
          </span>
          {hasDiscount && (
            <span className="text-sm text-light-secondaryText dark:text-dark-text line-through">
              {formatPrice(product.originalPrice!)}
            </span>
          )}
        </div>

        {/* Add to Cart Button */}
        {showAddToCart && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (isOutOfStock) return;
              onAddToCart?.(product.id);
            }}
            disabled={isOutOfStock}
            className={`w-full flex items-center justify-center gap-2 py-2 sm:py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              isOutOfStock
                ? 'bg-slate-200 dark:bg-slate-700/50 text-slate-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-[#6EE7E7] to-[#A78BFA] text-white hover:opacity-90 active:scale-[0.98] shadow-sm hover:shadow-md'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            <span>{isOutOfStock ? 'نفذت الكمية' : 'أضف للسلة'}</span>
          </button>
        )}
      </div>
    </div>
  );
};

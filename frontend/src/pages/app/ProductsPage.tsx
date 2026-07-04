import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, Package } from 'lucide-react';
import { ProductCard } from '@/components/products';
import { ProductCardSkeleton } from '@/components/ui';
import { productService, Product } from '@/services/productService';
import { useFavoritesStore } from '@/stores/favoritesStore';
import { useCartStore } from '@/stores/cartStore';
import { useToast } from '@/components/ui';
import { StickyHeader } from '@/components/layouts';

const categorySlugMap: Record<string, string> = {
  electronics: 'إلكترونيات',
  clothing: 'ملابس',
  home: 'منزل',
  sports: 'رياضة',
  accessories: 'أكسسوارات',
  other: 'أخرى',
};

function resolveCategoryName(value: string): string {
  return categorySlugMap[value] ?? value;
}

export const ProductsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toggleFavorite, favoriteIds } = useFavoritesStore();
  const { addToCart } = useCartStore();
  const { success } = useToast();
  const [sortBy, setSortBy] = useState('default');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');

  const selectedCategories = useMemo(
    () => searchParams.getAll('category').map(resolveCategoryName),
    [searchParams]
  );

  useEffect(() => {
    productService
      .getCategories()
      .then((cats) => setCategories(cats.map((c) => c.name)))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        const storeId = searchParams.get('store_id');
        const search = searchParams.get('search');
        const categoryParams = searchParams.getAll('category').map(resolveCategoryName);
        let fetchedProducts: Product[];

        if (search) {
          setSearchQuery(search);
          fetchedProducts = await productService.getProducts(search);
        } else if (storeId) {
          fetchedProducts = await productService.getProductsByStore(parseInt(storeId));
        } else if (categoryParams.length > 0) {
          fetchedProducts = await productService.getProductsByCategories(categoryParams);
        } else {
          fetchedProducts = await productService.getProducts();
        }

        setProducts(fetchedProducts);
      } catch (error) {
        console.error('Failed to fetch products:', error);
        setProducts([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description?.toLowerCase().includes(query)
      );
    }

    if (selectedCategories.length > 0) {
      result = result.filter((p) => selectedCategories.includes(p.category));
    }

    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
        break;
      default:
        break;
    }

    return result;
  }, [selectedCategories, sortBy, products, searchQuery]);

  const updateSearchParams = useCallback(
    (mutate: (params: URLSearchParams) => void) => {
      const next = new URLSearchParams(searchParams);
      mutate(next);
      const qs = next.toString();
      navigate(qs ? `/products?${qs}` : '/products');
    },
    [navigate, searchParams]
  );

  const toggleCategory = (category: string) => {
    updateSearchParams((params) => {
      const current = params.getAll('category').map(resolveCategoryName);
      params.delete('category');
      const next = current.includes(category)
        ? current.filter((c) => c !== category)
        : [...current, category];
      next.forEach((c) => params.append('category', c));
    });
  };

  const clearCategoryFilter = () => {
    updateSearchParams((params) => {
      params.delete('category');
    });
  };

  const handleAddToCart = (productId: number) => {
    const product = products.find((p) => p.id === productId);
    if (product) {
      addToCart(product);
      success('تم إضافة المنتج إلى السلة', 'تمت الإضافة');
    }
  };

  const handleProductClick = (productId: number) => {
    navigate(`/products/${productId}`);
  };

  const handleFavoriteToggle = (productId: number) => {
    toggleFavorite(productId);
    const isNowFavorite = !favoriteIds.includes(productId);
    success(
      isNowFavorite ? 'تم إضافة المنتج للمفضلة' : 'تم حذف المنتج من المفضلة',
      isNowFavorite ? 'تمت الإضافة' : 'تم الحذف'
    );
  };

  return (
    <div className="-mx-3 sm:-mx-4">
      <StickyHeader
        title="المنتجات"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        placeholder="البحث عن المنتجات..."
        icon={<Package className="w-5 h-5 text-light-heading dark:text-dark-heading" />}
        showActions
      />

      <div className="px-3 sm:px-4 py-3 sm:py-4 space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          {selectedCategories.map((category) => (
            <button
              key={category}
              onClick={() => toggleCategory(category)}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-light-border dark:bg-dark-border text-light-heading dark:text-dark-heading rounded-md text-xs font-medium hover:bg-light-heading/10 dark:hover:bg-dark-heading/10 transition-colors"
            >
              <X className="w-3 h-3" />
              <span>{category}</span>
            </button>
          ))}

          <div className="relative ml-auto">
            <select
              className="appearance-none bg-light-border dark:bg-dark-bg border border-light-border dark:border-dark-border rounded-md pl-8 pr-2.5 py-1.5 text-xs text-light-text dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-light-heading cursor-pointer transition-all"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="default">ترتيب</option>
              <option value="price-asc">السعر: الأقل</option>
              <option value="price-desc">السعر: الأعلى</option>
              <option value="name">الاسم</option>
            </select>
            <SlidersHorizontal className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-light-icon dark:text-dark-heading pointer-events-none" />
          </div>
        </div>

        <div>
          <p className="text-xs text-light-secondaryText dark:text-dark-text mb-2">
            يمكنك اختيار أكثر من تصنيف
          </p>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={clearCategoryFilter}
              className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategories.length === 0
                  ? 'bg-gradient-to-r from-[#6EE7E7] to-[#A78BFA] text-white'
                  : 'bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border text-light-text dark:text-dark-text hover:bg-light-border dark:hover:bg-dark-border'
              }`}
            >
              الكل
            </button>
            {categories.map((category) => {
              const isSelected = selectedCategories.includes(category);
              return (
                <button
                  key={category}
                  onClick={() => toggleCategory(category)}
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#6EE7E7] to-[#A78BFA] text-white'
                      : 'bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border text-light-text dark:text-dark-text hover:bg-light-border dark:hover:bg-dark-border'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3 md:gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-light-secondaryText text-base sm:text-lg">لا توجد منتجات بعد</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3 md:gap-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isFavorite={favoriteIds.includes(product.id)}
                onFavoriteToggle={handleFavoriteToggle}
                onAddToCart={handleAddToCart}
                onClick={() => handleProductClick(product.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

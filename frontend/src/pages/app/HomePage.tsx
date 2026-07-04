import React, { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ProductCard } from '@/components/products';
import { ProductCardSkeleton } from '@/components/ui';
import { productService, Product, PopularProduct, BestSellingProduct } from '@/services/productService';
import { useFavoritesStore } from '@/stores/favoritesStore';
import { useToast } from '@/components/ui';
import { useCartStore } from '@/stores/cartStore';
import { StickyHeader } from '@/components/layouts';
import { TrendingUp, Star } from 'lucide-react';

type FilterType = 'all' | 'popular' | 'best-selling';

const productGridClass =
  'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { toggleFavorite, favoriteIds } = useFavoritesStore();
  const { addToCart } = useCartStore();
  const { success } = useToast();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [popularProducts, setPopularProducts] = useState<PopularProduct[]>([]);
  const [bestSellingProducts, setBestSellingProducts] = useState<BestSellingProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        const [featured, newArrivalsData, all, popular, bestSelling] = await Promise.all([
          productService.getFeaturedProducts().catch(() => []),
          productService.getNewArrivals(10).catch(() => []),
          productService.getProducts().catch(() => []),
          productService.getPopularProducts(10).catch(() => []),
          productService.getBestSellingProducts(10).catch(() => []),
        ]);
        setFeaturedProducts(featured);
        setNewArrivals(newArrivalsData);
        setAllProducts(all);
        setPopularProducts(popular);
        setBestSellingProducts(bestSelling);
      } catch (error) {
        console.error('Failed to fetch products:', error);
        setFeaturedProducts([]);
        setNewArrivals([]);
        setAllProducts([]);
        setPopularProducts([]);
        setBestSellingProducts([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleAddToCart = (productId: number) => {
    const product = allProducts.find((p) => p.id === productId);
    if (product) {
      addToCart(product);
      success('تم إضافة المنتج إلى السلة', 'تمت الإضافة');
    }
  };

  const handleFavoriteToggle = (productId: number) => {
    toggleFavorite(productId);
    const isNowFavorite = !favoriteIds.includes(productId);
    success(
      isNowFavorite ? 'تم إضافة المنتج للمفضلة' : 'تم حذف المنتج من المفضلة',
      isNowFavorite ? 'تمت الإضافة' : 'تم الحذف'
    );
  };

  const handleProductClick = (productId: number) => {
    navigate(`/products/${productId}`);
  };

  const displayedProducts = useMemo(() => {
    let result: Product[] = [];

    switch (activeFilter) {
      case 'popular':
        result = popularProducts;
        break;
      case 'best-selling':
        result = bestSellingProducts;
        break;
      default:
        result = allProducts;
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description?.toLowerCase().includes(query)
      );
    }

    return result;
  }, [allProducts, popularProducts, bestSellingProducts, searchQuery, activeFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  const renderProductGrid = (items: Product[], skeletonCount: number) => {
    if (isLoading) {
      return (
        <div className={productGridClass}>
          {Array.from({ length: skeletonCount }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      );
    }

    if (items.length === 0) {
      return (
        <div className="text-center py-8 bg-light-bg dark:bg-dark-bg rounded-lg">
          <p className="text-sm sm:text-base text-light-secondaryText dark:text-dark-text">
            لا توجد منتجات بعد
          </p>
        </div>
      );
    }

    return (
      <div className={productGridClass}>
        {items.map((product) => (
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
    );
  };

  const filterButtonClass = (active: boolean) =>
    `px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
      active
        ? 'bg-gradient-to-r from-[#6EE7E7] to-[#A78BFA] text-white'
        : 'bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border text-light-text dark:text-dark-text hover:bg-light-border dark:hover:bg-dark-border'
    }`;

  return (
    <div className="-mx-3 sm:-mx-4">
      <StickyHeader
        title="لقطة"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        placeholder="ابحث عن المنتجات..."
        showActions
      />

      <div className="px-3 sm:px-4 py-3 sm:py-4 space-y-5 sm:space-y-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide -mx-1 px-1">
          <button onClick={() => setActiveFilter('all')} className={filterButtonClass(activeFilter === 'all')}>
            الكل
          </button>
          <button
            onClick={() => setActiveFilter('popular')}
            className={`flex items-center gap-1.5 ${filterButtonClass(activeFilter === 'popular')}`}
          >
            <TrendingUp className="w-3.5 h-3.5 shrink-0" />
            <span>الأكثر مشاهدة</span>
          </button>
          <button
            onClick={() => setActiveFilter('best-selling')}
            className={`flex items-center gap-1.5 ${filterButtonClass(activeFilter === 'best-selling')}`}
          >
            <Star className="w-3.5 h-3.5 shrink-0" />
            <span>الأكثر مبيعاً</span>
          </button>
        </div>

        {searchQuery && (
          <section>
            <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
              <h2 className="text-base sm:text-lg font-bold text-light-heading dark:text-dark-heading truncate">
                نتائج البحث ({displayedProducts.length})
              </h2>
              <button
                onClick={clearSearch}
                className="text-xs sm:text-sm text-light-link dark:text-dark-link hover:text-light-heading dark:hover:text-dark-heading font-medium shrink-0"
              >
                مسح البحث
              </button>
            </div>
            {renderProductGrid(displayedProducts, 4)}
          </section>
        )}

        {!searchQuery && (
          <section>
            <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
              <h2 className="text-base sm:text-lg font-bold text-light-heading dark:text-dark-heading truncate">
                {activeFilter === 'popular'
                  ? 'الأكثر مشاهدة'
                  : activeFilter === 'best-selling'
                  ? 'الأكثر مبيعاً'
                  : 'جميع المنتجات'}
              </h2>
              <Link
                to="/products"
                className="text-xs sm:text-sm text-light-link dark:text-dark-link hover:text-light-heading dark:hover:text-dark-heading font-medium shrink-0"
              >
                عرض الكل
              </Link>
            </div>
            {renderProductGrid(displayedProducts, 8)}
          </section>
        )}

        {activeFilter === 'all' && !searchQuery && (
          <section>
            <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
              <h2 className="text-base sm:text-lg font-bold text-light-heading dark:text-dark-heading truncate">
                المنتجات المميزة
              </h2>
              <Link
                to="/products"
                className="text-xs sm:text-sm text-light-link dark:text-dark-link hover:text-light-heading dark:hover:text-dark-heading font-medium shrink-0"
              >
                عرض الكل
              </Link>
            </div>
            {renderProductGrid(featuredProducts, 4)}
          </section>
        )}

        {activeFilter === 'all' && !searchQuery && (
          <section>
            <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
              <h2 className="text-base sm:text-lg font-bold text-light-heading dark:text-dark-heading truncate">
                وصل حديثاً
              </h2>
              <Link
                to="/products"
                className="text-xs sm:text-sm text-light-link dark:text-dark-link hover:text-light-heading dark:hover:text-dark-heading font-medium shrink-0"
              >
                عرض الكل
              </Link>
            </div>
            {renderProductGrid(newArrivals, 4)}
          </section>
        )}
      </div>
    </div>
  );
};

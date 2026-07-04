import { useEffect, useState } from 'react';
import { adminProductsService } from '@/services/adminProductsService';
import type { Category } from '@/types/category';

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminProductsService
      .getCategories()
      .then(setCategories)
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  const selectOptions = [
    { value: '', label: 'كل التصنيفات' },
    ...categories.map((c) => ({ value: c.name, label: `${c.name} (${c.productCount})` })),
  ];

  const formOptions = categories.map((c) => ({ value: c.name, label: c.name }));

  return { categories, loading, selectOptions, formOptions };
}

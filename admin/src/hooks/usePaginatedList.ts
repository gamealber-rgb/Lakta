import { useCallback, useEffect, useState } from 'react';

const DEFAULT_PAGE_SIZE = 20;

export function usePaginatedList<T>(
  fetcher: (skip: number, limit: number) => Promise<T[]>,
  resetKey = ''
) {
  const [page, setPage] = useState(0);
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const pageSize = DEFAULT_PAGE_SIZE;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const skip = page * pageSize;
      const items = await fetcher(skip, pageSize);
      setData(items);
      setHasMore(items.length === pageSize);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, fetcher]);

  useEffect(() => {
    setPage(0);
  }, [resetKey]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    data,
    setData,
    loading,
    page,
    pageSize,
    hasMore,
    setPage,
    reload: load,
  };
}

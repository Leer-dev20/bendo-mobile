import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Restaurant } from '@/lib/types';

export function useRestaurants() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await api<{ restaurants: Restaurant[] }>('/restaurants');
      setRestaurants(res.restaurants);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chargement impossible.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { restaurants, loading, error, reload: load };
}
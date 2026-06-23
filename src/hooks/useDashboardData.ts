import { useState, useEffect } from 'react';
import type { DashboardData, TrendsData } from '@/types/dashboard';

export function useDashboardData() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [trends, setTrends] = useState<TrendsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [dataRes, trendsRes] = await Promise.all([
          fetch('/data/dashboard_data.json'),
          fetch('/data/trends_data.json')
        ]);

        if (!dataRes.ok || !trendsRes.ok) {
          throw new Error('Failed to load data');
        }

        const [dashboardData, trendsData] = await Promise.all([
          dataRes.json(),
          trendsRes.json()
        ]);

        setData(dashboardData);
        setTrends(trendsData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  return { data, trends, loading, error };
}

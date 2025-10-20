import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import type { FeatureCollection } from 'geojson';

interface GetProtectedAreasParams {
  bbox?: string;
  limit?: number;
  offset?: number;
  protectionType?: string;
  protectionStatus?: string;
}

/**
 * Fetch protected areas from API
 */
async function fetchProtectedAreas(
  params: GetProtectedAreasParams = {},
): Promise<FeatureCollection> {
  const response = await api.get<FeatureCollection>('/collections/protected-areas/items', {
    params,
  });
  return response.data;
}

/**
 * Hook to fetch protected areas using TanStack Query
 * Provides loading, error, and data states with caching and refetch capabilities
 */
export function useProtectedAreas(params: GetProtectedAreasParams = {}) {
  return useQuery({
    queryKey: ['protected-areas', params],
    queryFn: () => fetchProtectedAreas(params),
    staleTime: 5 * 60 * 1000, // Data stays fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // Cache for 10 minutes
  });
}

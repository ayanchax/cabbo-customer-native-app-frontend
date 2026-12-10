import { env } from "@/config";
import { fetchClientGeography, fetchServerGeography } from "@/services";
import { DEFAULT_GEOGRAPHY, ENDPOINTS } from "@/utils/constants";
import { useQuery } from "@tanstack/react-query";

export function useGeographyQuery() {
  const client = useQuery({
    queryKey: ["clientGeography", ENDPOINTS.GEOGRAPHY.CLIENT],
    queryFn: ({ signal }) => fetchClientGeography({ signal }),
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    gcTime: Infinity,
    retry: false,
    networkMode: "always",
  });
  const server = useQuery({
    queryKey: ["serverGeography", env.apiBaseUrl, ENDPOINTS.GEOGRAPHY.SERVER],
    queryFn: ({ signal }) => fetchServerGeography({ signal }),
    staleTime: 60 * 60 * 1000, // 1 hour
    gcTime: Infinity,
    retry: false,
    networkMode: "always",
  });

  const clientGeographyData = { ...DEFAULT_GEOGRAPHY, ...client.data };
  const serverGeographyData = server.data ?? DEFAULT_GEOGRAPHY;
  return {
    clientGeographyData,
    serverGeographyData,
    clientGeographyCode: clientGeographyData.country_code,
    fallbackGeography: DEFAULT_GEOGRAPHY,
    hasClientGeography: !!client.data,
    hasServerGeography: !!server.data,
    isMismatch: !!client.data && !!server.data && client.data.country_code !== server.data.country_code,
    initialGeographySettled: client.isFetched && server.isFetched,
    clientGeographyLoading: client.isPending,
    serverGeographyLoading: server.isPending,
    clientGeographyError: client.error,
    serverGeographyError: server.error,
    serverGeographyFetching: server.isFetching,
    retryServerGeography: server.refetch,
  };
}

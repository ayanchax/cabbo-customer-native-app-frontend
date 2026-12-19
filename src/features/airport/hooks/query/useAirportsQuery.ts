import { getAirports } from "@/services/api";
import { useQuery } from "@tanstack/react-query";

export function useAirportsQuery(city: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ["airports", city ?? null],
    queryFn: ({ signal }) => getAirports(city, { signal }),
    enabled,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

import { searchLocations } from "@/services/api/location";
import { useQuery } from "@tanstack/react-query";
import { useDebounce } from "../useDebounce";

export function useLocationSearchQuery(query: string, sessionToken: string | null, coordinates?: { lat: number; lng: number }) {
  const debounced = useDebounce(query.trim());

  const result = useQuery({
    queryKey: ["locationSearch", debounced, coordinates?.lat, coordinates?.lng, sessionToken],
    queryFn: ({ signal }) => searchLocations(debounced, sessionToken!, coordinates, { signal }),
    enabled: !!sessionToken && debounced.length >= 2 && debounced === query.trim(), // enable only when we have a valid session token, length of query is atleast 2 chars and debounced query is equal to the user query
    staleTime: 5 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  });
  return { ...result, isDebouncing: debounced !== query.trim() };
}

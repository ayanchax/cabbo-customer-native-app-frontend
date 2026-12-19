import { searchLocations } from "@/services/api/location";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

export function useLocationSearchQuery(query: string, sessionToken: string | null, coordinates?: { lat: number; lng: number }) {
  const [debounced, setDebounced] = useState(query.trim());
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const result = useQuery({
    queryKey: ["locationSearch", debounced, coordinates?.lat, coordinates?.lng, sessionToken],
    queryFn: ({ signal }) => searchLocations(debounced, sessionToken!, coordinates, { signal }),
    enabled: !!sessionToken && debounced.length >= 2 && debounced === query.trim(),
    staleTime: 5 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  });
  return { ...result, isDebouncing: debounced !== query.trim() };
}

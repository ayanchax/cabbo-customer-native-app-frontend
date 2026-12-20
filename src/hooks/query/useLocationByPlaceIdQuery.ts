import { getLocationByPlaceId } from "@/services/api/location";
import { useQuery } from "@tanstack/react-query";

export type PlaceDetailsRequest = { placeId: string; sessionToken?: string; attempt: number; requestId: string };

export function useLocationByPlaceIdQuery(request: PlaceDetailsRequest | null) {
  return useQuery({
    queryKey: ["locationByPlaceId", request?.placeId, request?.sessionToken, request?.attempt, request?.requestId],
    queryFn: ({ signal }) => getLocationByPlaceId(request!.placeId, request!.sessionToken, { signal }),
    enabled: !!request,
    staleTime: Infinity,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

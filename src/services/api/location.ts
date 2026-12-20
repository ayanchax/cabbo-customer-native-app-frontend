import { api } from "@/services/api/client";
import { ENDPOINTS } from "@/utils/constants";
import type { AxiosRequestConfig } from "axios";

export type LocationSuggestion = {
  place_id: string;
  display_name: string;
  address?: string | null;
  [key: string]: unknown;
};

export type LocationInfo = LocationSuggestion & {
  lat?: number | null;
  lng?: number | null;
  country?: string | null;
  country_code?: string | null;
  state?: string | null;
  region?: string | null;
  postal_code?: string | null;
  region_code?: string | null;
  state_code?: string | null;
  mobility_hub?: string | null;
  mobility_hub_place_id?: string | null;
};

export async function searchLocations(query: string, sessionToken: string, coordinates?: { lat: number; lng: number }, config?: AxiosRequestConfig): Promise<LocationSuggestion[]> {
  const { data } = await api.get<unknown>(ENDPOINTS.LOCATION.SEARCH, {
    ...config,
    params: { ...config?.params, query, session_token: sessionToken, ...coordinates },
  });
  if (!Array.isArray(data)) throw new Error("Unexpected location search response");
  return data.filter((item): item is LocationSuggestion =>
    !!item && typeof item === "object" && typeof item.place_id === "string" && !!item.place_id.trim() &&
    typeof item.display_name === "string" && !!item.display_name.trim() &&
    (item.address == null || typeof item.address === "string"));
}

export async function getLocationByPlaceId(placeId: string, sessionToken?: string, config?: AxiosRequestConfig): Promise<Partial<LocationInfo>> {
  const { data } = await api.get<unknown>(ENDPOINTS.LOCATION.LOCATION_BY_PLACE_ID, {
    ...config,
    params: { ...config?.params, place_id: placeId, ...(sessionToken ? { session_token: sessionToken } : {}) },
  });
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Unexpected location details response");
  const details = data as Record<string, unknown>;
  if (typeof details.lat !== "number" || !Number.isFinite(details.lat) || typeof details.lng !== "number" || !Number.isFinite(details.lng)) {
    throw new Error("Location details are missing coordinates");
  }
  return details as Partial<LocationInfo>;
}

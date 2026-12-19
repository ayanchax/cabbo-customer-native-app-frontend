import { api } from "@/services/api/client";
import { ENDPOINTS } from "@/utils/constants";
import type { AxiosRequestConfig } from "axios";

// AirportSchema fields needed for selecting an airport and its pickup jurisdiction.
export type Airport = {
  display_name: string;
  place_id: string;
  address: string;
  region_code: string;
  region?: string | null;
  iata_code?: string | null;
  state_code?: string | null;
  lat?: number | null;
  lng?: number | null;
};

export async function getAirports(city?: string, config?: AxiosRequestConfig): Promise<Airport[]> {
  const { data } = await api.get<unknown>(ENDPOINTS.AIRPORTS.LIST, {
    ...config,
    params: { ...config?.params, ...(city ? { city } : {}), filter: false },
  });
  if (!Array.isArray(data) || !data.every((item: unknown) =>
    !!item && typeof item === "object" &&
    ["display_name", "place_id", "address", "region_code"].every((key) =>
      typeof (item as Record<string, unknown>)[key] === "string" && !!(item as Record<string, string>)[key].trim(),
    ),
  )) throw new Error("Unexpected airport list response");
  return data as Airport[];
}

import { api, publicApi } from "@/services/api/client";
import { DEFAULT_GEOGRAPHY, ENDPOINTS } from "@/utils/constants";
import type { AxiosRequestConfig } from "axios";

export type Geography = Partial<typeof DEFAULT_GEOGRAPHY> & {
  country_code: string;
  languages?: string;
  city?: string | null;
};

function parseGeography(data: unknown): Geography {
  if (!data || typeof data !== "object" || !("country_code" in data) ||
      typeof data.country_code !== "string" || !data.country_code.trim()) {
    throw new Error("Geography response is missing a country code");
  }
  return { ...data, country_code: data.country_code.trim().toUpperCase() } as Geography;
}

export async function fetchClientGeography(config?: AxiosRequestConfig): Promise<Geography> {
  const { data } = await publicApi.get<unknown>(ENDPOINTS.GEOGRAPHY.CLIENT, config);
  return parseGeography(data);
}

export async function fetchServerGeography(config?: AxiosRequestConfig): Promise<Geography> {
  const { data } = await api.get<unknown>(ENDPOINTS.GEOGRAPHY.SERVER, {
    withCredentials: false,
    ...config,
  });
  return parseGeography(data);
  
 
}

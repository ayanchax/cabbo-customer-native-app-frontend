import { env } from "@/services/env";
import { DEFAULT_GEOGRAPHY, ENDPOINTS } from "@/utils/constants";
import { useQuery } from "@tanstack/react-query";

type Geography = Partial<typeof DEFAULT_GEOGRAPHY> & {
  country_code: string;
  languages?: string;
};

const REQUEST_TIMEOUT_MS = 8000;

async function fetchGeography(url: string, credentials: RequestCredentials): Promise<Geography> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, { credentials, signal: controller.signal });
    if (!response.ok) throw new Error(`Geography request failed (${response.status})`);
    const data: unknown = await response.json();
    if (!data || typeof data !== "object" || !("country_code" in data) ||
        typeof data.country_code !== "string" || !data.country_code.trim()) {
      throw new Error("Geography response is missing a country code");
    }
    return { ...data, country_code: data.country_code.trim().toUpperCase() } as Geography;
  } finally {
    clearTimeout(timeout);
  }
}

export function useGeographyQuery() {
  const client = useQuery({
    queryKey: ["clientGeography", ENDPOINTS.GEOGRAPHY.CLIENT],
    queryFn: () => fetchGeography(ENDPOINTS.GEOGRAPHY.CLIENT, "omit"),
    staleTime: 24 * 60 * 60 * 1000,
    gcTime: Infinity,
    retry: false,
    networkMode: "always",
  });
  const server = useQuery({
    queryKey: ["serverGeography", ENDPOINTS.GEOGRAPHY.SERVER],
    queryFn: () => {
      if (!env.apiBaseUrl) throw new Error("API base URL is not configured");
      return fetchGeography(`${env.apiBaseUrl.replace(/\/$/, "")}${ENDPOINTS.GEOGRAPHY.SERVER}`, "include");
    },
    staleTime: 60 * 60 * 1000,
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
    clientGeographyLoading: client.isPending,
    serverGeographyLoading: server.isPending,
    clientGeographyError: client.error,
    serverGeographyError: server.error,
  };
}

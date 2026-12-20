import type { LocationSuggestion } from "@/services/api/location";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CryptoDigestAlgorithm, digestStringAsync } from "expo-crypto";

const RECENT_LIMIT = 5;
const writeQueues = new Map<string, Promise<LocationSuggestion[]>>();

async function storageKey(account: string) {
  const digest = await digestStringAsync(CryptoDigestAlgorithm.SHA256, account);
  return `cabbo:recent-locations:v1:${digest}`;
}

function parseLocations(value: string | null): LocationSuggestion[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is LocationSuggestion =>
      !!item && typeof item === "object" && typeof item.place_id === "string" && !!item.place_id.trim() &&
      typeof item.display_name === "string" && !!item.display_name.trim() &&
      (item.address == null || typeof item.address === "string")).slice(0, RECENT_LIMIT);
  } catch {
    return [];
  }
}

export async function getRecentLocations(account: string): Promise<LocationSuggestion[]> {
  return parseLocations(await AsyncStorage.getItem(await storageKey(account)));
}

export function saveRecentLocation(account: string, item: LocationSuggestion): Promise<LocationSuggestion[]> {
  // Serialize updates for the same account so fast selections cannot overwrite each other.
  const previous = writeQueues.get(account);
  const operation = (previous ? previous.catch(() => []) : Promise.resolve([])).then(async () => {
    const key = await storageKey(account);
    const current = parseLocations(await AsyncStorage.getItem(key));
    const saved = { place_id: item.place_id, display_name: item.display_name, address: item.address ?? null };
    const next = [saved, ...current.filter((entry) => entry.place_id !== saved.place_id)].slice(0, RECENT_LIMIT);
    await AsyncStorage.setItem(key, JSON.stringify(next));
    return next;
  });
  writeQueues.set(account, operation);
  void operation.then(
    () => { if (writeQueues.get(account) === operation) writeQueues.delete(account); },
    () => { if (writeQueues.get(account) === operation) writeQueues.delete(account); },
  );
  return operation;
}

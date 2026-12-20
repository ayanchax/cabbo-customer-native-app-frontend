import * as Location from "expo-location";
import { useCallback, useEffect, useRef, useState } from "react";

export type CurrentCoordinates = {
  lat: number;
  lng: number;
  accuracy: number | null;
  capturedAt: number;
};

const LOCATION_TIMEOUT_MS = 15000;

export function useCurrentLocation() {
  const [coords, setCoords] = useState<CurrentCoordinates | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);
  const busy = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const requestLocation = useCallback(async (): Promise<CurrentCoordinates | null> => {
    if (busy.current) return null;
    busy.current = true;
    setLoading(true);
    setError(null);
    setCoords(null);
    let timer: ReturnType<typeof setTimeout> | undefined;

    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!mounted.current) return null;
      if (!permission.granted) {
        if (mounted.current) setError(permission.canAskAgain
          ? "Allow location access to use your current location."
          : "Allow location access in your device settings, then try again.");
        return null;
      }
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!mounted.current) return null;
      if (!servicesEnabled) {
        if (mounted.current) setError("Turn on location services, then try again.");
        return null;
      }

      const position = await Promise.race([
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error("Location request timed out")), LOCATION_TIMEOUT_MS);
        }),
      ]);
      if (!mounted.current) return null;
      if (!Number.isFinite(position.coords.latitude) || !Number.isFinite(position.coords.longitude)) {
        throw new Error("Invalid coordinates");
      }
      const result = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy,
        capturedAt: position.timestamp,
      };
      if (mounted.current) setCoords(result);
      return result;
    } catch {
      if (mounted.current) setError("We couldn't find your current location. Please try again.");
      return null;
    } finally {
      if (timer) clearTimeout(timer);
      busy.current = false;
      if (mounted.current) setLoading(false);
    }
  }, []);

  return { coords, loading, error, requestLocation };
}

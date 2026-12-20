import { Notice } from "@/components/Notice";
import { Text } from "@/components/Typography";
import { useCurrentLocation } from "@/hooks/useCurrentLocation";
import type { CurrentCoordinates } from "@/hooks/useCurrentLocation";
import colors from "@/theme/colors";
import { LocateFixed } from "lucide-react-native";
import { Pressable, View } from "react-native";

type CurrentLocationSelectorProps = {
  onLocationFound?: (coords: CurrentCoordinates) => void;
};

export function CurrentLocationSelector({ onLocationFound }: CurrentLocationSelectorProps) {
  const { coords, loading, error, requestLocation } = useCurrentLocation();

  async function handlePress() {
    const result = await requestLocation();
    if (result) onLocationFound?.(result);
  }

  return (
    <View className="mt-2 gap-2">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: loading, busy: loading }}
        disabled={loading}
        onPress={() => { void handlePress(); }}
        className="min-h-12 flex-row items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
      >
        <LocateFixed accessible={false} size={18} color={colors.primary.DEFAULT} />
        <Text className="flex-1 text-sm font-medium text-primary">{loading ? "Finding your location…" : "Use current location"}</Text>
      </Pressable>
      {error && <Notice variant="error" message={error} />}
      {coords && <Text accessibilityLiveRegion="polite" className="text-sm text-slate-600">Location found. Address lookup is coming soon.</Text>}
    </View>
  );
}

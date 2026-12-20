import { Loading } from "@/components/Loading";
import { Notice } from "@/components/Notice";
import { Text } from "@/components/Typography";
import type { LocationSuggestion } from "@/services/api/location";
import colors from "@/theme/colors";
import { MapPin } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";

type LocationSuggestionsProps = {
  suggestions: LocationSuggestion[];
  loading: boolean;
  error: boolean;
  success: boolean;
  onSelect: (suggestion: LocationSuggestion) => void;
  onRetry: () => void;
  title?: string;
};

export function LocationSuggestions({ suggestions, loading, error, success, onSelect, onRetry, title }: LocationSuggestionsProps) {
  return (
    <View className="mt-2 rounded-xl border border-slate-200 bg-white p-3">
      {title && <Text accessibilityRole="header" className="px-2 pb-1 pt-2 text-sm font-semibold text-slate-600">{title}</Text>}
      {loading ? (
        <Loading variant="inline" label="Searching locations…" className="px-2 py-3" />
      ) : error ? (
        <View className="gap-2">
          <Notice variant="error" message="Couldn't search locations. Please try again." />
          <Pressable accessibilityRole="button" onPress={onRetry} className="min-h-11 justify-center px-2">
            <Text className="text-primary">Try again</Text>
          </Pressable>
        </View>
      ) : suggestions.length ? (
        <ScrollView className="max-h-84" nestedScrollEnabled keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator>
        {suggestions.map((item) => (
        <Pressable key={item.place_id} accessibilityRole="button" onPress={() => onSelect(item)} className="min-h-14 flex-row items-start gap-3 px-2 py-3">
          <MapPin accessible={false} size={18} color={colors.ui.muted} />
          <View className="flex-1">
            <Text className="text-base text-secondary">{item.display_name}</Text>
            {item.address ? <Text className="mt-1 text-sm text-slate-500">{item.address}</Text> : null}
          </View>
        </Pressable>
        ))}
        </ScrollView>
      ) : success ? <Text className="px-2 py-3 text-sm text-slate-600">No locations found. Try another search.</Text> : null}
    </View>
  );
}

import { LocationMarker } from "@/components/LocationMarker";
import { Notice } from "@/components/Notice";
import { Text, TextInput } from "@/components/Typography";
import { useLocationByPlaceIdQuery, useLocationSearchQuery } from "@/hooks";
import type { PlaceDetailsRequest } from "@/hooks/query/useLocationByPlaceIdQuery";
import type { LocationInfo, LocationSuggestion } from "@/services/api/location";
import colors from "@/theme/colors";
import { randomUUID } from "expo-crypto";
import { MapPin } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Keyboard, Pressable, View } from "react-native";

type Props = {
  label: string;
  marker: "origin" | "destination";
  onLocationChange: (location: LocationInfo | null) => void;
  requireRegion?: boolean;
};

export function LocationSearchField({ label, marker, onLocationChange, requireRegion = false }: Props) {
  const [text, setText] = useState("");
  const [searching, setSearching] = useState(false);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [selection, setSelection] = useState<LocationSuggestion | null>(null);
  const [detailsRequest, setDetailsRequest] = useState<PlaceDetailsRequest | null>(null);
  const suggestions = useLocationSearchQuery(searching ? text : "", sessionToken);
  const details = useLocationByPlaceIdQuery(detailsRequest);

  useEffect(() => {
    if (!selection || !details.data || !detailsRequest || selection.place_id !== detailsRequest.placeId) return;
    if (requireRegion && (typeof details.data.region_code !== "string" || !details.data.region_code.trim())) {
      onLocationChange(null);
      return;
    }
    onLocationChange({ ...selection, ...details.data, place_id: selection.place_id, display_name: selection.display_name });
  }, [details.data, detailsRequest, onLocationChange, requireRegion, selection]);

  function selectSuggestion(item: LocationSuggestion) {
    if (!sessionToken) return;
    setSelection(item);
    setText(item.display_name);
    setDetailsRequest({ placeId: item.place_id, sessionToken, attempt: 0 });
    setSessionToken(null);
    setSearching(false);
    onLocationChange(null);
    Keyboard.dismiss();
  }

  const missingRegion = !!details.data && requireRegion &&
    (typeof details.data.region_code !== "string" || !details.data.region_code.trim());
  const showSuggestions = searching && text.trim().length >= 2 && !!sessionToken;

  return (
    <View>
      <Text className="mb-2 text-sm font-medium text-secondary">{label}</Text>
      <View className="min-h-16 flex-row items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <LocationMarker type={marker} active={searching} />
        <TextInput
          accessibilityLabel={`${label} location`}
          value={text}
          onFocus={() => setSearching(true)}
          onChangeText={(value) => {
            setText(value);
            setSearching(true);
            setSelection(null);
            setDetailsRequest(null);
            onLocationChange(null);
            if (!sessionToken && value.trim().length >= 2) setSessionToken(randomUUID());
          }}
          placeholder={`Enter ${label.toLowerCase()} location`}
          placeholderTextColor={colors.ui.muted}
          className="min-h-10 flex-1 text-base text-secondary"
          autoCorrect={false}
        />
      </View>
      {showSuggestions && (
        <View className="mt-2 rounded-xl border border-slate-200 bg-white p-3">
          {suggestions.isDebouncing || suggestions.isFetching ? <Text className="px-2 py-3 text-sm text-slate-600">Searching locations…</Text> :
            suggestions.isError ? (
              <View className="gap-2"><Notice variant="error" message="Couldn't search locations. Please try again." /><Pressable accessibilityRole="button" onPress={() => { void suggestions.refetch(); }} className="min-h-11 justify-center px-2"><Text className="text-primary">Try again</Text></Pressable></View>
            ) : suggestions.data?.length ? suggestions.data.map((item) => (
              <Pressable key={item.place_id} accessibilityRole="button" onPress={() => selectSuggestion(item)} className="min-h-14 flex-row items-start gap-3 px-2 py-3">
                <MapPin accessible={false} size={18} color={colors.ui.muted} />
                <View className="flex-1"><Text className="text-base text-secondary">{item.display_name}</Text>{item.address ? <Text className="mt-1 text-sm text-slate-500">{item.address}</Text> : null}</View>
              </Pressable>
            )) : suggestions.isSuccess ? <Text className="px-2 py-3 text-sm text-slate-600">No locations found. Try another search.</Text> : null}
        </View>
      )}
      {detailsRequest && details.isFetching && <Text accessibilityLiveRegion="polite" className="mt-2 text-sm text-slate-600">Checking location…</Text>}
      {detailsRequest && (details.isError || missingRegion) && (
        <View className="mt-2 gap-2">
          <Notice variant="error" message={missingRegion ? "We couldn't confirm this pickup location. Please try another." : "We couldn't check this location. Please try again."} />
          {details.isError && <Pressable accessibilityRole="button" onPress={() => setDetailsRequest({ placeId: detailsRequest.placeId, attempt: detailsRequest.attempt + 1 })} className="min-h-11 justify-center"><Text className="text-primary">Try again</Text></Pressable>}
        </View>
      )}
    </View>
  );
}

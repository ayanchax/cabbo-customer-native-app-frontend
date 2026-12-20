import { Loading } from "@/components/Loading";
import { CurrentLocationSelector } from "@/components/CurrentLocationSelector";
import { LocationMarker } from "@/components/LocationMarker";
import { LocationSuggestions } from "@/components/LocationSuggestions";
import { Notice } from "@/components/Notice";
import type { TextInputRef } from "@/components/Typography";
import { Text, TextInput } from "@/components/Typography";
import { useLocationByPlaceIdQuery, useLocationSearchQuery, useRecentLocations } from "@/hooks";
import type { PlaceDetailsRequest } from "@/hooks/query/useLocationByPlaceIdQuery";
import type { LocationInfo, LocationSuggestion } from "@/services/api/location";
import colors from "@/theme/colors";
import { randomUUID } from "expo-crypto";
import { useEffect, useRef, useState, type ComponentRef, type RefObject } from "react";
import { Keyboard, Pressable, View } from "react-native";

type Props = {
  label: string;
  marker: "origin" | "destination";
  onLocationChange: (location: LocationInfo | null) => void;
  requireRegion?: boolean;
  searching: boolean;
  onSearchingChange: (searching: boolean) => void;
  fieldRef: RefObject<ComponentRef<typeof View> | null>;
  account: string;
};

export function LocationSearchField({ label, marker, onLocationChange, requireRegion = false, searching, onSearchingChange, fieldRef, account }: Props) {
  const [text, setText] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<TextInputRef>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [selection, setSelection] = useState<LocationSuggestion | null>(null);
  const [detailsRequest, setDetailsRequest] = useState<PlaceDetailsRequest | null>(null);
  const [showRecentsOnFocus, setShowRecentsOnFocus] = useState(false);
  const { recentLocations, saveRecentLocation } = useRecentLocations(account);
  const suggestions = useLocationSearchQuery(searching ? text : "", sessionToken);
  const details = useLocationByPlaceIdQuery(detailsRequest);

  useEffect(() => {
    if (!searching) inputRef.current?.blur();
  }, [searching]);

  useEffect(() => {
    if (!selection || !details.data || !detailsRequest || selection.place_id !== detailsRequest.placeId) return;
    if (requireRegion && (typeof details.data.region_code !== "string" || !details.data.region_code.trim())) {
      onLocationChange(null);
      return;
    }
    onLocationChange({ ...selection, ...details.data, place_id: selection.place_id, display_name: selection.display_name });
  }, [details.data, detailsRequest, onLocationChange, requireRegion, selection]);

  function selectSuggestion(item: LocationSuggestion, recent = false) {
    if (!recent && !sessionToken) return;
    setSelection(item);
    setText(item.display_name);
    setDetailsRequest({ placeId: item.place_id, sessionToken: recent ? undefined : sessionToken ?? undefined, attempt: 0, requestId: randomUUID() });
    setSessionToken(null);
    setShowRecentsOnFocus(false);
    saveRecentLocation(item);
    onSearchingChange(false);
    onLocationChange(null);
    Keyboard.dismiss();
  }

  const missingRegion = !!details.data && requireRegion &&
    (typeof details.data.region_code !== "string" || !details.data.region_code.trim());
  const showRecents = searching && showRecentsOnFocus && recentLocations.length > 0;
  const showSuggestions = searching && !showRecentsOnFocus && text.trim().length >= 2 && !!sessionToken;

  return (
    <View ref={fieldRef} collapsable={false}>
      {/* Input label */}
      <Text className="mb-2 text-sm font-medium text-secondary">{label}</Text>
      <View className={`min-h-16 flex-row items-center gap-3 rounded-xl border bg-white px-4 py-3 ${focused || showSuggestions || showRecents ? "border-primary" : "border-slate-200"}`}>
        <LocationMarker type={marker} active={searching} />
        <TextInput
          ref={inputRef}
          accessibilityLabel={`${label} location`}
          value={text}
          selectTextOnFocus
          onFocus={() => { setFocused(true); setShowRecentsOnFocus(true); onSearchingChange(true); }}
          onBlur={() => setFocused(false)}
          onChangeText={(value) => {
            setText(value);
            setShowRecentsOnFocus(value.trim().length < 2);
            onSearchingChange(true);
            setSelection(null);
            setDetailsRequest(null);
            onLocationChange(null);
            if (!sessionToken && value.trim().length >= 2) setSessionToken(randomUUID());
          }}
          placeholder={`Enter ${label.toLowerCase()} location`}
          placeholderTextColor={colors.ui.muted}
          className="min-h-10 flex-1 text-base text-secondary"
          autoCorrect={false}
          autoComplete={"off"} // We do not want to auto complete or auto fill locations

        />
      </View>
      {searching && marker === "origin" && (
        <CurrentLocationSelector />
      )}
      {showRecents && (
        <LocationSuggestions
          title="Recent locations"
          suggestions={recentLocations}
          loading={false}
          error={false}
          success
          onSelect={(item) => selectSuggestion(item, true)}
          onRetry={() => {}}
        />
      )}
      {showSuggestions && (
        <LocationSuggestions
          suggestions={suggestions.data ?? []}
          loading={suggestions.isDebouncing || suggestions.isFetching}
          error={suggestions.isError}
          success={suggestions.isSuccess}
          onSelect={(item) => selectSuggestion(item)}
          onRetry={() => { void suggestions.refetch(); }}
        />
      )}
      {detailsRequest && details.isFetching && <Loading variant="inline" label="Checking location…" className="mt-2" />}
      {detailsRequest && (details.isError || missingRegion) && (
        <View className="mt-2 gap-2">
          <Notice variant="error" message={missingRegion ? "We couldn't confirm this pickup location. Please try another." : "We couldn't check this location. Please try again."} />
          {details.isError && <Pressable accessibilityRole="button" onPress={() => setDetailsRequest({ placeId: detailsRequest.placeId, requestId: detailsRequest.requestId, attempt: detailsRequest.attempt + 1 })} className="min-h-11 justify-center"><Text className="text-primary">Try again</Text></Pressable>}
        </View>
      )}

    </View>
  );
}

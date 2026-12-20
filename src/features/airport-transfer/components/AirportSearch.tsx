import { LocationMarker, LocationSearchField, Text, TextInput } from "@/components";
import type { TextInputRef } from "@/components/Typography";
import type { Airport } from "@/services/api/airports";
import type { LocationInfo } from "@/services/api/location";
import colors from "@/theme/colors";
import { TRIP_TYPES } from "@/utils/constants";
import { Check, ChevronDown, Search } from "lucide-react-native";
import { useState, type ComponentRef, type RefObject } from "react";
import { Pressable, View } from "react-native";
import { AirportDirection } from "../constants";

type AirportSearchProps = {
  airports: Airport[];
  direction: AirportDirection;
  selecting: boolean;
  onSelectingChange: (selecting: boolean) => void;
  airportFieldRef: RefObject<ComponentRef<typeof View> | null>;
  onLocationChange: (location: LocationInfo | null) => void;
  searchingLocation: boolean;
  onSearchingLocationChange: (searching: boolean) => void;
  locationFieldRef: RefObject<ComponentRef<typeof View> | null>;
  airportInputRef: RefObject<TextInputRef | null>;
  customerAccount: string;
};

export function AirportSearch({ airports, direction, selecting, onSelectingChange, airportFieldRef, onLocationChange, searchingLocation, onSearchingLocationChange, locationFieldRef, airportInputRef, customerAccount }: AirportSearchProps) {
  const suggestedNearestAirportId = airports[0]?.place_id
  const [selectedId, setSelectedId] = useState(() => suggestedNearestAirportId); // Select the zeroth airport as we mount as it is sorted from the backend to be the most relevant airport, based on the client's location.
  const [query, setQuery] = useState("");
  const selected = airports.find((airport) => airport.place_id === selectedId);
  const matches = airports.filter((airport) => {
    const search = query.trim().toLocaleLowerCase();
    return [airport.display_name, airport.address, airport.region, airport.iata_code]
      .some((value) => value?.toLocaleLowerCase().includes(search));
  });
  const toAirport = direction === TRIP_TYPES.AIRPORT_DROPOFF;

  const airportField = (
    <View ref={airportFieldRef} collapsable={false}>
      <Text className="mb-2 text-sm font-medium text-secondary">{toAirport ? "Destination" : "Pickup"}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${toAirport ? "Destination" : "Pickup"} airport: ${selected?.display_name ?? "Choose an airport"}`}
        accessibilityState={{ expanded: selecting }}
        onPress={() => { onSelectingChange(!selecting); setQuery(""); }}
        className={`min-h-16 flex-row items-center gap-3 rounded-xl border bg-white px-4 py-3 ${selecting ? "border-primary" : "border-slate-200"}`}
      >
        <LocationMarker type={toAirport ? "destination" : "origin"} active={selecting} />
        <Text className="flex-1 text-base text-secondary">{selected?.display_name ?? "Choose an airport"}</Text>
        <ChevronDown accessible={false} size={20} color={colors.ui.muted} />
      </Pressable>
      {selecting && (
        <View className="mt-2 rounded-xl border border-slate-200 bg-white p-3">
          <View className="flex-row items-center gap-2 rounded-lg bg-slate-50 px-3">
            <Search accessible={false} size={18} color={colors.ui.muted} />
            <TextInput
              ref={airportInputRef}
              accessibilityLabel="Search supported airports"
              value={query}
              onChangeText={setQuery}
              placeholder="Search airports"
              placeholderTextColor={colors.ui.muted}
              className="min-h-12 flex-1 text-base text-secondary"
            />
          </View>
          <View accessibilityRole="radiogroup" accessibilityLabel="Supported airports">
            {matches.length ? matches.map((airport) => (
              <Pressable
                key={airport.place_id}
                accessibilityRole="radio"
                accessibilityState={{ checked: airport.place_id === selectedId }}
                onPress={() => { setSelectedId(airport.place_id); onSelectingChange(false); setQuery(""); }}
                className="min-h-14 flex-row items-center gap-3 px-2 py-3"
              >
                <View className="flex-1">
                  <Text className="text-base text-secondary">{airport.display_name}</Text>
                  <Text className="mt-1 text-sm text-slate-500">{airport.address}</Text>
                  {airport.place_id === suggestedNearestAirportId && (
                    <View className="mt-2 self-start rounded-full bg-green-100 px-2 py-1">
                      <Text className="text-xs font-semibold text-green-800">NEAREST</Text>
                    </View>
                  )}
                </View>
                {airport.place_id === selectedId && <Check accessible={false} size={20} color={colors.primary.DEFAULT} />}
              </Pressable>
            )) : <Text className="px-2 py-4 text-sm text-slate-600">No airports found. Try another search.</Text>}
          </View>
        </View>
      )}
    </View>
  );

  const locationField = <LocationSearchField key={direction} label={toAirport ? "Pickup" : "Destination"} marker={toAirport ? "origin" : "destination"} requireRegion={toAirport} onLocationChange={onLocationChange} searching={searchingLocation} onSearchingChange={onSearchingLocationChange} fieldRef={locationFieldRef} account={customerAccount} />;

  return <View className="gap-5">{toAirport ? <>{locationField}{airportField}</> : <>{airportField}{locationField}</>}</View>;
}

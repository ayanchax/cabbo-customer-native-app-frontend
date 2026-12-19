import { Text, TextInput } from "@/components";
import type { Airport } from "@/services/api/airports";
import colors from "@/theme/colors";
import { TRIP_TYPES } from "@/utils/constants";
import { Check, ChevronDown, MapPin, Plane, Search } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { AirportDirection } from "../constants";

type AirportSearchProps = {
  airports: Airport[];
  direction: AirportDirection;
};

export function AirportSearch({ airports, direction }: AirportSearchProps) {
  const [selectedId, setSelectedId] = useState(() => airports[0]?.place_id);
  const [selecting, setSelecting] = useState(false);
  const [query, setQuery] = useState("");
  const selected = airports.find((airport) => airport.place_id === selectedId);
  const matches = airports.filter((airport) => {
    const search = query.trim().toLocaleLowerCase();
    return [airport.display_name, airport.address, airport.region, airport.iata_code]
      .some((value) => value?.toLocaleLowerCase().includes(search));
  });
  const toAirport = direction === TRIP_TYPES.AIRPORT_DROPOFF;

  const airportField = (
    <View>
      <Text className="mb-2 text-sm font-medium text-secondary">{toAirport ? "Destination" : "Pickup"}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${toAirport ? "Destination" : "Pickup"} airport: ${selected?.display_name ?? "Choose an airport"}`}
        accessibilityState={{ expanded: selecting }}
        onPress={() => { setSelecting((open) => !open); setQuery(""); }}
        className="min-h-16 flex-row items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
      >
        <Plane accessible={false} size={20} color={colors.primary.DEFAULT} />
        <Text className="flex-1 text-base text-secondary">{selected?.display_name ?? "Choose an airport"}</Text>
        <ChevronDown accessible={false} size={20} color={colors.ui.muted} />
      </Pressable>
      {selecting && (
        <View className="mt-2 rounded-xl border border-slate-200 bg-white p-3">
          <View className="flex-row items-center gap-2 rounded-lg bg-slate-50 px-3">
            <Search accessible={false} size={18} color={colors.ui.muted} />
            <TextInput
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
              onPress={() => { setSelectedId(airport.place_id); setSelecting(false); setQuery(""); }}
              className="min-h-14 flex-row items-center gap-3 px-2 py-3"
            >
              <View className="flex-1">
                <Text className="text-base text-secondary">{airport.display_name}</Text>
                <Text className="mt-1 text-sm text-slate-500">{airport.address}</Text>
              </View>
              {airport.place_id === selectedId && <Check accessible={false} size={20} color={colors.primary.DEFAULT} />}
            </Pressable>
          )) : <Text className="px-2 py-4 text-sm text-slate-600">No airports found. Try another search.</Text>}
          </View>
        </View>
      )}
    </View>
  );

  const locationField = (
    <View>
      <Text className="mb-2 text-sm font-medium text-secondary">{toAirport ? "Pickup" : "Destination"}</Text>
      <View className="min-h-16 flex-row items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
        <MapPin accessible={false} size={20} color={colors.ui.muted} />
        <Text className="flex-1 text-base text-slate-500">Location search coming soon</Text>
      </View>
    </View>
  );

  return <View className="gap-5">{toAirport ? <>{locationField}{airportField}</> : <>{airportField}{locationField}</>}</View>;
}

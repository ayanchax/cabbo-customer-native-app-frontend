import { ErrorState, Loading, Text } from "@/components";
import type { TextInputRef } from "@/components/Typography";
import { rideTypeIcons } from "@/features/ride-options";
import { useGeographyQuery } from "@/hooks";
import { BasicLayout } from "@/layouts";
import type { LocationInfo } from "@/services/api/location";
import colors from "@/theme/colors";
import { EXPO_ROUTES, TRIP_TYPES } from "@/utils/constants";
import { router } from "expo-router";
import { CircleAlert, PlaneLanding, PlaneTakeoff } from "lucide-react-native";
import { useRef, useState, type ComponentRef } from "react";
import { Pressable, View, type GestureResponderEvent } from "react-native";
import { AirportSearch } from "./components/AirportSearch";
import { AirportDirection, airportDirections } from "./constants";
import { useAirportsQuery } from "./hooks/query/useAirportsQuery";



const AirportIcon = rideTypeIcons[TRIP_TYPES.AIRPORT_DROPOFF]; // use any airport trip type - the icon is gonna be the same `Plane` lucide icon.

export function AirportScreen() {
  const [direction, setDirection] = useState<AirportDirection | null>(TRIP_TYPES.AIRPORT_DROPOFF);
  const [selectingAirport, setSelectingAirport] = useState(false);
  const [searchingLocation, setSearchingLocation] = useState(false);
  const [, setNonAirportLocation] = useState<LocationInfo | null>(null);
  const airportFieldRef = useRef<ComponentRef<typeof View>>(null);
  const locationFieldRef = useRef<ComponentRef<typeof View>>(null);
  const airportInputRef = useRef<TextInputRef>(null);
  const { clientGeographyData, hasClientGeography } = useGeographyQuery();
  const city = hasClientGeography && typeof clientGeographyData.city === "string"
    ? clientGeographyData.city.trim() || undefined
    : undefined;
  const airports = useAirportsQuery(city, direction !== null);
  const showError = direction !== null && !airports.isPending && airports.isError;
  const showEmpty = direction !== null && !airports.isPending && !showError && airports.data?.length === 0;
  const canShowTripSearchPanel = !showError && !showEmpty && airports?.data

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace(EXPO_ROUTES.HOME);
  }

  function handleTouchOutside(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent;
    if (selectingAirport) {
      airportFieldRef.current?.measure((_x, _y, width, height, left, top) => {
        if (pageX < left || pageX > left + width || pageY < top || pageY > top + height) {
          airportInputRef.current?.blur();
          setSelectingAirport(false);
        }
      });
    }
    if (searchingLocation) {
      locationFieldRef.current?.measure((_x, _y, width, height, left, top) => {
        if (pageX < left || pageX > left + width || pageY < top || pageY > top + height) {
          setSearchingLocation(false);
        }
      });
    }
    return false;
  }

  return (
    <View className="flex-1" onStartShouldSetResponderCapture={handleTouchOutside}>
    <BasicLayout back={goBack} title="Airport transfer" subtitle={direction ? (
      <View className="flex-row items-center gap-1">
        {direction === TRIP_TYPES.AIRPORT_DROPOFF ? (
          <PlaneTakeoff accessible={false} size={16} color={colors.primary.DEFAULT} strokeWidth={1.7} />
        ) : (
          <PlaneLanding accessible={false} size={16} color={colors.primary.DEFAULT} strokeWidth={1.7} />
        )}
        <Text className="text-sm text-slate-700">{direction === TRIP_TYPES.AIRPORT_DROPOFF ? "drop-off" : "pickup"}</Text>
      </View>
    ) : undefined} showTagline={false} overlay={showError ? (
      <ErrorState
        fill={false}
        title="Couldn't load airports"
        message="Please try again in a moment."
        accessibilityLabel="Airports failed to load"
        onRetry={() => { void airports.refetch(); }}
        retrying={airports.isFetching}
        illustration={<View className="h-20 w-20 items-center justify-center rounded-full bg-slate-100"><CircleAlert accessible={false} size={40} color={colors.ui.muted} strokeWidth={1.5} /></View>}
      />
    ) : showEmpty ? (
      <ErrorState
        fill={false}
        title="No airports available"
        message="Please try again later."
        accessibilityRole="status"
        accessibilityLabel="No airports available"
        illustration={<View className="h-20 w-20 items-center justify-center rounded-full bg-slate-100"><AirportIcon accessible={false} size={40} color={colors.ui.muted} strokeWidth={1.5} /></View>}
      />
    ) : undefined}>
      <View className="grow px-3">
        {direction === null && (
          <Text className="text-base leading-6 text-slate-500">Choose whether you’re travelling to or from the airport.</Text>
        )}

        <View accessibilityRole="radiogroup" accessibilityLabel="Airport transfer direction" className={`${direction === null ? "mt-8" : "mt-2"} flex-row gap-1 rounded-2xl bg-slate-100 p-1`}>
          {airportDirections.map(({ value, label }) => {
            const selected = direction === value;
            return (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                onPress={() => { if (value !== direction) { setNonAirportLocation(null); setSelectingAirport(false); setSearchingLocation(false); setDirection(value); } }}
                className={`min-h-14 flex-1 items-center justify-center rounded-xl px-3 py-3 ${selected ? "bg-white" : "active:bg-slate-200"}`}
              >
                <Text className={`text-center text-base font-semibold ${selected ? "text-primary" : "text-secondary"}`}>{label}</Text>
              </Pressable>
            );
          })}
        </View>

        {direction && (
          <View className="mt-8 grow gap-4">
            {airports.isPending ? (
              <Loading variant="inline" label="Loading airports…" className="py-3" />
            ) : canShowTripSearchPanel ? (
              <AirportSearch airports={airports.data} direction={direction} selecting={selectingAirport} onSelectingChange={setSelectingAirport} airportFieldRef={airportFieldRef} airportInputRef={airportInputRef} onLocationChange={setNonAirportLocation} searchingLocation={searchingLocation} onSearchingLocationChange={setSearchingLocation} locationFieldRef={locationFieldRef} />
            ) : null}
          </View>
        )}
      </View>
    </BasicLayout>
    </View>
  );
}

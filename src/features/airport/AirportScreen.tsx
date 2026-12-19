import { ErrorState, Text } from "@/components";
import { rideTypeIcons } from "@/features/ride-options";
import { useGeographyQuery } from "@/hooks";
import { BasicLayout } from "@/layouts";
import colors from "@/theme/colors";
import { EXPO_ROUTES, TRIP_TYPES } from "@/utils/constants";
import { router } from "expo-router";
import { CircleAlert } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { useAirportsQuery } from "./hooks/query/useAirportsQuery";

export type AirportDirection = typeof TRIP_TYPES.AIRPORT_DROPOFF | typeof TRIP_TYPES.AIRPORT_PICKUP;

export const airportDirections: { value: AirportDirection; label: string }[] = [
  { value: TRIP_TYPES.AIRPORT_DROPOFF, label: "To airport" },
  { value: TRIP_TYPES.AIRPORT_PICKUP, label: "From airport" },
];

const AirportIcon = rideTypeIcons[TRIP_TYPES.AIRPORT_DROPOFF]; // use any airport trip type - the icon is gonna be the same `Plane` lucide icon.

export function AirportScreen() {
  const [direction, setDirection] = useState<AirportDirection | null>(TRIP_TYPES.AIRPORT_DROPOFF);
  const { clientGeographyData, hasClientGeography } = useGeographyQuery();
  const city = hasClientGeography && typeof clientGeographyData.city === "string"
    ? clientGeographyData.city.trim() || undefined
    : undefined;
  const airports = useAirportsQuery(city, direction !== null);
  const showErrorState = direction !== null && !airports.isPending && (airports.isError || airports.data?.length === 0);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace(EXPO_ROUTES.HOME);
  }

  return (
    <BasicLayout back={goBack} showTagline={false}>
      <View className="grow px-3 pt-4">
        <View className="flex-row items-center gap-3">
          <AirportIcon accessible={false} size={26} color={colors.primary.DEFAULT} strokeWidth={1.7} />
          <Text accessibilityRole="header" className="flex-1 text-3xl font-bold text-secondary">Airport transfer</Text>
        </View>
        <Text className="mt-3 text-base leading-6 text-slate-500">
          {direction === null
            ? "Choose whether you’re travelling to or from the airport."
            : direction === TRIP_TYPES.AIRPORT_DROPOFF
              ? "Drop-off at the airport."
              : "Pickup from the airport."}
        </Text>

        <View accessibilityRole="radiogroup" accessibilityLabel="Airport transfer direction" className="mt-8 flex-row gap-1 rounded-2xl bg-slate-100 p-1">
          {airportDirections.map(({ value, label }) => {
            const selected = direction === value;
            return (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                onPress={() => setDirection(value)}
                className={`min-h-14 flex-1 items-center justify-center rounded-xl px-3 py-3 ${selected ? "bg-white" : "active:bg-slate-200"}`}
              >
                <Text className={`text-center text-base font-semibold ${selected ? "text-primary" : "text-secondary"}`}>{label}</Text>
              </Pressable>
            );
          })}
        </View>

        {direction && (
          <View className={`mt-8 gap-4 ${showErrorState ? "grow justify-center" : ""}`}>
            {airports.isPending ? (
              <View className="flex-row items-center gap-3 py-3">
                <ActivityIndicator color={colors.primary.DEFAULT} />
                <Text accessibilityLiveRegion="polite" className="text-sm text-slate-600">Loading airports…</Text>
              </View>
            ) : !airports.isError ? (
              <ErrorState
                fill={false}
                title="Couldn't load airports"
                message="Please try again in a moment."
                onRetry={() => { void airports.refetch(); }}
                retrying={airports.isFetching}
                illustration={<View className="h-20 w-20 items-center justify-center rounded-full bg-slate-100"><CircleAlert accessible={false} size={40} color={colors.ui.muted} strokeWidth={1.5} /></View>}
              />
            ) : airports.data.length === 0 ? (
              <ErrorState
                fill={false}
                title="No airports available"
                message="Please try again later."
                accessibilityRole="status"
                accessibilityLabel="No airports available"
                illustration={<View className="h-20 w-20 items-center justify-center rounded-full bg-slate-100"><AirportIcon accessible={false} size={40} color={colors.ui.muted} strokeWidth={1.5} /></View>}
              />
            ) : (
              <View className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <Text className="text-base font-semibold text-secondary">Trip search</Text>
                <Text className="mt-2 text-sm leading-5 text-slate-600">Pickup and destination selection will be available here.</Text>
              </View>
            )}
          </View>
        )}
      </View>
    </BasicLayout>
  );
}

import { BrandFeatureHighlights, BrandSignature, Text } from "@/components";
import { useCustomer, useLogoutCustomer } from "@/features/profile/hooks";
import { RideTypesList } from "@/features/ride-options";
import { BasicLayout } from "@/layouts";
import colors from "@/theme/colors";
import { getTimeGreeting, pickRandom } from "@/utils/common";
import { EXPO_ROUTES, RIDE_TYPES, TRIP_TYPES } from "@/utils/constants";
import { router, type Href } from "expo-router";
import { CalendarDays } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";

const HOME_HEADLINES = [
  "Planning a ride?",
  "Where are you headed?",
  "Where to next?",
  "Ready for your next ride?",
] as const;

type TripType = (typeof TRIP_TYPES)[keyof typeof TRIP_TYPES];
export const RIDE_TYPE_ROUTES: Partial<Record<TripType, Href>> = {
  [TRIP_TYPES.AIRPORT_PICKUP]: EXPO_ROUTES.AIRPORT,
  [TRIP_TYPES.AIRPORT_DROPOFF]: EXPO_ROUTES.AIRPORT,
};
const enabledRideTypes = Object.keys(RIDE_TYPE_ROUTES);

export function HomeScreen() {
  const logout = useLogoutCustomer();
  const { customer } = useCustomer();
  const firstName = customer?.name?.trim().split(/\s+/)[0];
  const greeting = getTimeGreeting();
  const [headline] = useState(() => pickRandom(HOME_HEADLINES));

  async function onLogout() {
    try {
      await logout.mutateAsync();
      router.replace(EXPO_ROUTES.LOGIN);
    } catch {
      // Keep the user on this screen and allow another attempt.
    }
  }
  const handlePressRideType = (rideType: (typeof RIDE_TYPES)[number]) => {
    const route = rideType.tripTypes.map((tripType) => RIDE_TYPE_ROUTES[tripType]).find(Boolean);
    if (route) router.push(route);
  };

  return (
    <BasicLayout showTagline={false}>
      <View className="px-3 pt-6">
        <View className="mb-6">
          <Text className="text-xl text-slate-500">{greeting.text}{firstName ? `, ${firstName}` : ""} {greeting.emoji}</Text>
          <Text accessibilityRole="header" className="mt-2 text-3xl font-semibold text-secondary">
            {headline}
          </Text>
          <Text className="mt-3 text-base leading-6 text-slate-500">
            Plan your ride ahead of time.
          </Text>
        </View>

        <View className="mb-6 flex-row items-center gap-2">
          <CalendarDays size={18} color={colors.primary.DEFAULT} strokeWidth={1.8} accessible={false} />
          <Text className="text-base font-semibold text-secondary">Book a scheduled ride</Text>
        </View>

        <RideTypesList compact enabledRideTypes={enabledRideTypes} onPress={handlePressRideType} />
        <View className="mt-10">
          <BrandFeatureHighlights />
        </View>

        <BrandSignature className="mt-4 pb-0" />


        {/* Enable need basis and remove after profile feature is built */}
        {/* <View className="mt-12">
          {logout.isError && (
            <View className="mb-4">
              <Notice variant="error" message="We couldn't sign you out. Please try again." />
            </View>
          )}
          <Button label="Sign out" loading={logout.isPending} onPress={() => void onLogout()} secondary />
        </View> */}
      </View>
    </BasicLayout>
  );
}

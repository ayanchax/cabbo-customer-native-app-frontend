import { ErrorState, Loading } from "@/components";
import { useCustomerProfileQuery } from "@/features/profile/hooks/query/useCustomerProfileQuery";
import type { CustomerProfile } from "@/services/api";
import colors from "@/theme/colors";
import { EXPO_ROUTES } from "@/utils/constants";
import { SERVER_STATUS_CODES } from "@/utils/serverConstants";
import { isAxiosError } from "axios";
import { Redirect } from "expo-router";
import { CircleUserRound } from "lucide-react-native";
import { createContext, type PropsWithChildren } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export const CustomerContext = createContext<{ customer: CustomerProfile } | null>(null);

export function CustomerProvider({ children }: PropsWithChildren) {
  const profile = useCustomerProfileQuery();

  if (profile.isPending || profile.isFetching) {
    return <SafeAreaView className="flex-1 bg-white"><Loading /></SafeAreaView>;
  }
  if (profile.isError) {
    if (isAxiosError(profile.error) && profile.error.response?.status === SERVER_STATUS_CODES.UNAUTHORIZED) {
      // /Redirect to login if the user is not authorized (e.g., token expired or invalid)
      return <Redirect href={EXPO_ROUTES.LOGIN} />;
    }
    // Show an error state if there was an issue fetching the profile for any other reason
    return <SafeAreaView className="flex-1 bg-white">
      <ErrorState message="We couldn't load your profile. Please try again."
        onRetry={() => { void profile.refetch(); }}
        illustration={<View className="h-28 w-28 items-center justify-center rounded-full bg-slate-100"><CircleUserRound accessible={false} size={64} color={colors.ui.muted} strokeWidth={1.5} /></View>} />
    </SafeAreaView>;
  }
  return <CustomerContext.Provider value={{ customer: profile.data }}>{children}</CustomerContext.Provider>;
}

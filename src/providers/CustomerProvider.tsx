import { ErrorState, Loading } from "@/components";
import { useCustomerProfileQuery } from "@/features/profile/hooks";
import type { CustomerProfile } from "@/services/api";
import { SERVER_STATUS_CODES } from "@/utils/serverConstants";
import { isAxiosError } from "axios";
import { Redirect } from "expo-router";
import { createContext, type PropsWithChildren } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

export const CustomerContext = createContext<{ customer: CustomerProfile } | null>(null);

export function CustomerProvider({ children }: PropsWithChildren) {
  const profile = useCustomerProfileQuery();

  if (profile.isPending || profile.isFetching) {
    return <SafeAreaView className="flex-1 bg-white"><Loading /></SafeAreaView>;
  }
  if (profile.isError) {
    if (isAxiosError(profile.error) && profile.error.response?.status === SERVER_STATUS_CODES.UNAUTHORIZED) {
      return <Redirect href="/(auth)/login" />;
    }
    return <SafeAreaView className="flex-1 bg-white"><ErrorState message="We couldn't load your profile. Please try again." onRetry={() => { void profile.refetch(); }} /></SafeAreaView>;
  }
  return <CustomerContext.Provider value={{ customer: profile.data }}>{children}</CustomerContext.Provider>;
}

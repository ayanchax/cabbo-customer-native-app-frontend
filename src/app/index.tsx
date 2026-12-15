import { ErrorState, Loading } from "@/components";
import { useSessionQuery } from "@/features/auth/hooks";
import colors from "@/theme/colors";
import { EXPO_ROUTES } from "@/utils/constants";
import { Redirect } from "expo-router";
import { ShieldQuestion } from "lucide-react-native";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const session = useSessionQuery();

  if (session.isPending || session.isFetching) {
    return <SafeAreaView className="flex-1 bg-white"><Loading /></SafeAreaView>;
  }

  if (session.isError) {
    return <SafeAreaView className="flex-1 bg-white">
      <ErrorState
        title="We couldn't check your sign-in"
        message="Please try again in a moment."
        onRetry={() => { void session.refetch(); }}
        retrying={session.isFetching}
        illustration={
          <View className="h-28 w-28 items-center justify-center rounded-full bg-slate-100">
            <ShieldQuestion
              size={64}
              color={colors.ui.muted}
              strokeWidth={1.5}
            />
          </View>
        }
      />
    </SafeAreaView>;
  }

  return <Redirect href={session.data ? EXPO_ROUTES.HOME : EXPO_ROUTES.LOGIN} />;
}

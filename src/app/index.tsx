import { ErrorState, Loading } from "@/components";
import { useSessionQuery } from "@/features/auth/hooks";
import { Redirect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const session = useSessionQuery();

  if (session.isPending || session.isFetching) {
    return <SafeAreaView className="flex-1 bg-white"><Loading /></SafeAreaView>;
  }

  if (session.isError) {
    return <SafeAreaView className="flex-1 bg-white">
      <ErrorState
        message="We couldn't check your sign-in. Please try again."
        onRetry={() => { void session.refetch(); }}
        retrying={session.isFetching}
      />
    </SafeAreaView>;
  }

  return <Redirect href={session.data ? "/(welcome)/home" : "/(auth)/login"} />;
}

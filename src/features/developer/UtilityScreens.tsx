import { Button, Heading, Notice } from "@/components";
import { AuthShell } from "@/features/auth/components";
import { checkSession } from "@/services/api/auth";
import colors from "@/theme/colors";
import { APP } from "@/utils/constants";
import { useQuery } from "@tanstack/react-query";
import { Redirect, router } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "../auth";

export function CompleteScreen() {
  const session = useQuery({ queryKey: ["auth", "session"], queryFn: checkSession, retry: false, staleTime: 0 });
  if (session.isPending || session.isFetching) return <AuthShell><ActivityIndicator accessibilityLabel="Checking session" color={colors.primary.DEFAULT} /></AuthShell>;
  if (session.isError) return <AuthShell footer={<Button label="Try again" onPress={() => { void session.refetch(); }} loading={session.isFetching} />}><Notice variant="error" message="We couldn't confirm your session. Please try again." /></AuthShell>;
  if (!session.data) return <Redirect href="/(auth)/login" />;
  return <AuthShell><View className="flex-1 justify-center py-12"><Heading eyebrow="WELCOME" title="You're signed in." description="Your Cabbo session is active. The home screen is coming soon." /></View></AuthShell>;
}



export function SessionExpiredScreen() {
  const { setJourney } = useAuth();
  return <AuthShell footer={<Button label="Sign in again" onPress={() => { setJourney(null); router.replace("/(auth)/login"); }} />}><View className="flex-1 justify-center py-12"><Heading eyebrow="LET'S RECONNECT" title={"Sign in to\nkeep going."} description={APP.copy.sessionExpiredDescription} /></View></AuthShell>;
}

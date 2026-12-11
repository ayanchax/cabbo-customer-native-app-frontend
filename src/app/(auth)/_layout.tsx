import { AuthFlowProvider } from "@/providers";
import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <AuthFlowProvider>
      {/* Render every auth route inside the Stack */}
      <Stack screenOptions={{ headerShown: false }} />
    </AuthFlowProvider>
  );
}

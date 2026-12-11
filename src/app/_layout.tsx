import "@/global.css";
import { AppProviders } from "@/providers";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";

void SplashScreen.preventAutoHideAsync(); // Keep the splash screen visible while we fetch resources from the AppProviders and stacked Gates. This will be hidden once the startup gates are ready to render or if there is an error during startup.
export default function RootLayout() {
  return (
    <AppProviders>
      {/* Render the index.tsx Redirect inside the Stack */}
      <Stack screenOptions={{ headerShown: false }} />
    </AppProviders>
  );
}

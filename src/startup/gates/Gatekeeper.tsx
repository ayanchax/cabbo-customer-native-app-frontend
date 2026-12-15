import * as SplashScreen from "expo-splash-screen";
import { useCallback, useEffect, type PropsWithChildren } from "react";
import { FontGate } from "./FontGate";
import { GeographyGate } from "./GeographyGate";
import { NetworkGate } from "./NetworkGate";


const hideSplashScreen = async () => {
  try {
    void SplashScreen.hideAsync();
  } catch (error) {
    console.error("Error hiding splash screen:", error);
  }
}

export function Gatekeeper({ children }: PropsWithChildren) {
  const handleStartupError = useCallback(() => {
    hideSplashScreen(); // Hide the splash screen in case of an error during startup, we hide the splash in case of error, because the gate responsible for the error will then be able to render an error message to the user by blocking the root stack, and we don't want the splash screen to block that error message.
  }, []);

  return (
    <FontGate onError={handleStartupError}>
      <NetworkGate onOffline={handleStartupError}>
        <GeographyGate>
          <StartupReady>{children}</StartupReady>
        </GeographyGate>
      </NetworkGate>
    </FontGate>
  );
}

function StartupReady({ children }: PropsWithChildren) {
  useEffect(() => {
    hideSplashScreen(); // Hide the splash screen once the startup gates are ready to render the children/root stack, which is ideally this -> <Stack screenOptions={{ headerShown: false }} />
  }, []);

  return children;
}

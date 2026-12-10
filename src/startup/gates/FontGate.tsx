import { FONT_ASSETS } from "@/theme/typography";
import { APP } from "@/utils/constants";
import { useFonts } from "expo-font";
import { useEffect, useState, type PropsWithChildren } from "react";
import { Pressable, Text, View } from "react-native";

export function FontGate({ children, onError }: PropsWithChildren<{ onError: () => void }>) {
  const [attempt, setAttempt] = useState(0);
  return (
    <FontAttempt key={attempt} onError={onError} onRetry={() => setAttempt((value) => value + 1)}>
      {children}
    </FontAttempt>
  );
}

function FontAttempt({ children, onError, onRetry }: PropsWithChildren<{ onError: () => void; onRetry: () => void }>) {
  const [fontsLoaded, fontError] = useFonts(FONT_ASSETS);
  useEffect(() => {
    if (fontError) onError();
  }, [fontError, onError]);

  if (fontError) {
    return (
      <View className="flex-1 justify-center gap-5 bg-white p-8">
        <Text accessibilityRole="header" className="text-2xl font-bold text-secondary">
          {APP.copy.startupErrorTitle}
        </Text>
        <Text className="text-base text-slate-600">
          {APP.copy.startupErrorDescription}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={onRetry}
          className="min-h-14 items-center justify-center rounded-2xl bg-primary px-5 py-4"
        >
          <Text className="text-base font-semibold text-white">{APP.copy.tryAgain}</Text>
        </Pressable>
      </View>
    );
  }

  return fontsLoaded ? children : null;
}

 

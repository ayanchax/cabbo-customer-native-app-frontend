import colors from "@/theme/colors";
import { useEffect } from "react";
import { View } from "react-native";
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";

export function LocationMarker({ type, active = false }: { type: "origin" | "destination"; active?: boolean }) {
  const color = colors.location[type];
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (active && !reducedMotion) {
      progress.value = withRepeat(withTiming(1, { duration: 1000 }), -1);
    } else {
      cancelAnimation(progress);
      progress.value = 0;
    }
    return () => cancelAnimation(progress);
  }, [active, progress, reducedMotion]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: 0.4 * (1 - progress.value),
    transform: [{ scale: 1 + progress.value }],
  }));

  return (
    <View accessible={false} className="h-5 w-5 items-center justify-center">
      {active && !reducedMotion && <Animated.View style={[{ position: "absolute", width: 10, height: 10, borderRadius: 5, backgroundColor: color }, pulseStyle]} />}
      <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
    </View>
  );
}

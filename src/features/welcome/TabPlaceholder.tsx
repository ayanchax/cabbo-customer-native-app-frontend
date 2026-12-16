import { Text } from "@/components";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function TabPlaceholder({ title }: { title: string }) {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 justify-center px-6">
        <Text accessibilityRole="header" className="text-2xl font-semibold text-secondary">{title}</Text>
        <Text className="mt-3 text-base text-slate-500">This screen is still being built.</Text>
      </View>
    </SafeAreaView>
  );
}

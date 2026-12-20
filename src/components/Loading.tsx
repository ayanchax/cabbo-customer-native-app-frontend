import { Text } from "@/components/Typography";
import colors from "@/theme/colors";
import { ActivityIndicator, View } from "react-native";

type LoadingProps = {
  label?: string;
  className?: string;
  variant?: "centered" | "inline";
};

export function Loading({ label, className = "", variant = "centered" }: LoadingProps) {
  return (
    <View className={`${variant === "inline" ? "flex-row items-center justify-start" : "flex-1 items-center justify-center"} gap-3 ${className}`}>
      <ActivityIndicator accessibilityLabel={label ?? "Loading"} color={colors.primary.DEFAULT} />
      {label ? <Text className="text-sm text-slate-600">{label}</Text> : null}
    </View>
  );
}

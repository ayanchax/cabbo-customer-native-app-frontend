import { Text } from "@/components/Typography";
import colors from "@/theme/colors";
import { ActivityIndicator, View } from "react-native";

type LoadingProps = {
  label?: string;
  className?: string;
};

export function Loading({ label, className = "" }: LoadingProps) {
  return (
    <View className={`flex-1 items-center justify-center gap-3 ${className}`}>
      <ActivityIndicator accessibilityLabel={label ?? "Loading"} color={colors.primary.DEFAULT} />
      {label ? <Text className="text-sm text-slate-600">{label}</Text> : null}
    </View>
  );
}

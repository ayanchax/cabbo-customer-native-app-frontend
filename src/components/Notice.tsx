import { Text } from "@/components/Typography";
import colors from "@/theme/colors";
import { CircleAlert, Info, X } from "lucide-react-native";
import { Pressable, View } from "react-native";

export function Notice({ message, error = false, onDismiss, dismissLabel = "Dismiss notice" }: { message: string; error?: boolean; onDismiss?: () => void; dismissLabel?: string }) {
  return <View className={`flex-row items-start gap-3 rounded-2xl p-4 ${error ? "bg-red-50" : "bg-blue-50"}`}>
    {error ? (
      <CircleAlert accessible={false} size={20} color={colors.ui.error} />
    ) : (
      <Info accessible={false} size={20} color={colors.primary.DEFAULT} />
    )}
    <Text accessibilityLiveRegion="polite" className={`flex-1 text-sm leading-5 ${error ? "text-red-800" : "text-slate-700"}`}>{message}</Text>
    {onDismiss && (
      <Pressable accessibilityRole="button" accessibilityLabel={dismissLabel} onPress={onDismiss} hitSlop={10}>
        <X accessible={false} size={20} color={error ? colors.ui.error : colors.ui.icon} />
      </Pressable>
    )}
  </View>;
}

import { Button } from "@/components/Button";
import { Notice } from "@/components/Notice";
import { Text } from "@/components/Typography";
import { View } from "react-native";

type ErrorStateProps = {
  message: string;
  title?: string;
  onRetry?: () => void;
  retryLabel?: string;
  retrying?: boolean;
  className?: string;
  accessibilityLabel?: string;
  accessibilityRole?: "alert" | "status" | "none" | "header" | undefined;
  showNotice?: boolean;
};

export function ErrorState({
  message,
  title = "Something went wrong",
  onRetry,
  retryLabel = "Try again",
  retrying = false,
  className = "",
  accessibilityLabel = "Error state",
  accessibilityRole = "alert",
  showNotice=false
}: ErrorStateProps) {
  return (
    <View className={`flex-1 justify-center px-6 ${className}`} accessibilityLabel={accessibilityLabel} accessibilityRole={accessibilityRole}>
      <View className="w-full max-w-lg self-center">
        <Text accessibilityRole="header" className="text-2xl font-bold text-secondary">{title}</Text>
        <View className="mt-3">
          {showNotice ? <Notice variant="error" message={message} /> : <Text className="text-base leading-6 text-slate-600">{message}</Text>}
        </View>
        {onRetry ? <View className="mt-6"><Button label={retryLabel} onPress={onRetry} loading={retrying} /></View> : null}
      </View>
    </View>
  );
}

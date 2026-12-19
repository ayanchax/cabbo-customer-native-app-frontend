import { Button } from "@/components/Button";
import { Notice } from "@/components/Notice";
import { Text } from "@/components/Typography";
import { ReactNode } from "react";
import { View } from "react-native";

type ErrorStateProps = {
  message: string;
  title?: string;
  illustration?: ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
  retrying?: boolean;
  className?: string;
  accessibilityLabel?: string;
  accessibilityRole?: "alert" | "status" | "none" | "header" | undefined;
  showNotice?: boolean;
  fill?: boolean;
};

export function ErrorState({
  message,
  title = "Something went wrong",
  illustration,
  onRetry,
  retryLabel = "Try again",
  retrying = false,
  className = "",
  accessibilityLabel = "Error state",
  accessibilityRole = "alert",
  showNotice=false,
  fill = true,
  
}: ErrorStateProps) {
  return (
    <View
      className={`${fill ? "flex-1" : ""} justify-center px-6 ${className}`}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityRole}
    >
      <View className="w-full max-w-sm self-center">
        {illustration != null && (
          <View className="mb-6 items-center">
            {illustration}
          </View>
        )}

        <Text
          // header is used here to indicate that this is a heading for the error state, which is appropriate for accessibility purposes.
          accessibilityRole={"header"}
          className="text-center text-2xl font-bold text-secondary"
        >
          {title}
        </Text>

        <View className="mt-3">
          {showNotice ? (
            <Notice variant="error" message={message} />
          ) : (
            <Text className="text-center text-base leading-6 text-slate-600">
              {message}
            </Text>
          )}
        </View>

        {onRetry && (
          <View className="mt-8">
            <Button
              label={retryLabel}
              onPress={onRetry}
              loading={retrying}
            />
          </View>
        )}
      </View>
    </View>
  );
}

import { Text } from "@/components/Typography";
import colors from "@/theme/colors";
import { CheckCircle2, CircleAlert, Info, TriangleAlert, X } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";

type NoticeVariant = "default" | "secondary" | "info" | "success" | "warn" | "error";

const variants = {
  default: { background: "bg-slate-50", text: "text-slate-700", icon: Info, iconColor: colors.ui.icon },
  secondary: { background: "bg-slate-100", text: "text-slate-700", icon: Info, iconColor: colors.ui.icon },
  info: { background: "bg-blue-50", text: "text-slate-700", icon: Info, iconColor: colors.primary.DEFAULT },
  success: { background: "bg-green-50", text: "text-green-800", icon: CheckCircle2, iconColor: colors.ui.success },
  warn: { background: "bg-amber-50", text: "text-amber-900", icon: TriangleAlert, iconColor: colors.ui.warning },
  error: { background: "bg-red-50", text: "text-red-800", icon: CircleAlert, iconColor: colors.ui.error },
} satisfies Record<NoticeVariant, { background: string; text: string; icon: typeof Info; iconColor: string }>;

type NoticeProps = {
  message: string;
  variant?: NoticeVariant;
  onDismiss?: () => void;
  dismissLabel?: string;
  autoDismiss?: boolean;
  duration?: number;
};

export function Notice({ message, variant = "info", onDismiss, dismissLabel = "Dismiss notice", autoDismiss = false, duration = 5 }: NoticeProps) {
  const [dismissedMessage, setDismissedMessage] = useState<string | null>(null);
  const onDismissRef = useRef(onDismiss);

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (!autoDismiss || dismissedMessage === message) return;
    const timer = setTimeout(() => {
      setDismissedMessage(message);
      onDismissRef.current?.();
    }, Math.max(0, duration) * 1000);
    return () => clearTimeout(timer);
  }, [autoDismiss, duration, message, dismissedMessage]);

  const { background, text, icon: Icon, iconColor } = variants[variant];
  if (dismissedMessage === message) return null;
  return (
    <View className={`flex-row items-start gap-3 rounded-2xl p-4 ${background}`}>
      <Icon accessible={false} size={20} color={iconColor} />
      <Text accessibilityLiveRegion="polite" className={`flex-1 text-sm leading-5 ${text}`}>{message}</Text>
      {onDismiss && (
        <Pressable accessibilityRole="button" accessibilityLabel={dismissLabel} onPress={onDismiss} hitSlop={10}>
          <X accessible={false} size={20} color={iconColor} />
        </Pressable>
      )}
    </View>
  );
}

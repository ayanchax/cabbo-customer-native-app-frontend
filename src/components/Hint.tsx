import { Text } from "@/components/Typography";
import colors from "@/theme/colors";
import { Lightbulb, type LucideIcon } from "lucide-react-native";
import { View } from "react-native";

type HintProps = {
  message: string;
  icon?: LucideIcon;
  className?: string;
};

export function Hint({ message, icon: Icon = Lightbulb, className = "" }: HintProps) {
  return (
    <View className={`flex-row items-start gap-2 ${className}`}>
      <Icon accessible={false} size={16} color={colors.ui.muted} />
      <Text className="flex-1 text-sm leading-5 text-slate-600">{message}</Text>
    </View>
  );
}

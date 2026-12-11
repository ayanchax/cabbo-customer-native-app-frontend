import { Text } from "@/components/Typography";
import colors from "@/theme/colors";
import { Heart } from "lucide-react-native";
import { View } from "react-native";

export function BrandSignature({ city = "Bangalore", className = "" }: { city?: string; className?: string }) {
  return (
    <View accessible accessibilityLabel={`Made with love in ${city}`} className={`flex-row items-center justify-center gap-1 ${className}`}>
      <Text className="text-sm text-slate-600">Made with</Text>
      <Heart accessible={false} size={14} color={colors.ui.heart} fill={colors.ui.heart} />
      <Text className="text-sm text-slate-600">in {city}</Text>
    </View>
  );
}

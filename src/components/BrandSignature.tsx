import { Text } from "@/components/Typography";
import { BrandModel } from "@/components/icons/cabs";
import colors from "@/theme/colors";
import { APP } from "@/utils/constants";
import { Heart, ShieldCheck } from "lucide-react-native";
import { View } from "react-native";

export function BrandSignature({ city = "Bangalore", className = "", compact = false }: { city?: string; className?: string; compact?: boolean }) {
  const madeWithLove = (
    <View accessible accessibilityLabel={`Made with love in ${city}`} className="flex-row items-center justify-center gap-1">
      <Text className="text-sm text-slate-600">Made with</Text>
      <Heart accessible={false} size={14} color={colors.ui.heart} fill={colors.ui.heart} />
      <Text className="text-sm text-slate-600">in {city}</Text>
    </View>
  );

  if (!compact) {
    return (
      <View className={`items-center px-4 py-5 ${className}`}>
        <View className="relative items-end pt-12">
          <View pointerEvents="none" className="absolute right-1 top-8 h-1 w-14 rounded-full bg-slate-300 opacity-40" />
          <BrandModel accessible={false} style={{ position: "absolute", right: -10, top: -1, opacity: 0.8 }} />
          <Text className="text-2xl font-black tracking-wider text-slate-300">#RideWith{APP.name}</Text>
        </View>
        <View className="mt-4 items-center gap-2">
          <View className="flex-row items-center justify-center gap-2">
            <ShieldCheck accessible={false} size={16} color={colors.accent} />
            <Text className="text-sm font-semibold text-slate-600">Reliable. Simple. Safe.</Text>
          </View>
          {madeWithLove}
        </View>
      </View>
    );
  }

  return (
    <View className={className}>{madeWithLove}</View>
  );
}

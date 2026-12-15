import { ErrorState } from "@/components/ErrorState";
import colors from "@/theme/colors";
import { WifiOff } from "lucide-react-native";
import { View } from "react-native";

export function OfflineState() {
  return (
    <ErrorState
      title="You're offline"
      message="Check your internet connection. We'll continue when you're back online."
      accessibilityLabel="You're offline"
      illustration={<View className="h-28 w-28 items-center justify-center rounded-full bg-slate-100"><WifiOff accessible={false} size={56} color={colors.ui.muted} strokeWidth={1.5} /></View>}
    />
  );
}

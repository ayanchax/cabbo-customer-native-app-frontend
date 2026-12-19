import { Text } from "@/components";
import colors from "@/theme/colors";
import { RIDE_TYPES } from "@/utils/constants";
import { Pressable, View } from "react-native";
import { rideTypeIcons } from "./rideTypeIcons";

type RideTypesListProps = {
  orientation?: "horizontal" | "vertical";
  compact?: boolean;
  enabledRideTypes?: readonly string[];
  onPress?: (ride: (typeof RIDE_TYPES)[number]) => void;
};

export function RideTypesList({ orientation = "horizontal", compact = false, enabledRideTypes = [], onPress }: RideTypesListProps) {
  const horizontal = orientation === "horizontal";

  return (
    <View className={horizontal ? "flex-row flex-wrap gap-3" : "gap-3"}>
      {RIDE_TYPES.map((ride) => {
        const { tripTypes, shortName, title, description } = ride;
        const Icon = rideTypeIcons[tripTypes[0]];
        const enabled = !!onPress && tripTypes.some((tripType) => enabledRideTypes.includes(tripType));
        return (
          <Pressable
            key={tripTypes[0]}
            accessibilityRole="button"
            accessibilityLabel={title}
            accessibilityState={{ disabled: !enabled }}
            disabled={!enabled}
            onPress={() => onPress?.(ride)}
            style={{ opacity: enabled ? 1 : 0.5 }}
            className={compact
              ? `${horizontal ? "min-w-[88px] flex-1 basis-[88px]" : "self-center"} items-center gap-3 py-2`
              : `${horizontal ? "min-w-[150px] flex-1 basis-[150px]" : "flex-row items-center"} gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4`}
          >
            <View className={compact
              ? "h-16 w-16 items-center justify-center rounded-full bg-blue-100"
              : "h-12 w-12 items-center justify-center rounded-xl bg-blue-50"}>
              <Icon size={compact ? 30 : 23} color={colors.primary.DEFAULT} strokeWidth={1.7} accessible={false} />
            </View>
            {compact ? (
              <Text className="text-center text-sm font-medium text-secondary leading-tight">{shortName}</Text>
            ) : (
              <View className={horizontal ? "" : "flex-1"}>
                <Text className="text-base font-semibold text-secondary">{title}</Text>
                <Text className="mt-1 text-sm text-slate-500">{description}</Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

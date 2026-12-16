import highlights from "@/assets/brand/highlights/highlights.json";
import { Text } from "@/components/Typography";
import { APP } from "@/utils/constants";
import { Image, ScrollView, View, type ImageSourcePropType } from "react-native";

// Metro requires a static path for each bundled image.
const images: Record<string, ImageSourcePropType> = {
  "scheduled.webp": require("../../assets/brand/highlights/scheduled.webp"),
  "fares.webp": require("../../assets/brand/highlights/fares.webp"),
  "drivers.webp": require("../../assets/brand/highlights/drivers.webp"),
  "airport.webp": require("../../assets/brand/highlights/airport.webp"),
  "city.webp": require("../../assets/brand/highlights/city.webp"),
  "outstation.webp": require("../../assets/brand/highlights/outstation.webp"),
  "premium.webp": require("../../assets/brand/highlights/premium.webp"),
  "meet-greet.webp": require("../../assets/brand/highlights/meet-greet.webp"),
};

const orderedHighlights = [...highlights].sort((a, b) => a.order - b.order);

export function BrandFeatureHighlights() {
  return (
    <View>
      <Text accessibilityRole="header" className="text-base font-semibold text-secondary">
        {APP.tagline}
      </Text>
      <Text className="mt-2 text-sm leading-5 text-slate-500">
        {APP.copy.brandHighlight}
      </Text>
      <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator={false} className="mt-4" contentContainerClassName="gap-3 pr-6">
        {orderedHighlights.map((highlight) => (
          <View key={highlight.id} className="w-[270px] overflow-hidden rounded-2xl" style={{ backgroundColor: highlight.backgroundColor }}>
            <Image
              source={images[highlight.image]}
              accessible={false}
              resizeMode="cover"
              className="h-[169px] w-full"
            />
            <View className="gap-2 p-4">
              <Text className="text-xs font-semibold" style={{ color: highlight.accentColor }}>
                {highlight.label}
              </Text>
              <Text className="text-lg font-semibold text-secondary">{highlight.title}</Text>
              <Text className="text-sm leading-5 text-secondary">{highlight.description}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

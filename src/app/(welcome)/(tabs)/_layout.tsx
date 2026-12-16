import colors from "@/theme/colors";
import { Tabs } from "expo-router";
import { Clock, Home, User } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function MainTabsLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 8);
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.primary.DEFAULT,
      tabBarInactiveTintColor: colors.ui.muted,
      tabBarStyle: { height: 64 + bottomPadding, paddingTop: 8, paddingBottom: bottomPadding },
    }}>
      {/* Render every tsx inside (tabs) such as home, profile and trips with the below tab content always at the bottom. Expo discovers the tab by name inside (tabs) and shifts them always at the bottom as the main content is rendered as the the respective tab such as home.tsx */}
      {/* Configure the tab routes, labels and icons shown in the bottom tab bar. */}
      {/* The [tabs layout](src/app/(welcome\)/(tabs\)/_layout.tsx) configures the routes, labels and icons shown in the bottom tab bar. Expo Router discovers route files from the directory; the Tabs.Screen entries configure them. */}
      <Tabs.Screen name="home" options={{ title: "Home", tabBarIcon: ({ color, size }) => <Home color={color} size={size} strokeWidth={1.8} /> }} />
      <Tabs.Screen name="trips" options={{ title: "Trips", tabBarIcon: ({ color, size }) => <Clock color={color} size={size} strokeWidth={1.8} /> }} />
      <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: ({ color, size }) => <User color={color} size={size} strokeWidth={1.8} /> }} />
    </Tabs>
  );
}

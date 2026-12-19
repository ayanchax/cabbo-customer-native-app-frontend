import { CustomerProvider } from "@/providers";
import { Stack } from "expo-router";

export default function WelcomeLayout() {
    return <CustomerProvider>
        {/* Render every welcome route such as (welcome)/(tabs)/home.tsx, (welcome)/airport.tsx etc. inside this provider and stack setting*/}
        <Stack screenOptions={{ headerShown: false }} />
    </CustomerProvider>;
}

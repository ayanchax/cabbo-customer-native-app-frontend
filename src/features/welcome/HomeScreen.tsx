
import { Button, Heading, Notice } from "@/components";
import { useCustomer, useLogoutCustomer } from "@/features/profile/hooks";
import { BasicLayout } from "@/layouts";
import { EXPO_ROUTES } from "@/utils/constants";
import { router } from "expo-router";
import { View } from "react-native";

export function HomeScreen() {
    const logout = useLogoutCustomer();
    // Destructuring the customer data from the context using the custom hook
    const { customer } = useCustomer();


    async function onLogout() {
        try {
            await logout.mutateAsync();
            router.replace(EXPO_ROUTES.LOGIN);
        } catch {
            // Keep the user on this screen and allow another attempt.
        }
    }

    return <BasicLayout>
        <View className="flex-1 justify-center px-6 py-12">
            <Heading eyebrow="WELCOME" title="You're signed in." description="Your Cabbo session is active. The home screen is coming soon." />
            {/* Customer information */}
            {customer ? (
                <View className="mb-4">
                    <Notice variant="info" message={`Welcome back, ${customer.name}!`} />
                </View>
            ) : null}
            {/* Temporal logout for testing the complete authentication flow */}
            {logout.isError ? <View className="mb-4"><Notice variant="error" message="We couldn't sign you out. Please try again." /></View> : null}
            <Button label="Sign out" loading={logout.isPending} onPress={() => void onLogout()} secondary />
        </View>
    </BasicLayout>


}

import { Button, CountryFlag, Notice, Text, TextInput } from "@/components";
import type { TextInputRef } from "@/components/Typography";
import { AuthShell } from "@/features/auth/components";
import { useAuthPreview } from "@/features/auth/preview";
import { LegalAgreementStatement } from "@/features/legal";
import { RideTypesStrip } from "@/features/ride-options";
import { useGeographyQuery, useShakeTextInput } from "@/hooks";
import { TEXT_INPUT_PROPERTIES } from "@/theme/properties";
import { APP, DEFAULT_GEOGRAPHY } from "@/utils/constants";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { Keyboard, Pressable, View } from "react-native";
import Animated from "react-native-reanimated";


export function LoginScreen() {
  const { phone, setPhone } = useAuthPreview();
  const { serverGeographyData, hasServerGeography, isMismatch, serverGeographyFetching, retryServerGeography } = useGeographyQuery();
  const [error, setError] = useState("");
  const [focused, setFocused] = useState(false);
  const [dismissedMismatch, setDismissedMismatch] = useState(false);
  const phoneInputRef = useRef<TextInputRef>(null);
  const { shake, shakeStyle } = useShakeTextInput();

  const countryName = typeof serverGeographyData.country_name === "string" ? serverGeographyData.country_name.trim() : "";
  const phoneCode = typeof serverGeographyData.phone_code === "string" ? serverGeographyData.phone_code.trim() : "";
  const countryAvailable = hasServerGeography && !!countryName && !!phoneCode;
  const showMismatch = countryAvailable && !dismissedMismatch && isMismatch

  function next() {
    if (!countryAvailable) return;
    if (!phone) {
      shake();
      setError("Enter your mobile number.");
      phoneInputRef.current?.focus();
      return;
    }
    // The existing India preview accepts ten local digits; the backend remains authoritative.
    if (serverGeographyData.country_code === DEFAULT_GEOGRAPHY.country_code && phone.length !== 10) {
      shake();
      setError("Enter your 10-digit mobile number.");
      phoneInputRef.current?.focus();
      return;
    }
    if (!__DEV__) {
      setError("Sign-in will be available in a future update.");
      return;
    }
    
    Keyboard.dismiss();
    router.push("/(auth)/otp");
  }

  return (
    <AuthShell showTagline={true} scrollToEndOnKeyboard>
      <View className="flex-1 justify-center py-4">
        
        <View className="mb-8 gap-2">
          <Text accessibilityRole="header" className="text-3xl font-bold leading-10 text-secondary">
            {APP.copy.welcome}
          </Text>
          <Text className="text-base leading-6 text-slate-600">
            Enter your mobile number to continue. We&apos;ll send you a verification code.
          </Text>
        </View>

        <Text className="mb-3 text-sm font-medium text-slate-600">Scheduled rides</Text>
        <RideTypesStrip />

        {showMismatch && (
          <View className="mb-6">
            <Notice
              message={`Looks like you're outside ${countryName}. ${APP.name} currently operates in ${countryName} - please use a mobile number from ${countryName}.`}
              onDismiss={() => setDismissedMismatch(true)}
              dismissLabel="Dismiss country notice"
            />
          </View>
        )}

        <View className="gap-3">
          <Text className="text-sm font-medium text-secondary" onPress={() => phoneInputRef.current?.focus()}>
            Mobile number
          </Text>
          <Animated.View style={shakeStyle}>
            <View className={`min-h-16 flex-row items-center rounded-2xl border bg-slate-50 px-4 ${error ? "border-red-500" : focused ? "border-primary" : "border-slate-200"}`}>
              {countryAvailable && (
                <View className="mr-4 flex-row items-center gap-2 border-r border-slate-200 pr-4">
                  <CountryFlag countryCode={serverGeographyData.country_code} />
                  <Text className="text-lg font-medium text-secondary">{phoneCode}</Text>
                </View>
              )}
              <TextInput
                ref={phoneInputRef}
                accessibilityLabel={countryAvailable ? `Mobile number, country code ${phoneCode}` : "Mobile number"}
                value={phone}
                onChangeText={(value) => {
                  setPhone(value.replace(/\D/g, ""));
                  setError("");
                }}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                placeholder="Mobile number"
                placeholderTextColor={TEXT_INPUT_PROPERTIES.placeholderTextColor}
                keyboardType="phone-pad"
                autoComplete="tel"
                maxLength={serverGeographyData.country_code === DEFAULT_GEOGRAPHY.country_code ? 10 : undefined}
                returnKeyType="done"
                onSubmitEditing={next}
                selectionColor={TEXT_INPUT_PROPERTIES.selectionColor}
                className="min-h-16 min-w-0 flex-1 py-4 text-lg text-secondary"
                underlineColorAndroid="transparent"
              />
            </View>
          </Animated.View>
          {error ? <Text accessibilityLiveRegion="polite" className="text-sm text-red-700">{error}</Text> : null}
          {!countryAvailable && (
            <View className="gap-2">
              <Notice message="We couldn't confirm the country for sign-in. Please try again." />
              <Pressable accessibilityRole="button" accessibilityState={{ disabled: serverGeographyFetching }} disabled={serverGeographyFetching} onPress={() => { void retryServerGeography(); }} className="min-h-11 self-start justify-center">
                <Text className="text-sm font-semibold text-primary">{serverGeographyFetching ? "Checking country…" : "Try again"}</Text>
              </Pressable>
            </View>
          )}
        </View>

        <View className="mt-6 gap-4">
          <Button label={'Continue'} loading={false} disabled={!countryAvailable} onPress={next} />
          <LegalAgreementStatement />
        </View>
      </View>
    </AuthShell>
  );
}

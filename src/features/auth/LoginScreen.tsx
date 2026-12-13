import { BrandSignature, Button, CountryFlag, Notice, Text, TextInput } from "@/components";
import type { TextInputRef } from "@/components/Typography";
import { AuthShell } from "@/features/auth/components";
import { LegalAgreementStatement } from "@/features/legal";
import { RideTypesStrip } from "@/features/ride-options";
import { useGeographyQuery, useShakeTextInput } from "@/hooks";
import { authErrorCode, requestOtp } from "@/services/api/auth";
import { TEXT_INPUT_PROPERTIES } from "@/theme/properties";
import { APP, DEFAULT_GEOGRAPHY } from "@/utils/constants";
import { SERVER_ERROR_CODES, SERVER_STATUS_CODES } from "@/utils/serverConstants";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { Keyboard, Pressable, View } from "react-native";
import Animated from "react-native-reanimated";
import { useAuth } from "./hooks/useAuth";


export function LoginScreen() {
  const { setJourney } = useAuth();
  const [phone, setPhone] = useState("");
  const { serverGeographyData, hasServerGeography, isMismatch, serverGeographyFetching, retryServerGeography } = useGeographyQuery();
  const [error, setError] = useState("");
  const [focused, setFocused] = useState(false);
  const [dismissedMismatch, setDismissedMismatch] = useState(false);
  const phoneInputRef = useRef<TextInputRef>(null);
  const requesting = useRef(false);
  const { shake, shakeStyle } = useShakeTextInput();
  const [requestError, setRequestError] = useState("");
  const otpRequest = useMutation({ mutationFn: requestOtp });

  const countryName = typeof serverGeographyData.country_name === "string" ? serverGeographyData.country_name.trim() : "";
  const phoneCode = typeof serverGeographyData.phone_code === "string" ? serverGeographyData.phone_code.trim() : "";
  const countryAvailable = hasServerGeography && !!countryName && !!phoneCode;
  const showMismatch = countryAvailable && !dismissedMismatch && isMismatch

  async function next() {
    setRequestError("");
    if (!countryAvailable || requesting.current || !phoneCode) return;
    if (!phone) {
      shake();
      setError("Enter your mobile number.");
      phoneInputRef.current?.focus();
      return;
    }
    // Match the current web input check; the backend remains authoritative.
    if (serverGeographyData.country_code === DEFAULT_GEOGRAPHY.country_code && phone.length !== 10) {
      shake();
      setError("Enter your 10-digit mobile number.");
      phoneInputRef.current?.focus();
      return;
    }
    requesting.current = true;
    try {
      const fullPhone = `${phoneCode}${phone}`;
      const result = await otpRequest.mutateAsync(fullPhone);
      setJourney({ phone: fullPhone, displayPhone: phone, phoneCode, flow: result.flow, resendAt: result.resendAt, onboardingVerified: false });
      Keyboard.dismiss();
      router.push("/(auth)/otp");
    } catch (requestFailure) {
      const code = authErrorCode(requestFailure);
      const status = isAxiosError(requestFailure) ? requestFailure.response?.status : undefined;
      if (code === SERVER_ERROR_CODES.ALREADY_LOGGED_IN) setRequestError("You're already signed in on another device. Please log out there first.");
      else if (status === SERVER_STATUS_CODES.TOO_MANY_REQUESTS || code === SERVER_ERROR_CODES.OTP_RATE_LIMITED) setRequestError("Too many requests. Please wait a little before trying again.");
      else if (status === SERVER_STATUS_CODES.BAD_REQUEST) setRequestError("Please check your mobile number and try again.");
      else setRequestError("We couldn't send a verification code. Please try again.");
    } finally {
      requesting.current = false;
    }
  }

  return (
    <AuthShell
      showTagline
      scrollToEndOnKeyboard
      footer={
        <>
          <RideTypesStrip className="justify-center" />
          <BrandSignature className="mt-2 mb-2" />
        </>
      }
    >
      <View className="grow justify-center py-4">
        
        <View className="mb-10 gap-3">
          <Text accessibilityRole="header" className="text-3xl font-bold leading-10 text-secondary">
            {APP.copy.welcome}
          </Text>
          <Text className="text-base leading-6 text-slate-600">
            Enter your mobile number to continue. We&apos;ll send you a verification code.
          </Text>
        </View>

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
          <Text disabled={!!requestError || !countryAvailable} className="text-sm font-medium text-secondary disabled:text-slate-400" onPress={() => phoneInputRef.current?.focus()}>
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
                // Set disabled if the country is unavailable, so the user cannot enter a phone number until the country is confirmed.
                editable={countryAvailable}
              />
            </View>
          </Animated.View>
          {/* /Field validation error */}
          {error ? <Text accessibilityLiveRegion="polite" className="text-sm text-red-700">{error}</Text> : null}
          {/* API error */}
          {requestError ? <Notice error message={requestError} /> : null}
          {/* Country unavailability notice */}
          {!countryAvailable && (
            <View className="gap-2">
              <Notice message="We couldn't confirm the country for sign-in. Please try again." />
              <Pressable accessibilityRole="button" accessibilityState={{ disabled: serverGeographyFetching }} disabled={serverGeographyFetching} onPress={() => { void retryServerGeography(); }} className="min-h-11 self-start justify-center">
                <Text className="text-sm font-semibold text-primary">{serverGeographyFetching ? "Checking country…" : "Try again"}</Text>
              </Pressable>
            </View>
          )}
        </View>

        <View className="mt-8 gap-5">
          <Button label="Continue" loading={otpRequest.isPending} disabled={!countryAvailable} onPress={() => void next()} />
          <LegalAgreementStatement />
        </View>
      </View>
    </AuthShell>
  );
}

import { BrandSignature, Button, CountryFlag, Notice, Text, TextInput } from "@/components";
import type { TextInputRef } from "@/components/Typography";
import { LegalAgreementStatement } from "@/features/legal";
import { RideTypesStrip } from "@/features/ride-options";
import { useGeographyQuery, useShakeTextInput } from "@/hooks";
import { AuthLayout } from "@/layouts";
import { authErrorCode, authRetryAfterSeconds } from "@/services/api/auth";
import { TEXT_INPUT_PROPERTIES } from "@/theme/properties";
import { formatCountdown } from "@/utils/common";
import { APP, DEFAULT_GEOGRAPHY, EXPO_ROUTES } from "@/utils/constants";
import { ONE_SECOND_MS } from "@/utils/dateTimeConstants";
import { SERVER_ERROR_CODES, SERVER_STATUS_CODES } from "@/utils/serverConstants";
import { isAxiosError } from "axios";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Keyboard, Pressable, View } from "react-native";
import Animated from "react-native-reanimated";
import { DeviceSwitchPrompt } from "./DeviceSwitchPrompt";
import { useAuth, useDeviceSwitch, useRequestOtp } from "./hooks";


export function LoginScreen() {
  const { setJourney, phoneDraft } = useAuth();
  const [phone, setPhone] = useState(phoneDraft);
  const { serverGeographyData, hasServerGeography, isMismatch, serverGeographyFetching, retryServerGeography } = useGeographyQuery();
  const [error, setError] = useState("");
  const [focused, setFocused] = useState(false);
  const [dismissedMismatch, setDismissedMismatch] = useState(false);
  const phoneInputRef = useRef<TextInputRef>(null);
  const requesting = useRef(false);
  const { shake, shakeStyle } = useShakeTextInput();
  const [requestError, setRequestError] = useState("");
  const [retryAt, setRetryAt] = useState(0);
  const [retrySeconds, setRetrySeconds] = useState(0);
  const otpRequest = useRequestOtp();
  const deviceSwitch = useDeviceSwitch();
  const [switchPhone, setSwitchPhone] = useState<{ phone: string; displayPhone: string; phoneCode: string } | null>(null);
  const [switchError, setSwitchError] = useState("");

  useEffect(() => {
    if (!retryAt) return;
    const update = () => setRetrySeconds(Math.max(0, Math.ceil((retryAt - Date.now()) / ONE_SECOND_MS)));
    update();
    const timer = setInterval(update, ONE_SECOND_MS);
    return () => clearInterval(timer);
  }, [retryAt]);

  const countryName = typeof serverGeographyData.country_name === "string" ? serverGeographyData.country_name.trim() : "";
  const phoneCode = typeof serverGeographyData.phone_code === "string" ? serverGeographyData.phone_code.trim() : "";
  const countryAvailable = hasServerGeography && !!countryName && !!phoneCode;
  const showMismatch = countryAvailable && !dismissedMismatch && isMismatch

  async function next() {
    setRequestError("");
    if (!countryAvailable || requesting.current || !phoneCode || Date.now() < retryAt) return;
    if (!phone) {
      shake();
      setError(`Enter your ${countryName} mobile number.`);
      phoneInputRef.current?.focus();
      return;
    }
    // Match the current web input check; the backend still remains authoritative. This is just a safety net client check to avoid unnecessary API calls and user frustration.
    if (serverGeographyData.country_code === DEFAULT_GEOGRAPHY.country_code && phone.length !== DEFAULT_GEOGRAPHY.mobile_number_length) {
      shake();
      setError(`Enter your ${DEFAULT_GEOGRAPHY.mobile_number_length}-digit ${countryName} mobile number.`);
      phoneInputRef.current?.focus();
      return;
    }
    requesting.current = true;
    try {
      const fullPhone = `${phoneCode}${phone}`;
      const result = await otpRequest.mutateAsync(fullPhone);
      setJourney({ phone: fullPhone, displayPhone: phone, phoneCode, flow: result.flow, resendAt: result.resendAt, onboardingVerified: false });
      Keyboard.dismiss();
      router.push(EXPO_ROUTES.OTP);
    } catch (requestFailure) {
      const code = authErrorCode(requestFailure);
      const status = isAxiosError(requestFailure) ? requestFailure.response?.status : undefined;
      if (code === SERVER_ERROR_CODES.ALREADY_LOGGED_IN) {
        Keyboard.dismiss();
        setSwitchError("");
        setSwitchPhone({ phone: `${phoneCode}${phone}`, displayPhone: phone, phoneCode });
      }
      else if (status === SERVER_STATUS_CODES.TOO_MANY_REQUESTS || code === SERVER_ERROR_CODES.OTP_RATE_LIMITED) {
        const retryAfter = authRetryAfterSeconds(requestFailure); //seconds
        setRetryAt(Date.now() + retryAfter * ONE_SECOND_MS);
        setRetrySeconds(Math.ceil(retryAfter));
      }
      else if (status === SERVER_STATUS_CODES.BAD_REQUEST) setRequestError("Please check your mobile number and try again.");
      else setRequestError("We couldn't send your verification code. Please try again.");
    } finally {
      requesting.current = false;
    }
  }

  async function confirmDeviceSwitch() {
    if (!switchPhone || requesting.current) return;
    requesting.current = true;
    setSwitchError("");
    try {
      const result = await deviceSwitch.mutateAsync(switchPhone.phone);
      setJourney({ ...switchPhone, flow: "login", resendAt: result.resendAt, onboardingVerified: false, switchSession: true });
      setSwitchPhone(null);
      router.push(EXPO_ROUTES.OTP);
    } catch (failure) {
      const code = authErrorCode(failure);
      const status = isAxiosError(failure) ? failure.response?.status : undefined;
      if (status === SERVER_STATUS_CODES.TOO_MANY_REQUESTS || code === SERVER_ERROR_CODES.OTP_RATE_LIMITED) {
        const retryAfter = authRetryAfterSeconds(failure);
        setRetryAt(Date.now() + retryAfter * ONE_SECOND_MS);
        setRetrySeconds(Math.ceil(retryAfter));
        setSwitchPhone(null);
      } else {
        setSwitchError("We couldn't continue on this device. Please try again.");
      }
    } finally {
      requesting.current = false;
    }
  }

  return (
    <AuthLayout
      showTagline
      scrollToEndOnKeyboard
      footer={
        <>
          <RideTypesStrip className="justify-center" />
          <BrandSignature compact className="mt-2 mb-2" />
        </>
      }
    >
      <DeviceSwitchPrompt visible={!!switchPhone} pending={deviceSwitch.isPending} error={switchError} onCancel={() => setSwitchPhone(null)} onConfirm={() => void confirmDeviceSwitch()} />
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
              message={`You may be outside ${countryName}. ${APP.name} currently operates in ${countryName}, so please use a mobile number from ${countryName}.`}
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
                // No auto focus, as we do not want the user to feel overwhelmed by arriving at the first login screen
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
          {error ? <Notice variant="error" message={error} /> : null}
          {/* requestError(API error) and retrySeconds are mutually exclusive */}
          {requestError ? <Notice variant="error" message={requestError} /> : null}
          {retrySeconds > 0 ? <Notice variant="warn" message="Too many code requests. Please wait before trying again." /> : null}
          {/* Country unavailability notice */}
          {!countryAvailable && (
            <View className="gap-2">
              <Notice message="We couldn't get things ready for sign-in. Please try again." />
              <Pressable accessibilityRole="button" accessibilityState={{ disabled: serverGeographyFetching }} disabled={serverGeographyFetching} onPress={() => { void retryServerGeography(); }} className="min-h-11 self-start justify-center">
                <Text className="text-sm font-semibold text-primary">{serverGeographyFetching ? "Checking…" : "Try again"}</Text>
              </Pressable>
            </View>
          )}
        </View>

        <View className="mt-8 gap-5">
          <Button label={retrySeconds > 0 ? `Try again in ${formatCountdown(retrySeconds)}` : "Continue"} loading={otpRequest.isPending} disabled={!countryAvailable || retrySeconds > 0} onPress={() => void next()} secondary={retrySeconds > 0} />
          <LegalAgreementStatement />
        </View>
      </View>
    </AuthLayout>
  );
}

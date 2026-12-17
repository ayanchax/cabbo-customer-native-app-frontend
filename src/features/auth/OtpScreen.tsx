import { Button, Heading, Notice, Text, TextInput } from "@/components";
import { TextInputRef } from "@/components/Typography";
import { useShakeTextInput } from "@/hooks";
import { AuthLayout } from "@/layouts";
import { authErrorCode, authRetryAfterSeconds } from "@/services/api/auth";
import colors from "@/theme/colors";
import { formatCountdown } from "@/utils/common";
import { EXPO_ROUTES } from "@/utils/constants";
import { ONE_SECOND_MS } from "@/utils/dateTimeConstants";
import { SERVER_ERROR_CODES, SERVER_STATUS_CODES } from "@/utils/serverConstants";
import { isAxiosError } from "axios";
import { Redirect, router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Keyboard, Pressable, View } from "react-native";
import Animated from "react-native-reanimated";
import { useAuth, useResendOtp, useSessionQuery, useVerifyOtp } from "./hooks";

const OTP_LENGTH = 6;



export function OtpScreen() {
  const { journey, setJourney, setPhoneDraft } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [resendError, setResendError] = useState("");
  const [cooldownReason, setCooldownReason] = useState<"rate" | "tooSoon" | null>(null);
  const [remainingMs, setRemainingMs] = useState(() => Math.max(0, (journey?.resendAt ?? 0) - Date.now()));
  const seconds = Math.ceil(remainingMs / ONE_SECOND_MS);
  const [verifiedLogin, setVerifiedLogin] = useState(false);
  const codeInputRef = useRef<TextInputRef>(null);
  const [focused, setFocused] = useState(false);
  const { shake, shakeStyle } = useShakeTextInput();



  const busy = useRef(false);
  const verify = useVerifyOtp();
  const resend = useResendOtp();
  const session = useSessionQuery({ enabled: false });

  useEffect(() => {

    const update = () => setRemainingMs(Math.max(0, (journey?.resendAt ?? 0) - Date.now()));
    update();
    const timer = setInterval(update, ONE_SECOND_MS);
    return () => clearInterval(timer);
  }, [journey?.resendAt]);

  if (!journey) return <Redirect href={EXPO_ROUTES.LOGIN} />;

  const back = () => {
    setPhoneDraft(journey.displayPhone);
    setJourney(null);
    router.replace(EXPO_ROUTES.LOGIN);
  };

  async function confirmSession() {
    setError("");
    try {
      const result = await session.refetch({ throwOnError: true });
      if (!result.data) throw new Error("Session not confirmed");
      Keyboard.dismiss();
      router.replace(EXPO_ROUTES.HOME);
    } catch {
      setError("We couldn't finish signing you in. Please try again.");
    }
  }

  async function onVerify() {
     
    if (!journey || busy.current || resend.isPending) return;
    if (!verifiedLogin && code.length === 0) {
      setError("Enter the verification code.");
      shake();
      return;
    }
    if (!verifiedLogin && code.length !== OTP_LENGTH) {
      setError(`Enter the ${OTP_LENGTH}-digit verification code.`);
      shake();
      return;
    }
    busy.current = true;
    try {
      if (verifiedLogin) return await confirmSession(); // If the user has already verified the OTP, we will just check the session.
      setError("");
      try {
        await verify.mutateAsync({ phone: journey.phone, otp: code, flow: journey.flow, switchSession: journey.switchSession });
      } catch (failure) {
        const status = isAxiosError(failure)
          ? failure.response?.status
          : undefined;

        const isVerificationError =
          status === SERVER_STATUS_CODES.BAD_REQUEST ||
          status === SERVER_STATUS_CODES.UNAUTHORIZED 

        const message = isVerificationError
          ? authErrorCode(failure) === SERVER_ERROR_CODES.OTP_INVALID 
            ? "That code isn't right. Please check it and try again."
            : "We couldn't verify your code. Please check it and try again."
          : "We couldn't verify your code right now. Please try again.";

        setError(message);
        shake();
        return;

      }
      if (journey.flow === "onboarding") {
        setJourney({ ...journey, onboardingVerified: true });
        Keyboard.dismiss();
        router.replace(EXPO_ROUTES.ONBOARDING);
      } else {
        setVerifiedLogin(true);
        await confirmSession();
      }
    } finally {
      busy.current = false;
    }
  }

  async function onResend() {
    if (!journey || Date.now() < journey.resendAt || busy.current || verifiedLogin) return;
    busy.current = true;
    setError("");
    setNotice("");
    setResendError("");
    setCooldownReason(null);
    try {
      const result = await resend.mutateAsync(journey.phone);
      setJourney({ ...journey, resendAt: result.resendAt });
      setCode("");
      setNotice("A new code is on its way. Please check your phone.");
    } catch (failure) {
      const errorCode = authErrorCode(failure);
      const isRateLimit = errorCode === SERVER_ERROR_CODES.OTP_RATE_LIMITED || (isAxiosError(failure) && failure.response?.status === SERVER_STATUS_CODES.TOO_MANY_REQUESTS);
      if (isRateLimit || errorCode === SERVER_ERROR_CODES.OTP_RESEND_TOO_SOON) {
        const retryAfter = authRetryAfterSeconds(failure);
        const resendAt = Date.now() + retryAfter * ONE_SECOND_MS; //ms
        setRemainingMs(retryAfter * ONE_SECOND_MS);
        setJourney({ ...journey, resendAt });
        setCooldownReason(isRateLimit ? "rate" : "tooSoon");
      } else {
        setResendError("We couldn't resend the code. Please try again.");
      }
    } finally {
      busy.current = false;
    }
  }

  return (
    <AuthLayout
      back={back}
      footer={
        <Button
          label={
            verify.isPending
              ? "Verifying..."
              : session.isFetching
                ? "Signing you in..."
                : journey.onboardingVerified || journey.flow === "onboarding"
                  ? "Verify & continue"
                  : "Verify & continue"
          }
          onPress={() => void onVerify()}
          loading={verify.isPending || session.isFetching}
          disabled={resend.isPending || (!verifiedLogin && code.length < OTP_LENGTH)}
        />
      }
      scrollToEndOnKeyboard
    >
      <Heading
        title="Verify your number."
        description={
          <>
            {`Enter the code sent to ${journey.phoneCode} ••••••${journey.displayPhone.slice(-4)}. `}
            <Text accessibilityRole="link" accessibilityLabel="Change phone number" onPress={back} className="text-sm font-semibold text-primary">
              Change
            </Text>
          </>
        }
      />
      <View className="gap-3">
        <Text disabled={verifiedLogin} className="text-sm font-medium text-secondary disabled:text-slate-400" onPress={() => codeInputRef.current?.focus()}>Verification code</Text>

        <Animated.View style={shakeStyle}>
          <View className={`min-h-16 flex-row items-center rounded-2xl border bg-slate-50 px-4 ${error ? "border-red-500" : focused ? "border-primary" : "border-slate-200"}`}>
            <TextInput
              ref={codeInputRef}
              accessibilityLabel={`${OTP_LENGTH}-digit verification code`}
              value={code}
              autoFocus
              onChangeText={(value) => { setCode(value.replace(/\D/g, "").slice(0, OTP_LENGTH)); setError(""); }}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              keyboardType="number-pad"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              maxLength={OTP_LENGTH}
              placeholder="000000"
              placeholderTextColor={colors.ui.subtle}
              selectionColor={colors.primary.DEFAULT}
              onSubmitEditing={() => void onVerify()}
              editable={!verifiedLogin && !verify.isPending && !session.isFetching}
              underlineColorAndroid="transparent"
              className="min-h-20 min-w-0 flex-1 py-5 text-center text-3xl font-mono tracking-[12px] text-secondary"
            />
          </View>
        </Animated.View>

        {/* Validation and API error */}
        {error ? <Notice variant="error" message={error} /> : null}
        {/* Notice - non erroneous messages */}
        {notice && seconds > 0 ? <Notice autoDismiss variant="success" message={notice} onDismiss={() => setNotice("")} /> : null}
      </View>
      {!verifiedLogin && <View className="mt-6 gap-3">
        <View className="flex-row flex-wrap items-center gap-x-2">
          <Text className="text-sm text-slate-600">Didn&apos;t get a code?</Text>
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: seconds > 0 || resend.isPending || verify.isPending || session.isFetching }} disabled={seconds > 0 || resend.isPending || verify.isPending || session.isFetching} onPress={() => void onResend()} className="min-h-12 justify-center">
            <Text className={`text-sm font-semibold ${seconds > 0 ? "text-slate-500" : "text-primary"}`}>{resend.isPending ? "Sending…" : seconds > 0 ? `Resend in ${formatCountdown(seconds)}` : "Resend code"}</Text>
          </Pressable>
        </View>
        {/* Cooldown notice and resend error are mutually exclusive */}
        {cooldownReason && seconds > 0 ? <Notice variant="warn" message={cooldownReason === "rate" ? "You've requested too many codes. You can try again when the timer ends." : "Please wait a moment before requesting another code."} /> : null}
        {resendError ? <Notice variant="error" message={resendError} /> : null}
      </View>}
    </AuthLayout>
  );
}

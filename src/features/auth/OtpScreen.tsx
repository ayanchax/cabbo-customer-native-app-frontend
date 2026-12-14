import { Button, Heading, Notice, Text, TextInput } from "@/components";
import { TextInputRef } from "@/components/Typography";
import { AuthShell } from "@/features/auth/components";
import { useShakeTextInput } from "@/hooks";
import { authErrorCode, AuthFlow, checkSession, resendOtp, verifyOtp } from "@/services/api/auth";
import colors from "@/theme/colors";
import { formatCountdown } from "@/utils/common";
import { SERVER_ERROR_CODES, SERVER_STATUS_CODES } from "@/utils/serverConstants";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Redirect, router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Keyboard, Pressable, View } from "react-native";
import Animated from "react-native-reanimated";
import { useAuth } from "./hooks";

const OTP_LENGTH = 6;



export function OtpScreen() {
  const { journey, setJourney } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [verifiedLogin, setVerifiedLogin] = useState(false);
  const codeInputRef = useRef<TextInputRef>(null);
  const [focused, setFocused] = useState(false);
  const { shake, shakeStyle } = useShakeTextInput();



  const busy = useRef(false);
  const verify = useMutation({ mutationFn: ({ phone, otp, flow }: { phone: string; otp: string; flow: AuthFlow }) => verifyOtp(phone, otp, flow) });
  const resend = useMutation({ mutationFn: resendOtp });
  const session = useMutation({ mutationFn: checkSession });

  useEffect(() => {

    const update = () => setSeconds(Math.max(0, Math.ceil(((journey?.resendAt ?? 0) - Date.now()) / 1000)));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [journey?.resendAt]);





  if (!journey) return <Redirect href="/(auth)/login" />;

  const back = () => {
    setJourney(null);
    router.replace("/(auth)/login");
  };

  async function confirmSession() {
    setError("");
    try {
      if (!await session.mutateAsync()) throw new Error("Session not confirmed"); // caught below at catch to handle the error.
      Keyboard.dismiss();
      router.replace("/(auth)/complete");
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
        await verify.mutateAsync({ phone: journey.phone, otp: code, flow: journey.flow });
      } catch (failure) {
        const status = isAxiosError(failure)
          ? failure.response?.status
          : undefined;

        const isVerificationError =
          status === SERVER_STATUS_CODES.BAD_REQUEST ||
          status === SERVER_STATUS_CODES.UNAUTHORIZED;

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
        router.replace("/(auth)/onboarding");
      } else {
        setVerifiedLogin(true);
        await confirmSession();
      }
    } finally {
      busy.current = false;
    }
  }

  async function onResend() {
    if (!journey || seconds > 0 || busy.current || verifiedLogin) return;
    busy.current = true;
    setError("");
    setNotice("");
    try {
      const result = await resend.mutateAsync(journey.phone);
      setJourney({ ...journey, resendAt: result.resendAt });
      setCode("");
      setNotice("A new code is on its way. Please check your phone.");
    } catch {
      setError("We couldn't resend the code. Please try again.");
    } finally {
      busy.current = false;
    }
  }

  return (
    <AuthShell back={back} footer={<Button label={verifiedLogin ? "Try again" : "Verify & continue"} onPress={() => void onVerify()} loading={verify.isPending || session.isPending} disabled={resend.isPending} />} scrollToEndOnKeyboard>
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
              accessibilityLabel="6-digit verification code"
              value={code}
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
              editable={!verifiedLogin && !verify.isPending && !session.isPending}
              underlineColorAndroid="transparent"
              className="min-h-20 min-w-0 flex-1 py-5 text-center text-3xl font-mono tracking-[12px] text-secondary"
            />
          </View>
        </Animated.View>

        {/* Validation error */}
        {error ? <Notice variant="error" message={error} /> : null}
        {/* Notice - non erroneous messages */}
        {notice && seconds > 0 ? <Notice autoDismiss variant="success" message={notice} onDismiss={() => setNotice("")} /> : null}
      </View>
      {!verifiedLogin && <View className="mt-6 flex-row flex-wrap items-center gap-x-2">
        <Text className="text-sm text-slate-600">Didn&apos;t get a code?</Text>
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: seconds > 0 || resend.isPending || verify.isPending || session.isPending }} disabled={seconds > 0 || resend.isPending || verify.isPending || session.isPending} onPress={() => void onResend()} className="min-h-12 justify-center">
          <Text className={`text-sm font-semibold ${seconds > 0 ? "text-slate-500" : "text-primary"}`}>{resend.isPending ? "Sending…" : seconds > 0 ? `Resend in ${formatCountdown(seconds)}` : "Resend code"}</Text>
        </Pressable>
      </View>}
    </AuthShell>
  );
}

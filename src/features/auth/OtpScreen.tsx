import { Button, Heading, Notice, Text, TextInput } from "@/components";
import { AuthShell } from "@/features/auth/components";
import { AuthFlow, checkSession, resendOtp, verifyOtp } from "@/services/api/auth";
import colors from "@/theme/colors";
import { SERVER_STATUS_CODES } from "@/utils/serverConstants";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Redirect, router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Keyboard, Pressable, View } from "react-native";
import { useAuth } from "./hooks";

const OTP_LENGTH = 6;

export function OtpScreen() {
  const { journey, setJourney } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [verifiedLogin, setVerifiedLogin] = useState(false);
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
      if (!await session.mutateAsync()) throw new Error("Session not confirmed");
      Keyboard.dismiss();
      router.replace("/(auth)/complete");
    } catch {
      setError("We couldn't confirm your session. Please try again.");
    }
  }

  async function onVerify() {
    if (!journey || busy.current || resend.isPending) return;
    if (!verifiedLogin && code.length !== OTP_LENGTH) {
      setError(`Enter the ${OTP_LENGTH}-digit verification code.`);
      return;
    }
    busy.current = true;
    try {
      if (verifiedLogin) return await confirmSession();
      setError("");
      try {
        await verify.mutateAsync({ phone: journey.phone, otp: code, flow: journey.flow });
      } catch (failure) {
        const status = isAxiosError(failure) ? failure.response?.status : undefined;
        setError(status === SERVER_STATUS_CODES.BAD_REQUEST || status === SERVER_STATUS_CODES.UNAUTHORIZED ? "We couldn't verify the code. Check it and try again." : "We couldn't reach the server to verify your code. Please try again.");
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
      setNotice("A new verification code has been requested.");
    } catch {
      setError("We couldn't resend the code. Please try again.");
    } finally {
      busy.current = false;
    }
  }

  return (
    <AuthShell back={back} footer={<Button label={verifiedLogin ? "Check session" : "Verify & continue"} onPress={() => void onVerify()} loading={verify.isPending || session.isPending} disabled={resend.isPending} />}>
      <Heading eyebrow="ONE QUICK CHECK" title="Verify your number." description={`Enter the code for ${journey.phoneCode} ••••••${journey.displayPhone.slice(-4)}.`} />
      <Pressable accessibilityRole="button" onPress={back} className="-mt-5 mb-8 min-h-11 justify-center self-start">
        <Text className="text-sm font-semibold text-primary">Change number</Text>
      </Pressable>
      <View className="gap-3">
        <Text className="text-sm font-medium text-secondary">Verification code</Text>
        <TextInput accessibilityLabel="6-digit verification code" value={code} onChangeText={(value) => { setCode(value.replace(/\D/g, "").slice(0, OTP_LENGTH)); setError(""); }} keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={OTP_LENGTH} placeholder="000000" placeholderTextColor={colors.ui.subtle} selectionColor={colors.primary.DEFAULT} onSubmitEditing={() => void onVerify()} editable={!verifiedLogin && !verify.isPending && !session.isPending} className={`min-h-20 rounded-2xl border bg-slate-50 px-4 py-5 text-center text-3xl font-mono tracking-[12px] text-secondary ${error ? "border-red-500" : "border-slate-200"}`} />
        {/* Validation error */}
        {error ? <Notice error message={error} /> : null}
        {/* Notice - non erroneous messages */}
        {notice ? <Text accessibilityLiveRegion="polite" className="text-sm text-slate-600">{notice}</Text> : null}
      </View>
      {!verifiedLogin && <View className="mt-6 flex-row flex-wrap items-center gap-x-2">
        <Text className="text-sm text-slate-600">Didn&apos;t get a code?</Text>
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: seconds > 0 || resend.isPending || verify.isPending || session.isPending }} disabled={seconds > 0 || resend.isPending || verify.isPending || session.isPending} onPress={() => void onResend()} className="min-h-12 justify-center">
          <Text className={`text-sm font-semibold ${seconds > 0 ? "text-slate-500" : "text-primary"}`}>{resend.isPending ? "Sending…" : seconds > 0 ? `Resend in ${seconds}s` : "Resend code"}</Text>
        </Pressable>
      </View>}
    </AuthShell>
  );
}

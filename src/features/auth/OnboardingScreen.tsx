import { Button, Heading, Notice, Text, TextField, TextInput } from "@/components";
import { AuthShell } from "@/features/auth/components";
import { checkSession, completeOnboarding } from "@/services/api/auth";
import { APP } from "@/utils/constants";
import { useMutation } from "@tanstack/react-query";
import { Redirect, router } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import { Keyboard, View } from "react-native";
import { useAuth } from "./hooks";

export function OnboardingScreen() {
  const { journey } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const onboarding = useMutation({ mutationFn: ({ phone, name, email }: { phone: string; name: string; email: string }) => completeOnboarding(phone, name, email) });
  const session = useMutation({ mutationFn: checkSession });
  const invalidEmail = email.trim() !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  if (!journey || journey.flow !== "onboarding" || !journey.onboardingVerified) return <Redirect href="/(auth)/login" />;

  async function complete() {
    if (!journey || busy.current) return;
    setSubmitted(true);
    if (!completed && (!name.trim() || invalidEmail)) return;
    busy.current = true;
    setError("");
    try {
      if (!completed) {
        try {
          await onboarding.mutateAsync({ phone: journey.phone, name: name.trim(), email: email.trim() });
          setCompleted(true);
        } catch {
          setError("We couldn't complete your profile. Please try again.");
          return;
        }
      }
      if (!await session.mutateAsync()) throw new Error("Session not confirmed");
      Keyboard.dismiss();
      router.replace("/(auth)/complete");
    } catch {
      setError("We couldn't confirm your session. Please try again.");
    } finally {
      busy.current = false;
    }
  }

  return (
    <AuthShell footer={<><Button label={completed ? "Check session" : "Let's go"} loading={onboarding.isPending || session.isPending} onPress={() => void complete()} /><Text className="text-center text-xs leading-5 text-slate-500">{APP.copy.onboardingFooter}</Text></>}>
      <View className="mb-8 mt-4 h-16 w-16 items-center justify-center rounded-2xl bg-blue-50"><Text accessible={false} className="text-3xl text-primary">✦</Text></View>
      <Heading eyebrow="NICE TO MEET YOU" title={"What should we\ncall you?"} description={APP.copy.onboardingDescription} />
      <View className="gap-6">
        <TextField label="Your name" placeholder="Full name" value={name} onChangeText={setName} error={submitted && !name.trim() ? "Please enter your name." : undefined} autoComplete="name" textContentType="name" autoCapitalize="words" maxLength={100} returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => emailRef.current?.focus()} editable={!completed} />
        <TextField inputRef={emailRef} label="Email address" optional placeholder="you@example.com" value={email} onChangeText={setEmail} error={submitted && invalidEmail ? "Enter a valid email, or leave this blank." : undefined} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" autoCapitalize="none" autoCorrect={false} returnKeyType="done" onSubmitEditing={() => void complete()} editable={!completed} />
        {error ? <Notice variant="error" message={error} /> : null}
      </View>
    </AuthShell>
  );
}

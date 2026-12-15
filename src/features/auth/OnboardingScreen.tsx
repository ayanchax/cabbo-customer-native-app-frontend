import { Button, Heading, Hint, Notice, Text, TextField, TextInput } from "@/components";
import { useShakeTextInput } from "@/hooks";
import { AuthLayout } from "@/layouts";
import colors from "@/theme/colors";
import { APP, EXPO_ROUTES, MAXLENGTH } from "@/utils/constants";
import { Redirect, router } from "expo-router";
import { UserRound } from "lucide-react-native";
import { useRef, useState, type ComponentRef } from "react";
import { Keyboard, View } from "react-native";
import Animated from "react-native-reanimated";
import { useAuth, useCompleteOnboarding, useSessionQuery } from "./hooks";


export function OnboardingScreen() {
  const { journey } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [completed, setCompleted] = useState(false);
  const [submitted, setSubmitted]= useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const nameRef = useRef<ComponentRef<typeof TextInput>>(null);
  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const onboarding = useCompleteOnboarding();
  const session = useSessionQuery({ enabled: false });
  const { shake: shakeName, shakeStyle: nameShakeStyle } = useShakeTextInput();
  const { shake: shakeEmail, shakeStyle: emailShakeStyle } = useShakeTextInput();
  
  const invalidEmail = email.trim() !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  if (!journey || journey.flow !== "onboarding" || !journey.onboardingVerified) return <Redirect href={EXPO_ROUTES.LOGIN} />;

  async function complete() {
    if (!journey || busy.current) return;
    setSubmitted(true);
    if (!completed && (!name.trim() || invalidEmail)) {
      if (!name.trim()) shakeName();
      if (invalidEmail) shakeEmail();
      if (!name.trim()) nameRef.current?.focus();
      else emailRef.current?.focus();
      return;
    }
    busy.current = true;
    setError("");
    try {
      if (!completed) {
        try {
          await onboarding.mutateAsync({ phone: journey.phone, name: name.trim(), email: email.trim() });
          setCompleted(true);
        } catch {
          setError("We couldn't save your details. Please try again.");
          return;
        }
      }
      const result = await session.refetch({ throwOnError: true });
      if (!result.data) throw new Error("Session not confirmed");
      Keyboard.dismiss();
      router.replace(EXPO_ROUTES.HOME); // At this point, the user has completed onboarding and has a valid session, so we can redirect them to the home screen.
    } catch {
      setError("Your details are saved, but we couldn't finish signing you in. Please try again.");
    } finally {
      busy.current = false;
      setSubmitted(false)
    }
  }

  

  return (
    <AuthLayout footer={<><Button label={onboarding.isPending ? "Taking you in..." : session.isFetching ? "Almost there!" : "Let's go"}
      disabled={onboarding.isPending || session.isFetching}
      loading={onboarding.isPending || session.isFetching}
      onPress={() => void complete()} />
      <Text className="text-center text-[12px] leading-5 text-slate-500">
        {APP.copy.onboardingFooter}</Text></>}>
      <View className="mb-8 mt-4 h-16 w-16 items-center justify-center rounded-2xl bg-blue-50">
        <UserRound accessible={false} size={30} color={colors.primary.DEFAULT} strokeWidth={1.8} /></View>
      <Heading title={"What should we\ncall you?"} description={APP.copy.onboardingDescription} />
      
      <View className="gap-6">
        <Animated.View style={nameShakeStyle}>
          <View className="">
        <TextField inputRef={nameRef} label="Name" placeholder="Full name"
          autoFocus
          value={name} onChangeText={setName}
          error={ submitted && !name.trim() ? "Please enter your name." : undefined} // We want to show error on required field, once it is submitted, otherwise it shows on mount.
          autoComplete="name" // We want to enable the browser's autocomplete feature for names, which can help users fill out forms faster and more accurately.
          textContentType="name"
          accessibilityLabel="Full name" // We want to provide an accessibility label for the name input field, so that screen readers can announce it properly.
          autoCapitalize="words" // We want to auto-capitalize the first letter of each word in the name, as this is standard for names.
          maxLength={MAXLENGTH.NAME}
          underlineColorAndroid="transparent"
          returnKeyType="next" // When the user presses "next" on the keyboard, we want to move focus to the email input field.
          submitBehavior="submit" // We want to submit the form when the user presses "next" on the keyboard, as this is a common behavior for forms.
          onSubmitEditing={() => emailRef.current?.focus()} // focus the email input when the user presses "next" on the keyboard
          editable={!completed && !onboarding.isPending} />
          </View>

          </Animated.View>
        <Animated.View style={emailShakeStyle}>
        <View className="gap-2">
        <TextField inputRef={emailRef}
          label="Email"
          optional
          underlineColorAndroid="transparent"
          placeholder="you@example.com"
          accessibilityLabel="Optional email"
          value={email}
          onChangeText={setEmail}
          error={invalidEmail ? "Enter a valid email, or leave this blank." : undefined} // show error instantly.
          keyboardType="email-address" // We want to use the email keyboard layout for the email input field.
          autoComplete="email"
          textContentType="emailAddress"
          maxLength={MAXLENGTH.EMAIL}
          autoCapitalize="none" // We don't want to auto-capitalize email addresses, as they are case-insensitive and can lead to incorrect input.
          autoCorrect={false} // We don't want autocorrect for email addresses, as it can lead to incorrect input.
          returnKeyType="done" // On press done - we submit the form to complete onboarding
          onSubmitEditing={() => void complete()} 
          editable={!completed && !onboarding.isPending} // We want to disable the email input field while the onboarding process is pending, to prevent the user from changing their email address while we are processing their request.
          />
         <Hint message="Get trip updates and receipts by email." />
        </View>
        </Animated.View>
        {error ? <Notice variant="error" message={error} /> : null}
      </View>
    </AuthLayout>
  );
}

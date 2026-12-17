import { AuthFlow as AuthFlowType } from "@/services/api/auth";
import { createContext, useState, type PropsWithChildren } from "react";

type Journey = {
  phone: string;
  displayPhone: string;
  phoneCode: string;
  flow: AuthFlowType;
  resendAt: number;
  onboardingVerified: boolean;
  switchSession?: boolean;
};

type AuthFlow = {
  journey: Journey | null;
  setJourney: (journey: Journey | null) => void;
  phoneDraft: string;
  setPhoneDraft: (phone: string) => void; // Used for remembering the phone number when user navigates back from otp screen via back arrow or change number function.
};

export const AuthFlowContext = createContext<AuthFlow | null>(null);

export function AuthFlowProvider({ children }: PropsWithChildren) {
  const [journey, setJourney] = useState<Journey | null>(null);
  const [phoneDraft, setPhoneDraft] = useState("");
  return <AuthFlowContext.Provider value={{ journey, setJourney, phoneDraft, setPhoneDraft }}>{children}</AuthFlowContext.Provider>;
}

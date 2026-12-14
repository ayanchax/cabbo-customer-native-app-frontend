import { AuthFlow as AuthFlowType } from "@/services/api/auth";
import { createContext, useState, type PropsWithChildren } from "react";

type Journey = {
  phone: string;
  displayPhone: string;
  phoneCode: string;
  flow: AuthFlowType;
  resendAt: number;
  onboardingVerified: boolean;
};

type AuthFlow = {
  journey: Journey | null;
  setJourney: (journey: Journey | null) => void;
};

export const AuthFlowContext = createContext<AuthFlow | null>(null);

export function AuthFlowProvider({ children }: PropsWithChildren) {
  const [journey, setJourney] = useState<Journey | null>(null);
  return <AuthFlowContext.Provider value={{ journey, setJourney }}>{children}</AuthFlowContext.Provider>;
}

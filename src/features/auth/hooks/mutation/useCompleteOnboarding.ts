import { completeOnboarding } from "@/services/api/auth";
import { useMutation } from "@tanstack/react-query";

type OnboardingInput = { phone: string; name: string; email: string };

export function useCompleteOnboarding() {
  return useMutation({ mutationFn: ({ phone, name, email }: OnboardingInput) => completeOnboarding(phone, name, email) });
}

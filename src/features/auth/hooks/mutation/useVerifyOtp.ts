import { verifyOtp, type AuthFlow } from "@/services/api/auth";
import { useMutation } from "@tanstack/react-query";

type VerifyOtpInput = { phone: string; otp: string; flow: AuthFlow; switchSession?: boolean };

export function useVerifyOtp() {
  return useMutation({ mutationFn: ({ phone, otp, flow, switchSession }: VerifyOtpInput) => verifyOtp(phone, otp, flow, switchSession) });
}

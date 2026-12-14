import { verifyOtp, type AuthFlow } from "@/services/api/auth";
import { useMutation } from "@tanstack/react-query";

type VerifyOtpInput = { phone: string; otp: string; flow: AuthFlow };

export function useVerifyOtp() {
  return useMutation({ mutationFn: ({ phone, otp, flow }: VerifyOtpInput) => verifyOtp(phone, otp, flow) });
}

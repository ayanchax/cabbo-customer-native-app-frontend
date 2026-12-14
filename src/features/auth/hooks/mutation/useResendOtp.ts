import { resendOtp } from "@/services/api/auth";
import { useMutation } from "@tanstack/react-query";

export function useResendOtp() {
  return useMutation({ mutationFn: resendOtp });
}

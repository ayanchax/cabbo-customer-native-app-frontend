import { requestOtp } from "@/services/api/auth";
import { useMutation } from "@tanstack/react-query";

export function useRequestOtp() {
  return useMutation({ mutationFn: requestOtp });
}

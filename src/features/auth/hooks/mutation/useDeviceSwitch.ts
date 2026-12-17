import { requestDeviceSwitch } from "@/services/api/auth";
import { useMutation } from "@tanstack/react-query";

export function useDeviceSwitch() {
  return useMutation({ mutationFn: requestDeviceSwitch });
}

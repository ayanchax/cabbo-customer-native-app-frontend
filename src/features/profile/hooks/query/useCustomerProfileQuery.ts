import { fetchCustomerProfile } from "@/services/api";
import { customerQueryKeys } from "@/features/profile/queryKeys";
import { useQuery } from "@tanstack/react-query";

export function useCustomerProfileQuery() {
  return useQuery({
    queryKey: customerQueryKeys.profile,
    queryFn: ({ signal }) => fetchCustomerProfile(signal),
    staleTime: 10 * 60 * 1000,
    gcTime: 0,
    refetchOnMount: "always",
    retry: false,
  });
}

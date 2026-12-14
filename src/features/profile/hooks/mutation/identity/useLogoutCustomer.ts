import { authQueryKeys } from "@/features/auth/queryKeys";
import { customerQueryKeys } from "@/features/profile/queryKeys";
import { logoutCustomer } from "@/services/api/";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useLogoutCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logoutCustomer,
    onSuccess: async () => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: authQueryKeys.all }),
        queryClient.cancelQueries({ queryKey: customerQueryKeys.all }),
      ]);
      queryClient.setQueryData(authQueryKeys.session, false);
      queryClient.removeQueries({ queryKey: customerQueryKeys.all });
    },
  });
}

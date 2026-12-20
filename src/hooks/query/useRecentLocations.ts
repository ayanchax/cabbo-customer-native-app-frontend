import { getRecentLocations, saveRecentLocation } from "@/services/recentLocations";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useRecentLocations(account: string) {
  const queryClient = useQueryClient();
  const queryKey = ["customer", "recentLocations", account] as const;
  const query = useQuery({
    queryKey,
    queryFn: () => getRecentLocations(account),
    enabled: !!account.trim(),
    staleTime: Infinity,
    retry: false,
  });
  const save = useMutation({
    mutationFn: (item: Parameters<typeof saveRecentLocation>[1]) => {
      if (!account.trim()) throw new Error("A customer account is required for recent locations");
      return saveRecentLocation(account, item);
    },
    onSuccess: async (locations) => {
      if (queryClient.getQueryState(queryKey)) {
        await queryClient.cancelQueries({ queryKey, exact: true });
        if (queryClient.getQueryState(queryKey)) queryClient.setQueryData(queryKey, locations);
      }
    },
  });
  return { recentLocations: query.data ?? [], saveRecentLocation: save.mutate };
}

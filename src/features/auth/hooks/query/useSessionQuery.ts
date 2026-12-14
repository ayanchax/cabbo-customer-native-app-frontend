import { checkSession } from "@/services/api/auth";
import { useQuery } from "@tanstack/react-query";
import { authQueryKeys } from "../../queryKeys";

export function useSessionQuery({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({ queryKey: authQueryKeys.session, queryFn: checkSession, retry: false, staleTime: 0, enabled });
}
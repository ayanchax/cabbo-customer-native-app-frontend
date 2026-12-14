import { checkSession } from "@/services/api/auth";
import { useQuery } from "@tanstack/react-query";

export function useSessionQuery({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({ queryKey: ["auth", "session"], queryFn: checkSession, retry: false, staleTime: 0, enabled });
}

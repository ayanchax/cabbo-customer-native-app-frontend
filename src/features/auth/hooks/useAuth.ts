import { AuthFlowContext } from "@/providers";
import { useContext } from "react";


export function useAuth() {
  const context = useContext(AuthFlowContext);
  if (!context) throw new Error("Auth screens require AuthFlowProvider");
  return context;
}

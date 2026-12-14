import { CustomerContext } from "@/providers/CustomerProvider";
import { useContext } from "react";

export function useCustomer() {
  const context = useContext(CustomerContext);
  if (!context) throw new Error("useCustomer must be used within CustomerProvider");
  return context;
}

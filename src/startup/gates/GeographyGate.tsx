import { useGeographyQuery } from "@/hooks";
import type { PropsWithChildren } from "react";

export function GeographyGate({ children }: PropsWithChildren) {
  const { initialGeographySettled } = useGeographyQuery();
  return initialGeographySettled ? children : null;
}


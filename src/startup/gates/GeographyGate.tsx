import { useGeographyQuery } from "@/hooks";
import type { PropsWithChildren } from "react";

export function GeographyGate({ children }: PropsWithChildren) {
  const { clientGeographyLoading, serverGeographyLoading } = useGeographyQuery();
  const ready = !clientGeographyLoading && !serverGeographyLoading;

  return ready ? children : null;
}


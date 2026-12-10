import { Gatekeeper } from "@/startup";
import type { PropsWithChildren } from "react";
import { QueryProvider } from "./QueryProvider";

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <QueryProvider>
      <Gatekeeper>{children}</Gatekeeper>
    </QueryProvider>
  );
}

import { createContext, useContext, type ReactNode } from "react";

export type Look = "plain" | "fancy";

const LookContext = createContext<Look>("plain");

export function LookProvider({ look, children }: { look: Look; children: ReactNode }) {
  return <LookContext.Provider value={look}>{children}</LookContext.Provider>;
}

export function useLook() {
  return useContext(LookContext);
}

export function usePrefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

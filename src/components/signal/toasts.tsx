"use client";

import { ToastList, ToastProvider, useToastManager } from "@/components/wensity/toast";
import { useCallback, type ReactNode } from "react";

/** Wensity toasts for the whole page. */
export function Toasts({ children }: { children: ReactNode }) {
  return (
    <ToastProvider timeout={2800} limit={2}>
      {children}
      <ToastList placement="bottom-center" />
    </ToastProvider>
  );
}

/** Shows a short success toast. */
export function useNotify() {
  const manager = useToastManager();
  return useCallback(
    (title: string, description?: string) => manager.add({ title, description, data: { variant: "success" } }),
    [manager]
  );
}

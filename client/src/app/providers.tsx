import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useEffect, useState } from "react";
import { TooltipProvider } from "../components/ui/tooltip";
import { ToastViewport } from "../components/ui/toast";
import { AuthProvider } from "../features/auth/auth-context";
import { useThemeStore } from "../store/theme-store";

function ThemeEffect() {
  const theme = useThemeStore((state) => state.theme);

  useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.classList.toggle("dark", theme === "dark" || (theme === "system" && prefersDark));
  }, [theme]);

  return null;
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1,
            staleTime: 60_000,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={250}>
        <AuthProvider>
          <ThemeEffect />
          {children}
          <ToastViewport />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

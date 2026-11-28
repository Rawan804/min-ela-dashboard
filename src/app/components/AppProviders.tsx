import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DirectionProvider } from "@radix-ui/react-direction";
import { TooltipProvider } from "@/shared/components/Tooltip";
import { Toaster } from "sonner";
import { AuthProvider } from "@/features/auth";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <DirectionProvider dir="rtl">
          <TooltipProvider>
            {children}
            <Toaster dir="rtl" />
          </TooltipProvider>
        </DirectionProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
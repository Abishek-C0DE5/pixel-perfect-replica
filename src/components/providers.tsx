"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { DemoProvider } from "@/lib/dovan/store";
import { Header, Footer, MobileNav } from "@/components/dovan/shared";

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  const pathname = usePathname() ?? "/";
  const dashboard = /^\/(admin|seller|delivery)(\/|$)/.test(pathname);

  return (
    <QueryClientProvider client={queryClient}>
      <DemoProvider>
        {!dashboard && <Header />}
        {children}
        {!dashboard && (
          <>
            <Footer />
            <MobileNav />
          </>
        )}
        <Toaster richColors position="bottom-right" />
      </DemoProvider>
    </QueryClientProvider>
  );
}

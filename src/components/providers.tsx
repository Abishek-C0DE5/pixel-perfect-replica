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
  const dashboard = /^\/(admin|seller)(\/|$)/.test(pathname);
  const account = /^\/account(\/|$)/.test(pathname);

  return (
    <QueryClientProvider client={queryClient}>
      <DemoProvider>
        {dashboard ? (
          children
        ) : (
          <div className="min-h-screen w-full overflow-x-clip flex flex-col">
            <Header />
            <div className="flex-1 w-full min-w-0 pb-20 md:pb-0">{children}</div>
            {!account && <Footer />}
            <MobileNav />
          </div>
        )}
        <Toaster richColors position="bottom-right" />
      </DemoProvider>
    </QueryClientProvider>
  );
}

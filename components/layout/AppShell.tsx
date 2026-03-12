"use client";

import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";

const AUTH_ROUTES = ["/login", "/signup"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isLoading } = useAuth();
  const isAuthRoute = AUTH_ROUTES.some(
    (r) => pathname === r || pathname.startsWith(`${r}/`)
  );

  if (isAuthRoute) {
    return (
      <div className="min-h-screen">
        <main className="flex min-h-screen items-center justify-center p-4">
          {children}
        </main>
      </div>
    );
  }

  return (
    <>
      <Sidebar />
      <div className="ml-64 flex flex-col min-h-screen overflow-hidden">
        <header className="sticky top-0 z-10">
          <Navbar />
        </header>
        {isLoading ? (
          <main className="flex-1 flex items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600"></div>
          </main>
        ) : (
          <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 scrollbar-thin scrollbar-thumb-indigo-500 scrollbar-track-transparent scroll-smooth pb-24">
            {children}
          </main>
        )}
      </div>
    </>
  );
}


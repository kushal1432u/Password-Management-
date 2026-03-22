"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { PasswordGeneratorCard } from "@/components/dashboard/PasswordGeneratorCard";
import { PasswordCheckerCard } from "@/components/dashboard/PasswordCheckerCard";
import { VaultPreviewCard } from "@/components/dashboard/VaultPreviewCard";
import { SecurityDashboardCard } from "@/components/dashboard/SecurityDashboardCard";
import { SecurityFeatures } from "@/components/SecurityFeatures";

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600 mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render dashboard if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 md:text-3xl">
          Welcome back
        </h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Your digital security vault is protected.
        </p>
      </motion.div>

      <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-2">
        <PasswordGeneratorCard />
        <PasswordCheckerCard />
        <VaultPreviewCard />
        <SecurityDashboardCard />
      </div>

      <SecurityFeatures />
    </div>
  );
}

"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";

export default function LogoutPage() {
  const router = useRouter();
  const { logout } = useAuth();

  useEffect(() => {
    logout();
    router.replace("/login");
  }, [logout, router]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex min-h-[60vh] flex-col items-center justify-center text-center"
    >
      <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
        Log out
      </h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        Signing you out…
      </p>
      <a
        href="/login"
        className="mt-6 rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-primary-700"
      >
        Go to Login
      </a>
    </motion.div>
  );
}

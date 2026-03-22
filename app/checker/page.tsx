"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ShieldCheck, AlertCircle } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  checkPasswordStrength,
  estimateCrackTime,
  type StrengthLevel,
} from "@/lib/passwordUtils";

const strengthConfig: Record<
  StrengthLevel,
  { color: string; bg: string; label: string }
> = {
  weak: {
    color: "text-red-600 dark:text-red-400",
    bg: "bg-red-500",
    label: "Weak",
  },
  medium: {
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500",
    label: "Medium",
  },
  strong: {
    color: "text-green-600 dark:text-green-400",
    bg: "bg-green-500",
    label: "Strong",
  },
  "very-strong": {
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-600",
    label: "Very Strong",
  },
};

export default function CheckerPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [password, setPassword] = useState("");
  const result = checkPasswordStrength(password);
  const config = strengthConfig[result.level];

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  return (
    <div className="mx-auto max-w-xl space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">
          Password Strength Checker
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          See how strong your password is and get suggestions
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-3xl border border-slate-200/60 bg-white/80 p-8 shadow-xl dark:border-slate-700/50 dark:bg-slate-800/80 backdrop-blur-xl"
      >
        <div className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-400">
              Enter password to check
            </label>
            <input
              type="password"
              placeholder="Your password..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-200 dark:placeholder-slate-500"
            />
          </div>

          {password && (
            <>
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className={`text-sm font-semibold ${config.color}`}>
                    {config.label}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Time to crack: {estimateCrackTime(result.score)}
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.score}%` }}
                    transition={{ type: "spring", stiffness: 50, damping: 20 }}
                    className={`h-full ${config.bg} rounded-full`}
                  />
                </div>
              </div>

              {result.suggestions.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 dark:border-amber-800/50 dark:bg-amber-900/20">
                  <p className="mb-2 flex items-center gap-2 text-sm font-medium text-amber-800 dark:text-amber-200">
                    <AlertCircle className="h-4 w-4" />
                    Suggestions
                  </p>
                  <ul className="space-y-1 text-sm text-amber-700 dark:text-amber-300">
                    {result.suggestions.map((s, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="text-amber-500">•</span> {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {!password && (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-slate-200 py-12 dark:border-slate-600">
              <ShieldCheck className="h-12 w-12 text-slate-300 dark:text-slate-500" />
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Your password is never sent or stored. Check happens locally.
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

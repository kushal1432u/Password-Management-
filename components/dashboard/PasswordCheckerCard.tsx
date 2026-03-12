"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import {
  checkPasswordStrength,
  estimateCrackTime,
  type StrengthLevel,
} from "@/lib/passwordUtils";
import Link from "next/link";

const strengthColors: Record<StrengthLevel, string> = {
  weak: "bg-red-500",
  medium: "bg-amber-500",
  strong: "bg-green-500",
  "very-strong": "bg-emerald-600",
};

export function PasswordCheckerCard() {
  const [password, setPassword] = useState("");
  const result = checkPasswordStrength(password);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="glass-card overflow-hidden p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-amber-100 p-2.5 dark:bg-amber-900/50">
            <ShieldCheck className="h-6 w-6 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-100">
              Password Strength Checker
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Check how strong your password is
            </p>
          </div>
        </div>
        <Link
          href="/checker"
          className="text-sm font-medium text-primary-600 hover:underline dark:text-primary-400"
        >
          Open →
        </Link>
      </div>

      <div className="space-y-4">
        <input
          type="password"
          placeholder="Enter password to check..."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-800/50 dark:text-slate-200 dark:placeholder-slate-500"
        />

        <div>
          <div className="mb-1 flex justify-between text-xs">
            <span className="font-medium text-slate-500 dark:text-slate-400">
              Strength: {result.label}
            </span>
            <span className="text-slate-400 dark:text-slate-500">
              {password ? estimateCrackTime(result.score) : "—"} to crack
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${result.score}%` }}
              transition={{ type: "spring", stiffness: 50, damping: 20 }}
              className={`h-full ${strengthColors[result.level]} rounded-full`}
            />
          </div>
        </div>

        {result.suggestions.length > 0 && password && (
          <ul className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
            {result.suggestions.slice(0, 3).map((s, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="text-amber-500">•</span> {s}
              </li>
            ))}
          </ul>
        )}
      </div>
    </motion.div>
  );
}

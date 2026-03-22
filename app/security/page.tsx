"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Shield, Key, AlertTriangle, CheckCircle } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";

const STORAGE_KEY = "securevault_data";

type VaultItem = {
  id: string;
  websiteName: string;
  websiteUrl?: string;
  username: string;
  password: string;
  notes?: string;
};

function loadVaultData(): VaultItem[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error("Failed to load vault data:", error);
  }
  return [];
}

function isWeakPassword(password: string): boolean {
  if (!password || password.length < 8) return true;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
  return !(hasUppercase && hasLowercase && hasNumber && hasSymbol);
}

function findReusedPasswords(items: VaultItem[]): number {
  const passwordCounts: Record<string, number> = {};
  for (const item of items) {
    if (item.password && item.password !== "••••••••") {
      passwordCounts[item.password] = (passwordCounts[item.password] || 0) + 1;
    }
  }
  return Object.values(passwordCounts).filter((count) => count > 1).length;
}

function calculateSecurityScore(total: number, weak: number, reused: number): number {
  if (total === 0) return 100;
  let score = 100 - (weak * 5) - (reused * 10);
  return Math.max(0, Math.min(100, score));
}

export default function SecurityCenterPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [totalPasswords, setTotalPasswords] = useState(0);
  const [weakPasswordCount, setWeakPasswordCount] = useState(0);
  const [reusedPasswordCount, setReusedPasswordCount] = useState(0);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);
  const [securityScore, setSecurityScore] = useState(100);

  useEffect(() => {
    const updateStats = () => {
      const vaultData = loadVaultData();
      
      const total = vaultData.length;
      const weak = vaultData.filter((item) => isWeakPassword(item.password)).length;
      const reused = findReusedPasswords(vaultData);
      const score = calculateSecurityScore(total, weak, reused);

      setTotalPasswords(total);
      setWeakPasswordCount(weak);
      setReusedPasswordCount(reused);
      setSecurityScore(score);
    };

    updateStats();

    const handleStorageChange = () => updateStats();
    window.addEventListener("storage", handleStorageChange);
    
    const interval = setInterval(updateStats, 2000);
    
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const securityItems = [
    { label: "Total passwords", value: totalPasswords, icon: Key, status: "ok" },
    { label: "Weak passwords", value: weakPasswordCount, icon: AlertTriangle, status: weakPasswordCount > 0 ? "warn" : "ok" },
    { label: "Reused passwords", value: reusedPasswordCount, icon: CheckCircle, status: reusedPasswordCount > 0 ? "warn" : "ok" },
    { label: "Security score", value: `${securityScore}%`, icon: Shield, status: securityScore >= 70 ? "ok" : "warn" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          Security Center
        </h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Overview of your vault health and security.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {securityItems.map((item) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-2xl p-6"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-700/50">
                  <Icon className="h-6 w-6 text-slate-600 dark:text-slate-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                    {item.value}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {item.label}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="glass-card rounded-2xl p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-100">
          Recommendations
        </h2>
        <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
          {weakPasswordCount > 0 ? (
            <li className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Update {weakPasswordCount} weak password{weakPasswordCount > 1 ? "s" : ""} to strengthen your vault.
            </li>
          ) : (
            <li className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              All passwords meet the strength requirements.
            </li>
          )}
          {reusedPasswordCount > 0 ? (
            <li className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              {reusedPasswordCount} password{reusedPasswordCount > 1 ? "s are" : " is"} reused. Consider using unique passwords.
            </li>
          ) : (
            <li className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              No reused passwords detected.
            </li>
          )}
        </ul>
      </div>
    </motion.div>
  );
}

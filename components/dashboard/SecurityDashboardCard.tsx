"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Shield, Key, RefreshCw, AlertTriangle, CheckCircle } from "lucide-react";
import Link from "next/link";

type VaultItem = {
  id: string;
  type: string;
  title: string;
  username: string;
  password: string;
};

async function loadVaultData(): Promise<VaultItem[]> {
  try {
    const token = localStorage.getItem("securevault_token");
    if (!token) return [];

    const res = await fetch("/api/vault", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      return data.filter((item: any) => item.type === "password");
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

export function SecurityDashboardCard() {
  const [totalPasswords, setTotalPasswords] = useState(0);
  const [weakPasswords, setWeakPasswords] = useState(0);
  const [reusedPasswords, setReusedPasswords] = useState(0);
  const [securityScore, setSecurityScore] = useState(100);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const updateStats = async () => {
      const vaultData = await loadVaultData();

      const total = vaultData.length;
      const weak = vaultData.filter((item) => isWeakPassword(item.password)).length;
      const reused = findReusedPasswords(vaultData);
      const score = calculateSecurityScore(total, weak, reused);

      setTotalPasswords(total);
      setWeakPasswords(weak);
      setReusedPasswords(reused);
      setSecurityScore(score);
      setLoading(false);
    };

    updateStats();

    const interval = setInterval(updateStats, 3000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card overflow-hidden p-6"
      >
        <div className="animate-pulse">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-700"></div>
              <div>
                <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-700"></div>
                <div className="mt-1 h-3 w-40 rounded bg-slate-200 dark:bg-slate-700"></div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="h-16 rounded-xl bg-slate-200 dark:bg-slate-700"></div>
            <div className="h-16 rounded-xl bg-slate-200 dark:bg-slate-700"></div>
            <div className="h-16 rounded-xl bg-slate-200 dark:bg-slate-700"></div>
            <div className="h-16 rounded-xl bg-slate-200 dark:bg-slate-700"></div>
          </div>
        </div>
      </motion.div>
    );
  }

  const stats = [
    {
      label: "Total passwords saved",
      value: totalPasswords.toString(),
      icon: Key,
      color: "text-primary-600 dark:text-primary-400",
      bg: "bg-primary-100 dark:bg-primary-900/50",
    },
    {
      label: "Weak passwords",
      value: weakPasswords.toString(),
      icon: AlertTriangle,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-100 dark:bg-amber-900/50",
    },
    {
      label: "Reused passwords",
      value: reusedPasswords.toString(),
      icon: RefreshCw,
      color: "text-slate-600 dark:text-slate-400",
      bg: "bg-slate-100 dark:bg-slate-700/50",
    },
    {
      label: "Security score",
      value: `${securityScore}%`,
      icon: CheckCircle,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-100 dark:bg-emerald-900/50",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="glass-card overflow-hidden p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-slate-100 p-2.5 dark:bg-slate-700/50">
            <Shield className="h-6 w-6 text-slate-600 dark:text-slate-400" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-100">
              Security Dashboard
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Overview of your vault health
            </p>
          </div>
        </div>
        <Link
          href="/security"
          className="text-sm font-medium text-primary-600 hover:underline dark:text-primary-400"
        >
          Details →
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex items-center gap-3 rounded-xl border border-slate-200/60 bg-slate-50/50 p-3 dark:border-slate-600/50 dark:bg-slate-800/50"
            >
              <div className={`rounded-lg p-2 ${stat.bg}`}>
                <Icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-lg font-bold text-slate-800 dark:text-slate-100">
                  {stat.value}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {stat.label}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

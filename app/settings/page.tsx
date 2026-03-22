"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useTheme } from "@/components/ThemeProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { Moon, Sun, Lock, Eye, EyeOff } from "lucide-react";
import { useState, useEffect } from "react";

export default function SettingsPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [masterCode, setMasterCode] = useState("");
  const [confirmMasterCode, setConfirmMasterCode] = useState("");
  const [masterCodeMessage, setMasterCodeMessage] = useState("");
  const [masterCodeError, setMasterCodeError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showMasterCode, setShowMasterCode] = useState(false);
  const [isMasterCodeSet, setIsMasterCodeSet] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  const handleSetMasterCode = async () => {
    // Validation
    if (!masterCode.trim()) {
      setMasterCodeError("Master code is required");
      return;
    }

    if (!/^\d{6}$/.test(masterCode)) {
      setMasterCodeError("Master code must be exactly 6 digits");
      return;
    }

    if (masterCode !== confirmMasterCode) {
      setMasterCodeError("Master codes do not match");
      return;
    }

    setLoading(true);
    setMasterCodeError("");
    setMasterCodeMessage("");

    try {
      const token = localStorage.getItem("securevault_token");
      console.log("Setting master code:", masterCode);
      const res = await fetch("/api/user/set-master-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ masterCode }),
      });

      console.log("Set master code response:", res.status);

      if (res.ok) {
        setMasterCodeMessage("Master code set successfully!");
        setMasterCode("");
        setConfirmMasterCode("");
        setIsMasterCodeSet(true);
        setTimeout(() => setMasterCodeMessage(""), 3000);
      } else {
        const data = await res.json();
        setMasterCodeError(data.error || "Failed to set master code");
      }
    } catch (error) {
      setMasterCodeError("Failed to set master code");
      console.error("Failed to set master code:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          Settings
        </h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Manage your account and preferences.
        </p>
      </div>

      <div className="glass-card max-w-xl space-y-6 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-slate-800 dark:text-slate-100">
              Appearance
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Dark or light mode
            </p>
          </div>
          <button
            onClick={toggleTheme}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            {theme === "light" ? "Dark mode" : "Light mode"}
          </button>
        </div>
      </div>

      <div className="glass-card max-w-xl space-y-6 rounded-2xl p-6">
        <div className="flex items-start gap-3">
          <Lock className="h-5 w-5 mt-1 text-primary-600 dark:text-primary-400 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-semibold text-slate-800 dark:text-slate-100">
              Master Code for Card Access
            </h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Set a 6-digit master code to view your saved payment cards
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Master Code (6 digits)
                </label>
                <div className="relative">
                  <input
                    type={showMasterCode ? "text" : "password"}
                    value={masterCode}
                    onChange={(e) => setMasterCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="000000"
                    maxLength={6}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-center font-mono text-lg letter-spacing-wider text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowMasterCode(!showMasterCode)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  >
                    {showMasterCode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Confirm Master Code
                </label>
                <input
                  type={showMasterCode ? "text" : "password"}
                  value={confirmMasterCode}
                  onChange={(e) => setConfirmMasterCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  maxLength={6}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-center font-mono text-lg letter-spacing-wider text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-200"
                />
              </div>

              {masterCode && (
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-700/50">
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    You entered: <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{masterCode}</span>
                  </p>
                </div>
              )}

              {masterCodeError && (
                <p className="text-sm text-red-600 dark:text-red-400">
                  {masterCodeError}
                </p>
              )}

              {masterCodeMessage && (
                <p className="text-sm text-emerald-600 dark:text-emerald-400">
                  {masterCodeMessage}
                </p>
              )}

              <button
                onClick={handleSetMasterCode}
                disabled={loading}
                className="w-full rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Setting..." : "Set Master Code"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

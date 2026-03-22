"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { KeyRound, Copy, RefreshCw, Check } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { generatePassword } from "@/lib/passwordUtils";

export default function GeneratorPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [length, setLength] = useState(16);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  const generate = useCallback(() => {
    setPassword(
      generatePassword({ length, uppercase, lowercase, numbers, symbols })
    );
  }, [length, uppercase, lowercase, numbers, symbols]);

  useEffect(() => {
    generate();
  }, [generate]);

  const copyToClipboard = () => {
    if (!password) return;
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">
          Password Generator
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Create strong, unique passwords for every account
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="relative overflow-hidden rounded-3xl border border-slate-200/60 bg-white/80 p-8 shadow-2xl dark:border-slate-700/50 dark:bg-slate-800/80 backdrop-blur-xl"
      >
        <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-primary-500/20 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-secondary/20 blur-3xl" />

        <div className="relative flex flex-col items-center gap-8">
          <div className="rounded-2xl bg-gradient-to-br from-primary-500/10 to-primary-600/10 p-2 shadow-glow dark:from-primary-500/20 dark:to-primary-600/20">
            <div className="min-h-[72px] rounded-xl border border-primary-200/50 bg-white/80 px-6 py-4 dark:border-primary-500/30 dark:bg-slate-900/50">
              <code className="break-all text-lg font-mono font-medium text-slate-800 dark:text-slate-200 md:text-xl">
                {password}
              </code>
            </div>
          </div>

          <div className="flex w-full max-w-sm flex-wrap justify-center gap-3">
            <button
              onClick={copyToClipboard}
              className="flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-primary-500/30 transition hover:bg-primary-700"
            >
              {copied ? (
                <Check className="h-5 w-5 text-green-300" />
              ) : (
                <Copy className="h-5 w-5" />
              )}
              {copied ? "Copied!" : "Copy"}
            </button>
            <button
              onClick={generate}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-6 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
            >
              <RefreshCw className="h-5 w-5" />
              Regenerate
            </button>
          </div>

          <div className="w-full space-y-6">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium text-slate-600 dark:text-slate-400">
                  Length
                </span>
                <span className="font-mono text-slate-800 dark:text-slate-200">
                  {length}
                </span>
              </div>
              <input
                type="range"
                min={8}
                max={32}
                value={length}
                onChange={(e) => setLength(Number(e.target.value))}
                className="h-3 w-full appearance-none rounded-full bg-slate-200 dark:bg-slate-600 accent-primary-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { key: "uppercase", label: "Uppercase", checked: uppercase, set: setUppercase },
                { key: "lowercase", label: "Lowercase", checked: lowercase, set: setLowercase },
                { key: "numbers", label: "Numbers", checked: numbers, set: setNumbers },
                { key: "symbols", label: "Symbols", checked: symbols, set: setSymbols },
              ].map(({ key, label, checked, set }) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800/50 dark:hover:bg-slate-700/50"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => set(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {label}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex justify-center"
      >
        <div className="flex h-32 w-32 items-center justify-center rounded-2xl bg-primary-100/50 dark:bg-primary-900/30">
          <KeyRound className="h-16 w-16 text-primary-500 dark:text-primary-400" />
        </div>
      </motion.div>
    </div>
  );
}

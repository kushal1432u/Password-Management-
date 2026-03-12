"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Mail, Lock, ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isLoading && isAuthenticated) {
    router.replace("/");
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200/60 bg-white/70 shadow-2xl dark:border-slate-700/50 dark:bg-slate-900/60 backdrop-blur-xl">
      <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary-500/20 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-secondary/20 blur-3xl" />

      <div className="relative grid gap-0 lg:grid-cols-2">
        <div className="hidden lg:block p-10">
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex h-full flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/70 dark:bg-slate-800/60 border border-white/30 dark:border-slate-600/30 shadow-lg shadow-primary-500/20 backdrop-blur">
                  <Image
                    src="/securevault-logo.svg"
                    alt="SecureVault logo"
                    width={30}
                    height={30}
                    priority
                  />
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    SecureVault
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Zero-knowledge vault experience
                  </p>
                </div>
              </div>

              <div className="mt-10 rounded-3xl border border-slate-200/60 bg-white/60 p-6 dark:border-slate-700/50 dark:bg-slate-800/40">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Your vault is protected
                </p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  Store passwords, secure notes, and payment cards in an encrypted
                  vault designed for modern teams and individuals.
                </p>
                <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                  {[
                    { label: "Encryption", value: "AES" },
                    { label: "Sync", value: "Multi-device" },
                    { label: "Score", value: "Security" },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="rounded-2xl bg-slate-50/60 p-4 dark:bg-slate-900/40"
                    >
                      <p className="text-lg font-bold text-slate-900 dark:text-slate-100">
                        {s.value}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {s.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <p className="mt-10 text-xs text-slate-500 dark:text-slate-500">
              Inspired by LastPass, Bitwarden, and 1Password UI patterns.
            </p>
          </motion.div>
        </div>

        <div className="p-6 sm:p-10">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              Log in
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Access your encrypted vault and security tools.
            </p>
          </motion.div>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-200">
                {error}
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder-slate-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-500/30 transition hover:bg-primary-700 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Signing in
                </>
              ) : (
                <>
                  Continue <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="pt-2 text-center text-sm text-slate-600 dark:text-slate-400">
              Don’t have an account?{" "}
              <Link
                href="/signup"
                className="font-semibold text-primary-600 hover:underline dark:text-primary-400"
              >
                Sign up
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}


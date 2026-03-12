"use client";

import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { KeyRound, Copy, RefreshCw, Check } from "lucide-react";
import { generatePassword } from "@/lib/passwordUtils";
import Link from "next/link";

export function PasswordGeneratorCard() {
  const [length, setLength] = useState(16);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = useCallback(() => {
    setPassword(
      generatePassword({ length, uppercase, lowercase, numbers, symbols })
    );
  }, [length, uppercase, lowercase, numbers, symbols]);

  const copyToClipboard = () => {
    if (!password) return;
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    generate();
  }, [generate]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card overflow-hidden p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary-100 p-2.5 dark:bg-primary-900/50">
            <KeyRound className="h-6 w-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-100">
              Password Generator
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Generate strong passwords instantly
            </p>
          </div>
        </div>
        <Link
          href="/generator"
          className="text-sm font-medium text-primary-600 hover:underline dark:text-primary-400"
        >
          Open →
        </Link>
      </div>

      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 dark:border-slate-600 dark:bg-slate-800/50">
          <code className="break-all text-sm font-mono text-slate-700 dark:text-slate-300">
            {password || "Generating..."}
          </code>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
            Length: {length}
          </label>
          <input
            type="range"
            min={8}
            max={32}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="h-2 w-full appearance-none rounded-full bg-slate-200 dark:bg-slate-600 accent-primary-600"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          {[
            { key: "uppercase", label: "Uppercase", checked: uppercase, set: setUppercase },
            { key: "lowercase", label: "Lowercase", checked: lowercase, set: setLowercase },
            { key: "numbers", label: "Numbers", checked: numbers, set: setNumbers },
            { key: "symbols", label: "Symbols", checked: symbols, set: setSymbols },
          ].map(({ key, label, checked, set }) => (
            <label key={key} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => set(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              {label}
            </label>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            onClick={copyToClipboard}
            disabled={!password}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-100 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 disabled:opacity-50"
          >
            {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied!" : "Copy"}
          </button>
          <button
            onClick={generate}
            className="flex items-center justify-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-primary-500/30 transition hover:bg-primary-700"
          >
            <RefreshCw className="h-4 w-4" />
            Regenerate
          </button>
        </div>
      </div>
    </motion.div>
  );
}

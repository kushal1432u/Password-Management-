"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Vault, Copy, Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { Favicon } from "@/components/vault/Favicon";

type VaultItem = {
  id: string;
  websiteName: string;
  websiteUrl?: string;
  username: string;
  password: string;
  notes?: string;
};

function VaultItemRow({
  name,
  username,
  websiteUrl,
  onCopy,
}: {
  name: string;
  username: string;
  websiteUrl: string;
  onCopy: () => void;
}) {
  const [reveal, setReveal] = useState(false);
  return (
    <div className="flex items-center justify-between rounded-lg border border-slate-200/60 bg-white/50 py-2.5 px-3 dark:border-slate-600/50 dark:bg-slate-800/50">
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-lg shadow-primary-500/25">
          <Favicon websiteUrl={websiteUrl} websiteName={name} size={32} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">
            {name}
          </p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
            {username}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={() => setReveal(!reveal)}
          className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300"
          title={reveal ? "Hide" : "Reveal"}
        >
          {reveal ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
        <button
          onClick={onCopy}
          className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300"
          title="Copy password"
        >
          <Copy className="h-4 w-4" />
        </button>
        <button className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300">
          <Pencil className="h-4 w-4" />
        </button>
        <button className="rounded p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function VaultPreviewCard() {
  const [items, setItems] = useState<VaultItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const token = localStorage.getItem("securevault_token");
        if (!token) {
          setLoading(false);
          return;
        }
        const res = await fetch("/api/vault", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          const vaultItems = data
            .filter((item: any) => item.type === "password")
            .map((item: any) => ({
              id: item.id,
              websiteName: item.title,
              username: item.username,
              password: item.password,
            }));
          setItems(vaultItems);
        }
      } catch (error) {
        console.error("Failed to load vault data:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
    const interval = setInterval(loadData, 3000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  const displayItems = items.slice(0, 4);

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card overflow-hidden p-6"
      >
        <div className="animate-pulse">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-700"></div>
              <div>
                <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-700"></div>
                <div className="mt-1 h-3 w-32 rounded bg-slate-200 dark:bg-slate-700"></div>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-12 rounded-lg bg-slate-200 dark:bg-slate-700"></div>
            <div className="h-12 rounded-lg bg-slate-200 dark:bg-slate-700"></div>
            <div className="h-12 rounded-lg bg-slate-200 dark:bg-slate-700"></div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass-card overflow-hidden p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-100 p-2.5 dark:bg-emerald-900/50">
            <Vault className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-100">
              Password Vault
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Your saved logins
            </p>
          </div>
        </div>
        <Link
          href="/vault"
          className="text-sm font-medium text-primary-600 hover:underline dark:text-primary-400"
        >
          View all →
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/50 py-8 text-center dark:border-slate-600 dark:bg-slate-800/30">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No passwords saved yet.
          </p>
          <Link
            href="/vault"
            className="mt-2 inline-block text-sm font-medium text-primary-600 hover:underline dark:text-primary-400"
          >
            Add your first password →
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {displayItems.map((item) => (
            <VaultItemRow
              key={item.id}
              name={item.websiteName}
              username={item.username}
              websiteUrl={item.websiteUrl || ""}
              onCopy={() => navigator.clipboard.writeText(item.password)}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}

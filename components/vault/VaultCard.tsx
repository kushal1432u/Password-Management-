"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Copy, Eye, EyeOff, Pencil, Trash2, ExternalLink } from "lucide-react";
import { Favicon } from "@/components/vault/Favicon";

export type VaultCardItem = {
  id: string;
  websiteName: string;
  websiteUrl?: string;
  username: string;
  password: string;
  notes?: string;
};

type Props = {
  item: VaultCardItem;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onCopy?: (text: string) => void;
  onView?: () => void;
};

export function VaultCard({ item, onEdit, onDelete, onCopy, onView }: Props) {
  const [reveal, setReveal] = useState(false);
  const initial = item.websiteName.charAt(0).toUpperCase();

  const copyPassword = () => {
    onCopy?.(item.password);
    navigator.clipboard.writeText(item.password);
  };

  const toggleReveal = () => {
    setReveal(!reveal);
    onView?.();
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card overflow-hidden p-5 transition hover:shadow-xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 text-lg font-bold text-white shadow-lg shadow-primary-500/30">
            <Favicon websiteUrl={item.websiteUrl} websiteName={item.websiteName} size={36} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold text-slate-800 dark:text-slate-100">
              {item.websiteName}
            </h3>
            <p className="truncate text-sm text-slate-500 dark:text-slate-400">
              {item.username}
            </p>
            <p className="mt-1 font-mono text-sm text-slate-600 dark:text-slate-300">
              {reveal ? item.password : "••••••••••••"}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-1">
          <button
            onClick={toggleReveal}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300"
            title={reveal ? "Hide" : "View"}
          >
            {reveal ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
          <button
            onClick={copyPassword}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300"
            title="Copy password"
          >
            <Copy className="h-4 w-4" />
          </button>
          {item.websiteUrl && (
            <a
              href={item.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300"
              title="Open website"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          <button
            onClick={() => onEdit?.(item.id)}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300"
            title="Edit"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete?.(item.id)}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20 dark:hover:text-red-400"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={toggleReveal}
          className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-400 dark:hover:bg-slate-600"
        >
          {reveal ? "Hide" : "View"}
        </button>
        <button
          onClick={copyPassword}
          className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-400 dark:hover:bg-slate-600"
        >
          Copy
        </button>
        <button
          onClick={() => onEdit?.(item.id)}
          className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-400 dark:hover:bg-slate-600"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete?.(item.id)}
          className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:bg-slate-700 dark:text-red-400 dark:hover:bg-red-900/20"
        >
          Delete
        </button>
      </div>
    </motion.div>
  );
}

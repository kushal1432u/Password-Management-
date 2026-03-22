"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, X, KeyRound } from "lucide-react";
import { VaultCard, type VaultCardItem } from "@/components/vault/VaultCard";
import { useAuth } from "@/components/auth/AuthProvider";
import { generatePassword } from "@/lib/passwordUtils";
import Link from "next/link";

type VaultEntry = {
  title: string;
  username: string;
  password: string;
};

export default function VaultPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [items, setItems] = useState<VaultCardItem[]>([]);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadingData, setLoadingData] = useState(true); // Separate loading state for vault data
  const [editingItem, setEditingItem] = useState<VaultCardItem | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  const fetchVault = useCallback(async () => {
    setLoadingData(true);
    try {
      const token = localStorage.getItem("securevault_token");
      if (!token) return;
      
      const res = await fetch("/api/vault", {
        headers: { Authorization: `Bearer ${token}` },
        // Add priority for faster fetching
        priority: "high" as RequestInit["priority"],
      });
      if (res.ok) {
        const data = await res.json();
        setItems(data);
      }
    } catch (error) {
      console.error("Failed to fetch vault:", error);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      fetchVault();
      setIsLoaded(true);
    }
  }, [isAuthenticated, isLoading, fetchVault]);

  const handleCopy = useCallback((text: string) => {
    navigator.clipboard.writeText(text);
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="glass-card overflow-hidden p-8 text-center">
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            Vault
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Please log in to view and manage your encrypted vault.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/login"
              className="rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary-500/30 hover:bg-primary-700"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="rounded-xl border border-slate-200 bg-white/60 px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Create account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const filtered = items.filter(
    (i) =>
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.username.toLowerCase().includes(search.toLowerCase())
  );

  // Skeleton Loader Component
  const SkeletonCard = () => (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
      <div className="animate-pulse space-y-4">
        <div className="h-6 w-2/3 rounded-lg bg-slate-200 dark:bg-slate-700"></div>
        <div className="h-4 w-full rounded-lg bg-slate-200 dark:bg-slate-700"></div>
        <div className="h-4 w-4/5 rounded-lg bg-slate-200 dark:bg-slate-700"></div>
        <div className="flex gap-2 pt-2">
          <div className="h-8 w-8 rounded-lg bg-slate-200 dark:bg-slate-700"></div>
          <div className="h-8 w-8 rounded-lg bg-slate-200 dark:bg-slate-700"></div>
        </div>
      </div>
    </div>
  );

  const handleSave = async (entry: VaultEntry) => {
    try {
      const token = localStorage.getItem("securevault_token");
      const res = await fetch("/api/vault", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...entry, type: "password" }),
      });
      if (res.ok) {
        const data = await res.json();
        setItems((prev) => [{ ...data, websiteName: data.title }, ...prev]);
        setModalOpen(false);
      }
    } catch (error) {
      console.error("Failed to save vault item:", error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const token = localStorage.getItem("securevault_token");
      const res = await fetch(`/api/vault/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setItems((prev) => prev.filter((i) => i.id !== id));
      }
    } catch (error) {
      console.error("Failed to delete vault item:", error);
    }
  };

  const handleEdit = (id: string) => {
    const item = items.find((i) => i.id === id);
    if (item) {
      setEditingItem(item);
      setIsEditOpen(true);
    }
  };

  const handleUpdate = async (entry: VaultEntry) => {
    if (!editingItem) return;
    try {
      const token = localStorage.getItem("securevault_token");
      const res = await fetch(`/api/vault/${editingItem.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...entry, type: "password" }),
      });
      if (res.ok) {
        const data = await res.json();
        setItems((prev) =>
          prev.map((item) =>
            item.id === editingItem.id
              ? { ...item, title: data.title, username: data.username, password: data.password }
              : item
          )
        );
        setIsEditOpen(false);
        setEditingItem(null);
      }
    } catch (error) {
      console.error("Failed to update vault item:", error);
    }
  };

  const handleCloseEdit = () => {
    setIsEditOpen(false);
    setEditingItem(null);
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            Vault
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Your saved passwords and logins
          </p>
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search vault..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-800/80 dark:text-slate-200"
          />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
      >
        {loadingData ? (
          // Show skeleton loaders while fetching
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : filtered.length > 0 ? (
          // Show actual vault items
          filtered.map((item) => (
            <VaultCard
              key={item.id}
              item={item}
              onDelete={handleDelete}
              onCopy={handleCopy}
              onEdit={handleEdit}
            />
          ))
        ) : (
          // Show empty state
          <div className="col-span-full rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 py-16 text-center dark:border-slate-600 dark:bg-slate-800/30">
            <p className="text-slate-500 dark:text-slate-400">
              No passwords match your search, or vault is empty.
            </p>
            <button
              onClick={() => setModalOpen(true)}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-700"
            >
              <Plus className="h-4 w-4" /> Add password
            </button>
          </div>
        )}
      </motion.div>

      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.3, type: "spring", bounce: 0.4 }}
        onClick={() => setModalOpen(true)}
        className="fixed bottom-24 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary-600 text-white shadow-xl shadow-primary-500/40 transition hover:bg-primary-700 hover:shadow-2xl lg:bottom-8 lg:right-8"
        aria-label="Add new password"
      >
        <Plus className="h-7 w-7" />
      </motion.button>

      <AnimatePresence>
        {modalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-800 max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-indigo-500"
            >
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">
                  Add Password
                </h2>
                <button
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <AddForm onSave={handleSave} onCancel={() => setModalOpen(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isEditOpen && editingItem && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={handleCloseEdit}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-800 max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-indigo-500"
            >
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">
                  Edit Password
                </h2>
                <button
                  onClick={handleCloseEdit}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <EditForm item={editingItem} onSave={handleUpdate} onCancel={handleCloseEdit} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AddForm({ onSave, onCancel }: { onSave: (entry: VaultEntry) => void; onCancel: () => void }) {
  const [form, setForm] = useState<VaultEntry>({
    title: "",
    username: "",
    password: "",
  });

  const generate = useCallback(() => {
    setForm((f) => ({
      ...f,
      password: generatePassword({
        length: 16,
        uppercase: true,
        lowercase: true,
        numbers: true,
        symbols: true,
      }),
    }));
  }, []);

  const handleSubmit = () => {
    if (!form.title.trim() || !form.username.trim() || !form.password.trim()) return;
    onSave(form);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-400">
          Title
        </label>
        <input
          type="text"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          placeholder="e.g. Google, Facebook"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-200"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-400">
          Username / Email
        </label>
        <input
          type="text"
          value={form.username}
          onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
          placeholder="your@email.com"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-200"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-400">
          Password
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            placeholder="••••••••"
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-mono text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-200"
          />
          <button
            onClick={generate}
            className="flex items-center gap-1.5 rounded-xl bg-primary-100 px-3 py-2.5 text-sm font-medium text-primary-600 transition hover:bg-primary-200 dark:bg-primary-900/50 dark:text-primary-400 dark:hover:bg-primary-800/50"
            title="Generate password"
          >
            <KeyRound className="h-4 w-4" />
            Generate
          </button>
        </div>
      </div>
      <div className="mt-6 flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          className="flex-1 rounded-xl bg-primary-600 py-2.5 text-sm font-medium text-white shadow-lg shadow-primary-500/30 transition hover:bg-primary-700"
        >
          Save
        </button>
      </div>
    </div>
  );
}

function EditForm({ item, onSave, onCancel }: { item: VaultCardItem; onSave: (entry: VaultEntry) => void; onCancel: () => void }) {
  const [form, setForm] = useState<VaultEntry>({
    title: item.title,
    username: item.username,
    password: item.password,
  });

  const generate = useCallback(() => {
    setForm((f) => ({
      ...f,
      password: generatePassword({
        length: 16,
        uppercase: true,
        lowercase: true,
        numbers: true,
        symbols: true,
      }),
    }));
  }, []);

  const handleSubmit = () => {
    if (!form.title.trim()) return;
    onSave(form);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-400">
          Title
        </label>
        <input
          type="text"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          placeholder="e.g. Google"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-200"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-400">
          Username / Email
        </label>
        <input
          type="text"
          value={form.username}
          onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
          placeholder="your@email.com"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-200"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-400">
          Password
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            placeholder="••••••••"
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-mono text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-200"
          />
          <button
            onClick={generate}
            className="flex items-center gap-1.5 rounded-xl bg-primary-100 px-3 py-2.5 text-sm font-medium text-primary-600 transition hover:bg-primary-200 dark:bg-primary-900/50 dark:text-primary-400 dark:hover:bg-primary-800/50"
            title="Generate password"
          >
            <KeyRound className="h-4 w-4" />
            Generate
          </button>
        </div>
      </div>
      <div className="mt-6 flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          className="flex-1 rounded-xl bg-primary-600 py-2.5 text-sm font-medium text-white shadow-lg shadow-primary-500/30 transition hover:bg-primary-700"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Bell,
  Settings,
  Moon,
  Sun,
  Wifi,
  WifiOff,
  User,
  LogIn,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { Favicon } from "@/components/vault/Favicon";

const STORAGE_KEY = "securevault_data";
const NOTIFICATIONS_KEY = "securevault_notifications";

type VaultItem = {
  id: string;
  websiteName: string;
  websiteUrl?: string;
  username: string;
  password: string;
  notes?: string;
};

type Notification = {
  id: string;
  type: "add" | "edit" | "delete" | "weak";
  message: string;
  timestamp: Date;
  read: boolean;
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

function loadNotifications(): Notification[] {
  try {
    const stored = localStorage.getItem(NOTIFICATIONS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((n: Notification) => ({
        ...n,
        timestamp: new Date(n.timestamp),
      }));
    }
  } catch (error) {
    console.error("Failed to load notifications:", error);
  }
  return [];
}

function saveNotifications(notifications: Notification[]) {
  try {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
  } catch (error) {
    console.error("Failed to save notifications:", error);
  }
}

export function Navbar() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<VaultItem[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, user, logout } = useAuth();
  const syncStatus = true;

  useEffect(() => {
    const loaded = loadNotifications();
    setNotifications(loaded);
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const vaultData = loadVaultData();
    const query = searchQuery.toLowerCase();
    const results = vaultData.filter(
      (item) =>
        item.websiteName.toLowerCase().includes(query) ||
        item.username.toLowerCase().includes(query)
    );
    setSearchResults(results.slice(0, 5));
  }, [searchQuery]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleResultClick = () => {
    setSearchQuery("");
    setSearchResults([]);
    setShowResults(false);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updated);
    saveNotifications(updated);
  };

  const clearNotifications = () => {
    setNotifications([]);
    saveNotifications([]);
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return new Date(date).toLocaleDateString();
  };

  const getNotificationIcon = (type: Notification["type"]) => {
    switch (type) {
      case "add":
        return <Plus className="h-4 w-4 text-green-500" />;
      case "edit":
        return <Pencil className="h-4 w-4 text-blue-500" />;
      case "delete":
        return <Trash2 className="h-4 w-4 text-red-500" />;
      case "weak":
        return <AlertTriangle className="h-4 w-4 text-amber-500" />;
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/60 bg-white/70 dark:border-slate-700/50 dark:bg-slate-900/70 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-4 px-4 md:px-6 lg:px-8">
        <div className="flex flex-1 items-center gap-4">
          <div ref={searchRef} className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              placeholder="Search passwords, websites, or notes..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowResults(true);
              }}
              onFocus={() => setShowResults(true)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-11 pr-4 text-sm text-slate-800 placeholder-slate-400 transition focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-800/80 dark:text-slate-200 dark:placeholder-slate-500 dark:focus:border-primary-400 dark:focus:bg-slate-800"
            />

            <AnimatePresence>
              {showResults && searchQuery && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full left-0 right-0 mt-2 rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-800 overflow-hidden"
                >
                  {searchResults.length > 0 ? (
                    <ul>
                      {searchResults.map((item) => (
                        <li key={item.id}>
                          <Link
                            href="/vault"
                            onClick={handleResultClick}
                            className="flex items-center gap-3 px-4 py-3 transition hover:bg-slate-50 dark:hover:bg-slate-700/50"
                          >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 text-white">
                              <Favicon
                                websiteUrl={item.websiteUrl}
                                websiteName={item.websiteName}
                                size={24}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                                {item.websiteName}
                              </p>
                              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                {item.username}
                              </p>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                      No passwords found
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Toggle theme"
          >
            {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </button>

          <div
            className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-slate-500 dark:text-slate-400"
            title={syncStatus ? "Synced" : "Offline"}
          >
            {syncStatus ? (
              <Wifi className="h-4 w-4 text-secondary" />
            ) : (
              <WifiOff className="h-4 w-4 text-amber-500" />
            )}
            <span className="hidden sm:inline">{syncStatus ? "Synced" : "Offline"}</span>
          </div>

          <div ref={notifRef} className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-80 rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-800 overflow-hidden"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
                    <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                      Notifications
                    </h3>
                    {notifications.length > 0 && (
                      <div className="flex gap-2">
                        <button
                          onClick={markAllRead}
                          className="text-xs text-primary-600 hover:underline dark:text-primary-400"
                        >
                          Mark all read
                        </button>
                        <button
                          onClick={clearNotifications}
                          className="text-xs text-red-500 hover:underline"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length > 0 ? (
                      <ul>
                        {notifications.slice(0, 10).map((notif) => (
                          <li
                            key={notif.id}
                            className={`flex items-start gap-3 border-b border-slate-100 px-4 py-3 dark:border-slate-700 ${
                              notif.read ? "opacity-60" : ""
                            }`}
                          >
                            <div className="mt-0.5">{getNotificationIcon(notif.type)}</div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm text-slate-800 dark:text-slate-100">
                                {notif.message}
                              </p>
                              <p className="text-xs text-slate-500">
                                {formatTime(notif.timestamp)}
                              </p>
                            </div>
                            {!notif.read && (
                              <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary-500" />
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                        No notifications yet
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={() => router.push("/settings")}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <Settings className="h-5 w-5" />
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  logout();
                  router.push("/login");
                }}
                className="ml-2 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/60 px-4 py-2 text-sm font-semibold text-slate-700 shadow-lg hover:bg-white dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
              <div
                className="flex h-9 items-center gap-2 rounded-full bg-primary-100 px-3 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300"
                title={user?.email ?? "User"}
              >
                <span className="hidden sm:inline text-xs font-semibold">
                  {user?.email ?? "User"}
                </span>
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-600 text-white">
                  <User className="h-4 w-4" />
                </div>
              </div>
            </div>
          ) : (
            <Link
              href="/login"
              className="ml-2 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-primary-500/30 transition hover:bg-primary-700"
            >
              <LogIn className="h-4 w-4" />
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

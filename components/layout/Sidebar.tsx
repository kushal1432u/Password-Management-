"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Vault,
  KeyRound,
  ShieldCheck,
  StickyNote,
  CreditCard,
  Shield,
  Settings,
  LogOut,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

const menuItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/vault", label: "Vault", icon: Vault },
  { href: "/generator", label: "Password Generator", icon: KeyRound },
  { href: "/checker", label: "Password Strength Checker", icon: ShieldCheck },
  { href: "/notes", label: "Secure Notes", icon: StickyNote },
  { href: "/cards", label: "Payment Cards", icon: CreditCard },
  { href: "/security", label: "Security Center", icon: Shield },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { theme } = useTheme();

  return (
    <>
      <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-slate-200/60 bg-white/80 dark:border-slate-700/50 dark:bg-slate-900/80 backdrop-blur-xl hidden lg:block">
        <div className="flex h-full flex-col">
          <Link
            href="/"
            className="flex items-center gap-2 border-b border-slate-200/60 px-6 py-5 dark:border-slate-700/50"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/70 dark:bg-slate-800/60 border border-white/30 dark:border-slate-600/30 shadow-lg shadow-primary-500/20 backdrop-blur">
              <Image
                src="/securevault-logo.svg"
                alt="SecureVault logo"
                width={28}
                height={28}
                priority
              />
            </div>
            <span className="text-xl font-bold text-slate-800 dark:text-slate-100">
              SecureVault
            </span>
          </Link>

          <nav className="flex-1 space-y-1 overflow-y-auto p-4">
            {menuItems.map((item, i) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className={`relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-primary-600 text-white shadow-md shadow-primary-500/25"
                        : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="sidebar-active"
                        className="absolute inset-0 rounded-xl bg-primary-600"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                        style={{ zIndex: -1 }}
                      />
                    )}
                    <Icon className="h-5 w-5 shrink-0" />
                    {item.label}
                  </motion.div>
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-slate-200/60 p-4 dark:border-slate-700/50">
            <Link
              href="/logout"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-900/20 dark:hover:text-red-400"
            >
              <LogOut className="h-5 w-5" />
              Logout
            </Link>
          </div>
        </div>
      </aside>

      {/* Mobile bottom nav placeholder - optional */}
      <div className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-slate-200 bg-white/90 dark:border-slate-700 dark:bg-slate-900/90 backdrop-blur-lg lg:hidden">
        <Link
          href="/"
          className="flex flex-1 flex-col items-center gap-1 py-2 text-xs text-slate-600 dark:text-slate-400"
        >
          <LayoutDashboard className="h-5 w-5" />
          Dashboard
        </Link>
        <Link
          href="/vault"
          className="flex flex-1 flex-col items-center gap-1 py-2 text-xs text-slate-600 dark:text-slate-400"
        >
          <Vault className="h-5 w-5" />
          Vault
        </Link>
        <Link
          href="/generator"
          className="flex flex-1 flex-col items-center gap-1 py-2 text-xs text-slate-600 dark:text-slate-400"
        >
          <KeyRound className="h-5 w-5" />
          Generator
        </Link>
        <Link
          href="/checker"
          className="flex flex-1 flex-col items-center gap-1 py-2 text-xs text-slate-600 dark:text-slate-400"
        >
          <ShieldCheck className="h-5 w-5" />
          Checker
        </Link>
      </div>
    </>
  );
}

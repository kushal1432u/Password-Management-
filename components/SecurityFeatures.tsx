"use client";

import { motion } from "framer-motion";

const features = [
  {
    title: "Password Encryption and Storage",
    description:
      "Passwords are stored in an encrypted vault. Zero-knowledge architecture means only you can access your data—we never see your master password or decrypted secrets.",
    icon: (
      <svg
        className="h-16 w-16 text-primary-500 dark:text-primary-400"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
        />
      </svg>
    ),
  },
  {
    title: "Save and Autofill",
    description:
      "Auto-fill login credentials across devices. Save once, use everywhere—browser extension and mobile app keep you logged in securely.",
    icon: (
      <svg
        className="h-16 w-16 text-secondary dark:text-green-400"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
        />
      </svg>
    ),
  },
  {
    title: "Built-in Password Generator",
    description:
      "Generate complex, unique passwords for every website. Customize length and character types. One click to copy and save to your vault.",
    icon: (
      <svg
        className="h-16 w-16 text-accent dark:text-amber-400"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25a8.25 8.25 0 01-2.288-4.042 3 3 0 013-3h3z"
        />
      </svg>
    ),
  },
];

export function SecurityFeatures() {
  return (
    <section className="py-12">
      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-8 text-2xl font-bold text-slate-800 dark:text-slate-100"
      >
        Security Features
      </motion.h2>
      <div className="grid gap-6 md:grid-cols-3">
        {features.map((feature, i) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="glass-card flex flex-col overflow-hidden p-6"
          >
            <div className="mb-4 flex justify-center">{feature.icon}</div>
            <h3 className="mb-2 text-lg font-semibold text-slate-800 dark:text-slate-100">
              {feature.title}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {feature.description}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

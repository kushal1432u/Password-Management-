"use client";

import { useEffect, useMemo, useState } from "react";
import { extractDomain } from "@/lib/domain";

type Props = {
  websiteUrl?: string;
  websiteName: string;
  size?: number; // px
  className?: string;
};

const FAIL_KEY_PREFIX = "securevault_favicon_fail:";

function getFailKey(domain: string) {
  return `${FAIL_KEY_PREFIX}${domain}`;
}

export function Favicon({ websiteUrl, websiteName, size = 36, className }: Props) {
  const fallbackLetter = (websiteName?.trim()?.charAt(0) || "?").toUpperCase();

  const domain = useMemo(() => extractDomain(websiteUrl), [websiteUrl]);
  const src = domain
    ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`
    : null;

  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!domain) return;
    try {
      const markedFail = sessionStorage.getItem(getFailKey(domain));
      setFailed(markedFail === "1");
    } catch {
      // ignore
    }
  }, [domain]);

  if (!src || !domain || failed) {
    return (
      <span
        className={`select-none text-white/95 ${className ?? ""}`}
        style={{ fontSize: Math.max(14, Math.round(size * 0.42)) }}
        aria-label={`${websiteName} icon`}
      >
        {fallbackLetter}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={`${domain} favicon`}
      width={size}
      height={size}
      loading="lazy"
      className={`rounded-lg bg-white/80 p-1 shadow-sm dark:bg-slate-900/40 ${className ?? ""}`}
      onError={() => {
        setFailed(true);
        try {
          sessionStorage.setItem(getFailKey(domain), "1");
        } catch {
          // ignore
        }
      }}
    />
  );
}


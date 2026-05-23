"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Today" },
  { href: "/history", label: "History" },
] as const;

/**
 * Minimal two-link nav for the wordmark row. Active tab gets a forest
 * underline; inactive tabs read as muted text. No pill background, so it
 * sits quietly alongside the wordmark instead of fighting it.
 */
export function Nav() {
  const path = usePathname();

  return (
    <nav aria-label="Sections" className="flex items-center gap-2 text-xs">
      {TABS.map((t, i) => {
        const active = path === t.href;
        return (
          <span key={t.href} className="flex items-center gap-2">
            {i > 0 && (
              <span aria-hidden="true" className="text-ink-soft">
                ·
              </span>
            )}
            <Link
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={`transition ${
                active
                  ? "font-medium text-ink underline decoration-forest decoration-2 underline-offset-[6px]"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {t.label}
            </Link>
          </span>
        );
      })}
    </nav>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface WorldSwitcherProps {
  variant?: "dark" | "light";
  className?: string;
}

const WORLDS = [
  { href: "/", label: "Void", dot: "bg-void-ember" },
  { href: "/developer", label: "Developer", dot: "bg-[#e63946]" },
  { href: "/creative", label: "Studio", dot: "bg-cre-orange" },
] as const;

export function WorldSwitcher({ variant = "dark", className }: WorldSwitcherProps) {
  const pathname = usePathname();
  const isLight = variant === "light";

  return (
    <div
      role="navigation"
      aria-label="Switch portfolio world"
      className={cn(
        "fixed bottom-[max(0.85rem,env(safe-area-inset-bottom))] right-3 sm:bottom-5 sm:right-5 z-[60] flex items-center gap-1 rounded-full border p-1 backdrop-blur-xl shadow-lg transition-all duration-300",
        isLight
          ? "border-black/15 bg-[#fffdf7]/85 text-[#1a1a1a] shadow-black/10"
          : "border-white/15 bg-black/65 text-white shadow-black/40",
        className
      )}
    >
      {WORLDS.map((w) => {
        const active = pathname === w.href;
        return (
          <Link
            key={w.href}
            href={w.href}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-2.5 py-1 sm:px-3 sm:py-1.5 font-body text-[0.65rem] sm:text-[0.72rem] uppercase tracking-[0.12em] sm:tracking-[0.14em] transition-all duration-300",
              active
                ? isLight
                  ? "bg-[#1a1a1a] text-[#faf6ee]"
                  : "bg-white text-black font-medium"
                : isLight
                  ? "text-neutral-600 hover:text-black hover:bg-black/5"
                  : "text-white/65 hover:text-white hover:bg-white/10"
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", w.dot)} />
            <span>{w.label}</span>
          </Link>
        );
      })}
    </div>
  );
}

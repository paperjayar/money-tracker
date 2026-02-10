"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";

export function AppHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const toggle = () => setOpen((prev) => !prev);
  const close = () => setOpen(false);

  const linkBaseClasses =
    "block rounded-full px-3 py-1.5 text-sm font-medium transition-colors";

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/banks/new", label: "Add bank" },
    { href: "/liabilities", label: "Add liability" },
    { href: "/settings", label: "Settings" },
  ];

  return (
    <header className="mb-6 flex items-center justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          MoneyTracker
        </h1>
        <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
          Track assets, liabilities, and recurring changes locally.
        </p>
      </div>
      <div className="relative">
        <button
          type="button"
          onClick={toggle}
          aria-label="Toggle navigation"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-300 bg-white text-zinc-700 shadow-sm hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          <span className="sr-only">Open navigation</span>
          <span className="flex flex-col gap-0.5">
            <span className="h-[2px] w-4 rounded-full bg-current" />
            <span className="h-[2px] w-4 rounded-full bg-current" />
            <span className="h-[2px] w-4 rounded-full bg-current" />
          </span>
        </button>

        {open && (
          <div className="absolute right-0 mt-2 w-44 rounded-2xl border border-zinc-200 bg-white p-1 text-xs shadow-lg dark:border-zinc-700 dark:bg-zinc-900">
            <nav className="flex flex-col gap-0.5">
              {navItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={close}
                    className={
                      linkBaseClasses +
                      (active
                        ? " bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-950"
                        : " text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800")
                    }
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}


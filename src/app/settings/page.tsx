"use client";

import { useTheme } from "../../context/ThemeContext";

export default function SettingsPage() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="max-w-lg space-y-6">
      <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:p-6">
        <header className="mb-4 space-y-1">
          <h2 className="text-lg font-semibold tracking-tight">Appearance</h2>
          <p className="text-xs text-zinc-500">
            Control whether MoneyTracker uses light or dark mode.
          </p>
        </header>

        <div className="flex items-center justify-between gap-4 rounded-xl bg-zinc-50 px-4 py-3 text-sm dark:bg-zinc-900">
          <div>
            <p className="font-medium text-zinc-900 dark:text-zinc-50">
              Night mode
            </p>
            <p className="text-xs text-zinc-500">
              When enabled, the interface uses a darker color palette.
            </p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className={`relative inline-flex h-7 w-12 items-center rounded-full border transition-colors ${
              isDark
                ? "border-zinc-700 bg-zinc-900"
                : "border-zinc-300 bg-zinc-100"
            }`}
            aria-pressed={isDark}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                isDark ? "translate-x-5" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-dashed border-zinc-200 p-4 text-xs text-zinc-500 dark:border-zinc-800">
        <p>
          Theme preferences are stored only in this browser. If you clear your
          browser data, the preference will reset.
        </p>
      </section>
    </div>
  );
}


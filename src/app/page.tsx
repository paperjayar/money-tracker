"use client";

import Link from "next/link";
import { useState } from "react";
import { useBanks } from "../context/BankContext";
import { useLiabilities } from "../context/LiabilityContext";
import { computeBankValue } from "../lib/banks";

export default function Home() {
  const { banks, computedValues, deleteBank } = useBanks();
  const { liabilities, totalLiabilities } = useLiabilities();
  const [showAll, setShowAll] = useState(false);

  const totalAssets = banks.reduce((sum, bank) => {
    const value = computedValues[bank.id] ?? computeBankValue(bank);
    return sum + value;
  }, 0);

  const visibleBanks = showAll ? banks : banks.filter((bank) => bank.visible);

  return (
    <div className="space-y-4">
      <section className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1">
          <h2 className="text-base font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400">
            Overview
          </h2>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              Total assets{" "}
              <span className="tabular-nums">
                {totalAssets.toLocaleString()}
              </span>
            </p>
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Liabilities{" "}
              <span className="tabular-nums">
                {totalLiabilities.toLocaleString()}
              </span>
            </p>
          </div>
          <p className="text-xs text-zinc-500">
            See your banks and their values after applying daily and monthly changes.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <label className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={showAll}
              onChange={(e) => setShowAll(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 dark:border-zinc-700 dark:text-zinc-200"
            />
            Show all banks
          </label>
          <Link
            href="/banks/new"
            className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-3 py-1.5 font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            + Add bank
          </Link>
        </div>
      </section>

      {banks.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950">
          <p className="mb-2 font-medium text-zinc-700 dark:text-zinc-200">
            No banks yet.
          </p>
          <p>
            Start by{" "}
            <Link
              href="/banks/new"
              className="font-medium text-zinc-900 underline underline-offset-4 dark:text-zinc-100"
            >
              adding your first bank
            </Link>{" "}
            and configuring its recurring increases and decreases.
          </p>
        </section>
      ) : (
        <section className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            {visibleBanks.map((bank) => {
              const computed = computedValues[bank.id] ?? computeBankValue(bank);
              const adjustment = computed - bank.value;
              const hasAdjustment = adjustment !== 0;

              return (
                <article
                  key={bank.id}
                  className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100 text-xl dark:bg-zinc-900">
                        <span
                          aria-hidden
                          style={{ color: bank.fontColor || undefined }}
                        >
                          {bank.icon || "🏦"}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                          {bank.name}
                        </h3>
                        <p className="text-xs text-zinc-500">
                          {bank.visible ? "Visible on home" : "Hidden from home"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right text-xs text-zinc-500">
                      <p>Base: {bank.value.toLocaleString()}</p>
                      {hasAdjustment && (
                        <p className={adjustment >= 0 ? "text-emerald-500" : "text-red-500"}>
                          {adjustment >= 0 ? "+" : "-"}
                          {Math.abs(adjustment).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-zinc-400">
                        Computed value
                      </p>
                      <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                        <span
                          className="inline-flex items-center gap-1"
                          style={{ color: bank.fontColor || undefined }}
                        >
                          <span>{computed.toLocaleString()}</span>
                        </span>
                      </p>
                    </div>
                    <div className="flex gap-2 text-xs">
                      <Link
                        href={`/banks/${bank.id}`}
                        className="inline-flex items-center justify-center rounded-full border border-zinc-300 px-3 py-1 font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => deleteBank(bank.id)}
                        className="inline-flex items-center justify-center rounded-full border border-transparent px-3 py-1 font-medium text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            Liabilities
          </h3>
          {liabilities.length > 0 && (
            <p className="text-xs text-zinc-500">
              Total{" "}
              <span className="tabular-nums">
                {totalLiabilities.toLocaleString()}
              </span>
            </p>
          )}
        </div>
        <div className="space-y-2 rounded-2xl border border-zinc-200 bg-white p-4 text-xs shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          {liabilities.length === 0 ? (
            <p className="text-xs text-zinc-500">
              No liabilities yet. Use the “Add liability” button at the top to create one.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {liabilities.map((l) => (
                <li
                  key={l.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-transparent px-2 py-1 hover:border-zinc-200 dark:hover:border-zinc-700"
                >
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-zinc-900 dark:text-zinc-50">
                      {l.name}
                    </span>
                    <span className="tabular-nums text-[11px] text-zinc-500 dark:text-zinc-400">
                      {l.amount.toLocaleString()}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}


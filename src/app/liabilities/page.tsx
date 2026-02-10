"use client";

import { useLiabilities } from "../../context/LiabilityContext";

export default function LiabilitiesPage() {
  const { liabilities, totalLiabilities, addLiability, deleteLiability } = useLiabilities();

  return (
    <div className="space-y-4">
      <section className="space-y-2 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Liabilities
            </h2>
            <p className="text-xs text-zinc-500">
              Add loans, credit cards, or anything else you owe.
            </p>
          </div>
          <p className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
            Total{" "}
            <span className="tabular-nums">
              {totalLiabilities.toLocaleString()}
            </span>
          </p>
        </div>
        <form
          className="mt-4 grid gap-3 sm:grid-cols-[2fr_minmax(0,1fr)_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const formData = new FormData(form);
            const name = String(formData.get("name") ?? "").trim();
            const amountRaw = Number(formData.get("amount"));
            const amount = Number.isFinite(amountRaw) ? amountRaw : 0;
            if (!name) return;
            addLiability({ name, amount });
            form.reset();
          }}
        >
          <div className="space-y-1">
            <label
              htmlFor="liability-name"
              className="text-[11px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
            >
              Name
            </label>
            <input
              id="liability-name"
              name="name"
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400"
              placeholder="Credit card"
              required
            />
          </div>
          <div className="space-y-1">
            <label
              htmlFor="liability-amount"
              className="text-[11px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
            >
              Amount
            </label>
            <input
              id="liability-amount"
              name="amount"
              type="number"
              inputMode="decimal"
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400"
              placeholder="0.00"
              required
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Save liability
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-4 text-xs shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:p-6">
        {liabilities.length === 0 ? (
          <p className="text-xs text-zinc-500">
            No liabilities yet. They will appear here once added.
          </p>
        ) : (
          <ul className="space-y-2">
            {liabilities.map((l) => (
              <li
                key={l.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-transparent px-2 py-1.5 hover:border-zinc-200 dark:hover:border-zinc-700"
              >
                <div className="flex flex-col">
                  <span className="text-xs font-medium text-zinc-900 dark:text-zinc-50">
                    {l.name}
                  </span>
                  <span className="tabular-nums text-[11px] text-zinc-500 dark:text-zinc-400">
                    {l.amount.toLocaleString()}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => deleteLiability(l.id)}
                  className="text-[11px] text-zinc-400 hover:text-red-500"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}


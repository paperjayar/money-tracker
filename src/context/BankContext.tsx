"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  Bank,
  computeBankValue,
  createEmptyBank,
  loadBanks,
  saveBanks,
} from "../lib/banks";

type BankContextValue = {
  banks: Bank[];
  addBank: (bank: Omit<Bank, "id">) => string;
  updateBank: (id: string, data: Omit<Bank, "id">) => void;
  deleteBank: (id: string) => void;
  getBankById: (id: string) => Bank | undefined;
  computedValues: Record<string, number>;
};

const BankContext = createContext<BankContextValue | undefined>(undefined);

export function BankProvider({ children }: { children: React.ReactNode }) {
  const [banks, setBanks] = useState<Bank[]>([]);

  useEffect(() => {
    setBanks(loadBanks());
  }, []);

  useEffect(() => {
    if (!banks) return;
    saveBanks(banks);
  }, [banks]);

  const computedValues = useMemo(() => {
    const entries = banks.map((bank) => [bank.id, computeBankValue(bank)] as const);
    return Object.fromEntries(entries);
  }, [banks]);

  const addBank = (bankInput: Omit<Bank, "id">) => {
    const base = createEmptyBank();
    const next: Bank = {
      ...base,
      ...bankInput,
      id: base.id,
    };
    setBanks((prev) => [...prev, next]);
    return next.id;
  };

  const updateBank = (id: string, data: Omit<Bank, "id">) => {
    const todayISO = new Date().toISOString().slice(0, 10);
    setBanks((prev) =>
      prev.map((bank) =>
        bank.id === id
          ? {
              ...bank,
              ...data,
              id: bank.id,
              // Reset the "start" date whenever the bank is updated so
              // daily/monthly changes only apply from the next day/month.
              startedAt: todayISO,
            }
          : bank,
      ),
    );
  };

  const deleteBank = (id: string) => {
    setBanks((prev) => prev.filter((bank) => bank.id !== id));
  };

  const getBankById = (id: string) => banks.find((b) => b.id === id);

  const value: BankContextValue = {
    banks,
    addBank,
    updateBank,
    deleteBank,
    getBankById,
    computedValues,
  };

  return <BankContext.Provider value={value}>{children}</BankContext.Provider>;
}

export function useBanks() {
  const ctx = useContext(BankContext);
  if (!ctx) {
    throw new Error("useBanks must be used within a BankProvider");
  }

  return ctx;
}


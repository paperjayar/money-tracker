"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  Liability,
  createEmptyLiability,
  loadLiabilities,
  saveLiabilities,
} from "../lib/liabilities";

type LiabilityContextValue = {
  liabilities: Liability[];
  totalLiabilities: number;
  addLiability: (input: Omit<Liability, "id">) => string;
  deleteLiability: (id: string) => void;
};

const LiabilityContext = createContext<LiabilityContextValue | undefined>(undefined);

export function LiabilityProvider({ children }: { children: React.ReactNode }) {
  const [liabilities, setLiabilities] = useState<Liability[]>([]);

  useEffect(() => {
    setLiabilities(loadLiabilities());
  }, []);

  useEffect(() => {
    saveLiabilities(liabilities);
  }, [liabilities]);

  const totalLiabilities = useMemo(
    () => liabilities.reduce((sum, l) => sum + l.amount, 0),
    [liabilities],
  );

  const addLiability = (input: Omit<Liability, "id">) => {
    const base = createEmptyLiability();
    const next: Liability = {
      ...base,
      ...input,
      id: base.id,
    };
    setLiabilities((prev) => [...prev, next]);
    return next.id;
  };

  const deleteLiability = (id: string) => {
    setLiabilities((prev) => prev.filter((l) => l.id !== id));
  };

  const value: LiabilityContextValue = {
    liabilities,
    totalLiabilities,
    addLiability,
    deleteLiability,
  };

  return (
    <LiabilityContext.Provider value={value}>{children}</LiabilityContext.Provider>
  );
}

export function useLiabilities() {
  const ctx = useContext(LiabilityContext);
  if (!ctx) {
    throw new Error("useLiabilities must be used within a LiabilityProvider");
  }
  return ctx;
}


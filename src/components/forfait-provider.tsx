"use client";

import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

export type ForfaitSummary = {
  planName: string;
  parents: string | null;
  health: string | null;
  total: number;
};

type ForfaitContextValue = {
  quote: ForfaitSummary | null;
  setQuote: (quote: ForfaitSummary | null) => void;
};

const ForfaitContext = createContext<ForfaitContextValue | null>(null);

export function ForfaitProvider({ children }: { children: ReactNode }) {
  const [quote, setQuote] = useState<ForfaitSummary | null>(null);

  return (
    <ForfaitContext.Provider value={{ quote, setQuote }}>
      {children}
    </ForfaitContext.Provider>
  );
}

export function useForfait() {
  const context = useContext(ForfaitContext);
  if (!context) {
    throw new Error("useForfait doit être utilisé dans un ForfaitProvider.");
  }
  return context;
}

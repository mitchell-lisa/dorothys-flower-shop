"use client";

import {
  createContext, useContext, useEffect, useMemo, useState, useCallback,
} from "react";
import { PRODUCTS, type Product } from "@/lib/products";

export type Line = { slug: string; qty: number; color?: string; size?: string };
type Detailed = { product: Product; qty: number; color?: string; size?: string };
type Ctx = {
  lines: Line[];
  count: number;
  subtotal: number;
  add: (slug: string, qty?: number, color?: string, size?: string) => void;
  setQty: (slug: string, qty: number, color?: string, size?: string) => void;
  remove: (slug: string, color?: string, size?: string) => void;
  clear: () => void;
  open: boolean;
  setOpen: (v: boolean) => void;
  detailed: Detailed[];
};

const sameLine = (line: Line, slug: string, color?: string, size?: string) =>
  line.slug === slug && (line.color ?? "") === (color ?? "") && (line.size ?? "") === (size ?? "");

const CartCtx = createContext<Ctx | null>(null);
const KEY = "dfs.cart.v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(KEY);
      if (raw) setLines(JSON.parse(raw));
    } catch {
      /* storage can be unavailable; the cart just starts empty */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.sessionStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      /* non-fatal */
    }
  }, [lines, ready]);

  const add = useCallback((slug: string, qty = 1, color?: string, size?: string) => {
    setLines((ls) => {
      const hit = ls.find((l) => sameLine(l, slug, color, size));
      if (hit) return ls.map((l) => (sameLine(l, slug, color, size) ? { ...l, qty: Math.min(10, l.qty + qty) } : l));
      return [...ls, { slug, qty, color, size }];
    });
    setOpen(true);
  }, []);

  const setQty = useCallback((slug: string, qty: number, color?: string, size?: string) => {
    setLines((ls) =>
      qty <= 0 ? ls.filter((l) => !sameLine(l, slug, color, size))
               : ls.map((l) => (sameLine(l, slug, color, size) ? { ...l, qty: Math.min(10, qty) } : l)),
    );
  }, []);

  const remove = useCallback((slug: string, color?: string, size?: string) => {
    setLines((ls) => ls.filter((l) => !sameLine(l, slug, color, size)));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const detailed = useMemo(
    () =>
      lines
        .map((l) => {
          const product = PRODUCTS.find((p) => p.slug === l.slug);
          return product && product.purchasable !== false ? { product, qty: l.qty, color: l.color, size: l.size } : null;
        })
        .filter(Boolean) as Detailed[],
    [lines],
  );

  const count = detailed.reduce((n, l) => n + l.qty, 0);
  const subtotal = detailed.reduce((n, l) => n + l.qty * l.product.price, 0);

  const value: Ctx = {
    lines, count, subtotal, add, setQty, remove, clear, open, setOpen, detailed,
  };
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart must be used inside <CartProvider>");
  return c;
}

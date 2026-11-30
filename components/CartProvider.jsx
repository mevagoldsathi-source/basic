"use client";
import { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { byId } from "@/lib/products";
import { totals } from "@/lib/pricing";

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);
const KEY = "mevagold.cart";

function reducer(items, a) {
  switch (a.type) {
    case "load": return a.items;
    case "add": {
      const i = items.findIndex(x => x.id === a.id && x.weight === a.weight);
      if (i < 0) return [...items, { id: a.id, weight: a.weight, qty: 1 }];
      return items.map((x, j) => (j === i ? { ...x, qty: Math.min(x.qty + 1, 99) } : x));
    }
    case "qty":
      return items.flatMap((x, j) => (j !== a.index ? [x] : a.qty <= 0 ? [] : [{ ...x, qty: Math.min(a.qty, 99) }]));
    case "clear": return [];
    default: return items;
  }
}

export default function CartProvider({ children }) {
  const [items, dispatch] = useReducer(reducer, []);
  const [ready, setReady] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
      dispatch({ type: "load", items: saved.filter(i => byId(i.id)?.status === "live" && byId(i.id).prices[i.weight]) });
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {} }, [items, ready]);
  useEffect(() => { document.body.style.overflow = drawer || checkout ? "hidden" : ""; }, [drawer, checkout]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    const onKey = e => { if (e.key === "Escape") { setCheckout(false); setDrawer(false); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const value = useMemo(() => ({
    items, ...totals(items), count: items.reduce((s, i) => s + i.qty, 0),
    drawer, setDrawer, checkout, setCheckout, toast, setToast,
    add: (id, weight) => { dispatch({ type: "add", id, weight }); setToast(`${byId(id).tag} · ${weight} added`); setDrawer(true); },
    setQty: (index, qty) => dispatch({ type: "qty", index, qty }),
    clear: () => dispatch({ type: "clear" })
  }), [items, drawer, checkout, toast]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

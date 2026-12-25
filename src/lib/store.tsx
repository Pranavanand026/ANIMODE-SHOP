"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { CHARACTERS, Garment, GarmentType } from "./data";

export type Phase = "intro" | "circle" | "focus";
export type FocusMode = "pose" | "shop";

export interface BagItem {
  garmentId: string;
  name: string;
  characterName: string;
  accent: string;
  price: number;
  size: string;
  qty: number;
  type: GarmentType;
}

interface Store {
  phase: Phase;
  focusMode: FocusMode;
  selected: number;
  reducedMotion: boolean;
  bag: BagItem[];
  wishlist: string[];
  bagOpen: boolean;
  checkoutOpen: boolean;
  activeGarment: string | null;
  introDone: boolean;
  setPhase: (p: Phase) => void;
  setFocusMode: (m: FocusMode) => void;
  selectCharacter: (i: number) => void;
  setIntroDone: () => void;
  addToBag: (g: Garment, size: string, characterName: string, accent: string) => void;
  addOutfitToBag: (i: number) => void;
  removeFromBag: (garmentId: string, size: string) => void;
  setQty: (garmentId: string, size: string, qty: number) => void;
  toggleWishlist: (id: string) => void;
  setBagOpen: (b: boolean) => void;
  setCheckoutOpen: (b: boolean) => void;
  setActiveGarment: (id: string | null) => void;
  clearBag: () => void;
}

const Ctx = createContext<Store | null>(null);

const load = <T,>(key: string, fallback: T): T => {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [focusMode, setFocusMode] = useState<FocusMode>("pose");
  const [selected, setSelected] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [activeGarment, setActiveGarment] = useState<string | null>(null);
  const [introDone, setIntroDoneState] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const fn = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);

  useEffect(() => {
    setBag(load("animode-bag", []));
    setWishlist(load("animode-wishlist", []));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("animode-bag", JSON.stringify(bag));
    } catch {}
  }, [bag]);
  useEffect(() => {
    try {
      localStorage.setItem("animode-wishlist", JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  const selectCharacter = useCallback((i: number) => {
    setSelected(((i % CHARACTERS.length) + CHARACTERS.length) % CHARACTERS.length);
    setFocusMode("pose");
    setPhase("focus");
  }, []);

  const addToBag = useCallback((g: Garment, size: string, characterName: string, accent: string) => {
    setBag((prev) => {
      const idx = prev.findIndex((b) => b.garmentId === g.id && b.size === size);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { garmentId: g.id, name: g.name, characterName, accent, price: g.price, size, qty: 1, type: g.type }];
    });
    setBagOpen(true);
  }, []);

  const addOutfitToBag = useCallback((i: number) => {
    const c = CHARACTERS[i];
    setBag((prev) => {
      const next = [...prev];
      for (const g of c.garments) {
        const idx = next.findIndex((b) => b.garmentId === g.id && b.size === "M");
        if (idx >= 0) next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        else next.push({ garmentId: g.id, name: g.name, characterName: c.name, accent: c.accent, price: g.price, size: "M", qty: 1, type: g.type });
      }
      return next;
    });
    setBagOpen(true);
  }, []);

  const removeFromBag = useCallback((garmentId: string, size: string) => {
    setBag((prev) => prev.filter((b) => !(b.garmentId === garmentId && b.size === size)));
  }, []);

  const setQty = useCallback((garmentId: string, size: string, qty: number) => {
    setBag((prev) =>
      qty <= 0
        ? prev.filter((b) => !(b.garmentId === garmentId && b.size === size))
        : prev.map((b) => (b.garmentId === garmentId && b.size === size ? { ...b, qty } : b)),
    );
  }, []);

  const toggleWishlist = useCallback((id: string) => {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const clearBag = useCallback(() => setBag([]), []);
  const setIntroDone = useCallback(() => setIntroDoneState(true), []);

  const value = useMemo<Store>(
    () => ({
      phase, focusMode, selected, reducedMotion, bag, wishlist, bagOpen, checkoutOpen,
      activeGarment, introDone,
      setPhase, setFocusMode, selectCharacter, setIntroDone,
      addToBag, addOutfitToBag, removeFromBag, setQty, toggleWishlist,
      setBagOpen, setCheckoutOpen, setActiveGarment, clearBag,
    }),
    [phase, focusMode, selected, reducedMotion, bag, wishlist, bagOpen, checkoutOpen, activeGarment, introDone,
     addToBag, addOutfitToBag, removeFromBag, setQty, toggleWishlist, clearBag, selectCharacter, setIntroDone],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside provider");
  return s;
}

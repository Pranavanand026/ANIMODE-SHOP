"use client";

import React, { useEffect, useRef, useState } from "react";
import { CHARACTERS } from "@/lib/data";
import { useStore } from "@/lib/store";
import GarmentArt from "./GarmentArt";

const MENU_LINKS: [string, string][] = [
  ["Story", "story"],
  ["Runway", "runway"],
  ["Collection", "collection"],
  ["Moodboard", "moodboard"],
];

export default function Nav() {
  const { bag, bagOpen, setBagOpen, setCheckoutOpen, setPhase, selectCharacter } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const count = bag.reduce((s, b) => s + b.qty, 0);

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Scroll lock + Esc + focus management for the menu overlay
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
      if (e.key === "Tab") {
        const items = document.querySelectorAll<HTMLElement>("#site-menu button, #site-menu a[href]");
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <header className="safe-pt fixed inset-x-0 top-0 z-50 border-b border-ink/10 bg-ivory/80 backdrop-blur-md">
        <div className="mx-auto flex h-[60px] max-w-[1600px] items-center justify-between px-4 sm:px-5 md:h-[72px] md:px-8 xl:h-20 xl:px-[6vw]">
          <button
            onClick={() => { setPhase("circle"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            className="font-display text-lg font-black tracking-[0.35em] text-ink"
          >
            ANIMODE
          </button>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
            {MENU_LINKS.map(([label, id]) => (
              <button key={id} onClick={() => scrollTo(id)} className="text-[11px] font-bold uppercase tracking-[0.25em] text-ink/60 transition-colors hover:text-ink">
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              className="hidden min-h-[44px] items-center rounded-full px-4 text-[11px] font-bold uppercase tracking-[0.25em] text-ink/60 transition-colors hover:text-ink lg:flex"
            >
              Looks
            </button>
            <button
              onClick={() => setBagOpen(true)}
              className="relative flex min-h-[44px] items-center gap-2 rounded-full border border-ink/20 bg-white/60 px-4 text-[11px] font-bold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-ink hover:text-ivory"
              aria-label={`Shopping bag, ${count} items`}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M6 8h12l-1.2 12.2a1.5 1.5 0 0 1-1.5 1.3H8.7a1.5 1.5 0 0 1-1.5-1.3L6 8z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></svg>
              <span className="hidden sm:inline">Bag</span>
              {count > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-black text-ivory">
                  {count}
                </span>
              )}
            </button>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 lg:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden><path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
            </button>
          </div>
        </div>
      </header>

      {/* full-screen menu overlay */}
      {menuOpen && (
        <div id="site-menu" className="fixed inset-0 z-[60] overflow-y-auto bg-ivory" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="mx-auto flex min-h-full max-w-[1600px] flex-col px-5 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-[calc(5rem+env(safe-area-inset-top))] sm:px-8">
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-[0.35em] text-smoke">ANIMODE — Menu</p>
              <button
                ref={closeRef}
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-12 w-12 items-center justify-center rounded-full border border-ink/20 text-ink transition-colors hover:bg-ink hover:text-ivory"
              >
                <svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
              </button>
            </div>

            <nav className="mt-10 flex flex-col" aria-label="Menu">
              {MENU_LINKS.map(([label, id], i) => (
                <button
                  key={id}
                  onClick={() => scrollTo(id)}
                  className="animate-[menuIn_.5s_ease_both] border-b border-ink/10 py-5 text-left font-display text-4xl font-black tracking-tight text-ink transition-colors hover:text-ink/60 sm:text-5xl"
                  style={{ animationDelay: `${0.05 + i * 0.06}s` }}
                >
                  {label}
                </button>
              ))}
            </nav>

            <div className="mt-10">
              <p className="text-[10px] uppercase tracking-[0.35em] text-smoke">The Muses</p>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {CHARACTERS.map((c, i) => (
                  <button
                    key={c.id}
                    onClick={() => { setMenuOpen(false); selectCharacter(i); window.scrollTo({ top: 0 }); }}
                    className="animate-[menuIn_.5s_ease_both] group overflow-hidden rounded-2xl border border-ink/10 bg-white/50 text-left"
                    style={{ animationDelay: `${0.3 + i * 0.05}s` }}
                  >
                    <div className="aspect-[3/4] w-full overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={c.image} alt="" loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
                    </div>
                    <div className="px-3 py-2.5">
                      <span className="font-display block text-sm font-black text-ink">{c.name}</span>
                      <span className="text-[10px] uppercase tracking-widest text-smoke">{c.alias}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-auto pt-10">
              <button
                onClick={() => setMenuOpen(false)}
                className="w-full rounded-full border border-ink/20 py-4 text-[11px] font-bold uppercase tracking-[0.25em] text-ink transition-colors hover:bg-ink hover:text-ivory"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <BagDrawer />
      <CheckoutModal />
    </>
  );
}

/* ---------- Bag drawer ---------- */
function BagDrawer() {
  const { bag, bagOpen, setBagOpen, setQty, removeFromBag, setCheckoutOpen } = useStore();
  const count = bag.reduce((s, b) => s + b.qty, 0);
  const total = bag.reduce((s, b) => s + b.qty * b.price, 0);
  if (!bagOpen) return null;

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-label="Shopping bag">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={() => setBagOpen(false)} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4 sm:px-6 sm:py-5">
          <p className="font-display text-lg font-black text-ink">Your Bag <span className="text-smoke">({count})</span></p>
          <button onClick={() => setBagOpen(false)} aria-label="Close bag" className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/15">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          {bag.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-display text-xl font-black text-ink/40">EMPTY</p>
              <p className="mt-2 text-sm text-smoke">Enter a look and shop the pieces.</p>
            </div>
          )}
          {bag.map((b) => (
            <div key={`${b.garmentId}-${b.size}`} className="flex items-center gap-3 border-b border-ink/10 py-4 sm:gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-ink/10" style={{ background: `${b.accent}20`, color: b.accent }}>
                {b.type ? <GarmentArt type={b.type} className="h-7 w-7" /> : null}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{b.name}</p>
                <p className="text-[10px] uppercase tracking-widest text-smoke">{b.characterName} · Size {b.size}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={() => setQty(b.garmentId, b.size, b.qty - 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink" aria-label="Decrease quantity">−</button>
                <span className="w-5 text-center text-sm font-bold">{b.qty}</span>
                <button onClick={() => setQty(b.garmentId, b.size, b.qty + 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink" aria-label="Increase quantity">+</button>
              </div>
              <p className="w-14 shrink-0 text-right text-sm font-bold text-ink">${b.price * b.qty}</p>
              <button onClick={() => removeFromBag(b.garmentId, b.size)} aria-label={`Remove ${b.name}`} className="flex h-9 w-9 shrink-0 items-center justify-center text-ink/30 transition-colors hover:text-ink">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
              </button>
            </div>
          ))}
        </div>

        {bag.length > 0 && (
          <div className="border-t border-ink/10 px-5 py-5 sm:px-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold uppercase tracking-widest text-smoke">Subtotal</p>
              <p className="font-display text-2xl font-black text-ink">${total}</p>
            </div>
            <button
              onClick={() => { setBagOpen(false); setCheckoutOpen(true); }}
              className="mt-4 min-h-[48px] w-full rounded-full bg-ink py-4 text-[11px] font-bold uppercase tracking-[0.3em] text-ivory transition-colors hover:bg-black"
            >
              Checkout
            </button>
            <p className="mt-3 text-center text-[10px] uppercase tracking-[0.25em] text-smoke">Demo checkout — no payment processed</p>
          </div>
        )}
      </aside>
    </div>
  );
}

/* ---------- Demo checkout ---------- */
function CheckoutModal() {
  const { checkoutOpen, setCheckoutOpen, bag, clearBag } = useStore();
  const [placed, setPlaced] = useState(false);
  const total = bag.reduce((s, b) => s + b.qty * b.price, 0);
  if (!checkoutOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-label="Demo checkout">
      <div className="absolute inset-0 bg-ink/60 backdrop-blur-md" onClick={() => { setCheckoutOpen(false); setPlaced(false); }} />
      <div className="relative max-h-[90svh] w-full max-w-md overflow-y-auto rounded-3xl bg-ivory p-6 shadow-2xl sm:p-8">
        {!placed ? (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-dashed border-ink/30">
              <span className="rounded-full bg-ink px-3 py-1 text-[9px] font-black uppercase tracking-widest text-ivory">DEMO</span>
            </div>
            <h3 className="font-display mt-4 text-center text-2xl font-black text-ink">Demo Checkout</h3>
            <p className="mt-2 text-center text-sm text-smoke">
              This storefront is a concept experience. No payment is processed and no order is placed.
            </p>
            <div className="mt-5 rounded-2xl border border-ink/10 bg-white/60 p-4">
              {bag.map((b) => (
                <div key={`${b.garmentId}-${b.size}`} className="flex items-center justify-between gap-3 py-1.5 text-sm">
                  <span className="flex min-w-0 items-center gap-2 text-ink/80">
                    {b.type ? <span style={{ color: b.accent }} className="shrink-0"><GarmentArt type={b.type} className="h-5 w-5" /></span> : null}
                    <span className="truncate">{b.name} <span className="text-smoke">×{b.qty} · {b.size}</span></span>
                  </span>
                  <span className="shrink-0 font-bold text-ink">${b.price * b.qty}</span>
                </div>
              ))}
              <div className="mt-2 flex justify-between border-t border-ink/10 pt-2 font-display text-xl font-black text-ink">
                <span>Total</span><span>${total}</span>
              </div>
            </div>
            <button
              onClick={() => setPlaced(true)}
              className="mt-6 min-h-[48px] w-full rounded-full bg-ink py-4 text-[11px] font-bold uppercase tracking-[0.3em] text-ivory transition-colors hover:bg-black"
            >
              Place demo order
            </button>
          </>
        ) : (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-ink text-ivory">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 12l5 5L20 7"/></svg>
            </div>
            <h3 className="font-display mt-4 text-2xl font-black text-ink">Order noted</h3>
            <p className="mt-2 text-sm text-smoke">This was a demo checkout — your bag has been cleared. Welcome to ANIMODE.</p>
            <button
              onClick={() => { setCheckoutOpen(false); setPlaced(false); clearBag(); }}
              className="mt-6 min-h-[48px] w-full rounded-full border border-ink/20 py-3.5 text-[11px] font-bold uppercase tracking-[0.3em] text-ink transition-colors hover:bg-ink hover:text-ivory"
            >
              Continue browsing
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

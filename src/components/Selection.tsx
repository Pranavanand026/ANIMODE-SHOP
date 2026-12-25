"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { CHARACTERS, GARMENT_LABELS, outfitTotal } from "@/lib/data";
import { useStore } from "@/lib/store";
import GarmentArt from "./GarmentArt";

const SIZES = ["XS", "S", "M", "L", "XL"];

/** vw/vh/deg drift targets for the non-selected "echo" characters. */
const ECHO_POS: [number, number, number][] = [
  [-42, -30, -14],
  [42, -26, 12],
  [-36, 34, 16],
  [38, 32, -10],
];

export default function Selection() {
  const {
    selected, focusMode, setFocusMode, setPhase, selectCharacter,
    reducedMotion, addToBag, addOutfitToBag, wishlist, toggleWishlist, setActiveGarment, activeGarment,
  } = useStore();
  const c = CHARACTERS[selected];
  const figureRef = useRef<HTMLDivElement>(null);
  const swayRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [poseSettled, setPoseSettled] = useState(false);
  const [poseKey, setPoseKey] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => setVideoFailed(false), [selected]);

  // Pose settle animation — replays on character change / replay press
  useEffect(() => {
    setPoseSettled(false);
    const el = figureRef.current;
    if (!el) return;
    if (reducedMotion) {
      gsap.set(el, { opacity: 1, y: 0, scale: 1 });
      setPoseSettled(true);
      return;
    }
    const tl = gsap.timeline({
      onComplete: () => {
        setPoseSettled(true);
        // idle float + turntable rotation sway
        gsap.to(el, { y: -8, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
        const sway = swayRef.current;
        if (sway && !reducedMotion) {
          gsap.fromTo(
            sway,
            { rotationY: -7 },
            { rotationY: 7, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1, transformPerspective: 900 },
          );
        }
      },
    });
    tl.fromTo(
      el,
      { opacity: 0, y: 60, scale: 0.9, rotate: -2 },
      { opacity: 1, y: 0, scale: 1, rotate: 0, duration: 1.1, ease: "power3.out" },
    ).fromTo(
      "[data-figure-accent]",
      { scaleX: 0 },
      { scaleX: 1, duration: 0.9, ease: "power3.inOut" },
      "-=0.7",
    );
    return () => {
      tl.kill();
      gsap.killTweensOf(el);
      if (swayRef.current) gsap.killTweensOf(swayRef.current);
      gsap.set(swayRef.current, { clearProps: "transform" });
    };
  }, [selected, poseKey, reducedMotion]);

  // Entrance transition: background morphs to outfit accent, other characters
  // drift away as echo cards, oversized typography scales in.
  useEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-bg-ivory]",
        { opacity: 1 },
        { opacity: 0, duration: 1.3, ease: "power2.inOut" },
      );
      gsap.fromTo(
        "[data-giant]",
        { scale: 1.18, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.4, ease: "power4.out", delay: 0.15 },
      );
      gsap.utils.toArray<HTMLElement>("[data-echo]").forEach((el, i) => {
        const pos = ECHO_POS[i % ECHO_POS.length];
        gsap.fromTo(
          el,
          { xPercent: -50, yPercent: -50, x: 0, y: 0, scale: 0.95, opacity: 0.85, rotation: 0 },
          { x: pos[0], y: pos[1], scale: 0.6, opacity: 0, rotation: pos[2], duration: 1.5, ease: "power3.in", delay: 0.1 + i * 0.06 },
        );
      });
      gsap.fromTo(
        "[data-rail-in]",
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", delay: 0.7, stagger: 0.08 },
      );
    });
    return () => ctx.revert();
  }, [selected, reducedMotion]);

  const replay = () => {
    const v = videoRef.current;
    if (v && !videoFailed) {
      v.currentTime = 0;
      v.play().catch(() => {});
    }
    setPoseKey((k) => k + 1);
    gsap.killTweensOf(figureRef.current);
  };

  const next = () => selectCharacter(selected + 1);
  const prev = () => selectCharacter(selected - 1);

  // keyboard: arrows navigate, Esc returns
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPhase("circle");
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  return (
    <div
      className="absolute inset-0 z-40 flex flex-col overflow-hidden"
      style={{ background: `linear-gradient(180deg, ${c.accentSoft} 0%, #F6F1E7 78%)` }}
    >
      {/* ivory veil that fades to reveal the outfit-tinted background */}
      <div data-bg-ivory className="pointer-events-none absolute inset-0 bg-ivory" />

      {/* oversized typography */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <span
          data-giant
          className="font-display select-none text-[34vw] font-black leading-none tracking-tighter text-transparent md:text-[26vw]"
          style={{ WebkitTextStroke: `1.5px ${c.accent}33` }}
        >
          {c.name}
        </span>
      </div>

      {/* echo cards: the other muses drift away to the edges */}
      {CHARACTERS.map((o, idx) =>
        idx === selected ? null : (
          <div
            key={o.id}
            data-echo={idx}
            className="pointer-events-none absolute left-1/2 top-[46%] will-change-transform"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={o.image}
              alt=""
              className="h-40 w-28 rounded-xl border border-white/40 object-cover object-top opacity-80 shadow-xl md:h-52 md:w-36"
            />
          </div>
        ),
      )}

      {/* header */}
      <div className="relative z-10 flex items-center justify-between px-5 pt-6 md:px-10">
        <button
          onClick={() => setPhase("circle")}
          className="group flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em] text-ink/70 transition hover:text-ink"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="transition-transform group-hover:-translate-x-1"><path d="M9 2L4 7l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Circle
        </button>
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-[0.4em] text-smoke">{c.collection}</p>
          <h2 className="font-display text-xl font-black tracking-wide text-ink md:text-2xl">{c.name}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={prev} aria-label="Previous look" className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 bg-white/60 text-ink transition hover:bg-ink hover:text-ivory">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M9 2L4 7l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          <button onClick={next} aria-label="Next look" className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 bg-white/60 text-ink transition hover:bg-ink hover:text-ivory">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M5 2l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </div>
      </div>

      {/* main stage */}
      <div className="relative z-10 flex flex-1 items-end justify-center gap-6 px-4 pb-10 md:items-center md:gap-16 md:px-16">
        {/* figure */}
        <div className="relative flex h-[52svh] w-[78vw] max-w-[420px] items-end justify-center md:h-[68svh]">
          <div
            ref={figureRef}
            className="relative h-full w-full"
            style={{ filter: `drop-shadow(0 30px 40px ${c.accent}40)` }}
          >
            {/* accent base line */}
            <div data-figure-accent className="absolute bottom-0 left-1/2 h-1.5 w-3/4 -translate-x-1/2 rounded-full" style={{ background: c.accent, transformOrigin: "left" }} />
            {/* pose media: generated/reference fashion pose video over the character still */}
            <div ref={swayRef} className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={`still-${c.id}`}
                src={c.image}
                alt={`${c.name} fashion pose`}
                className="absolute inset-0 h-full w-full object-contain object-bottom"
                draggable={false}
              />
              {!videoFailed && (
                <video
                  key={c.id}
                  ref={videoRef}
                  src={c.poseVideo}
                  poster={c.image}
                  autoPlay
                  muted
                  loop
                  playsInline
                  onError={() => setVideoFailed(true)}
                  className="absolute inset-0 h-full w-full object-contain object-bottom"
                />
              )}
            </div>
            <p className="pointer-events-none absolute bottom-3 left-1/2 w-full -translate-x-1/2 text-center text-[10px] uppercase tracking-[0.35em] text-ink/50">
              {c.alias} — {c.tagline}
            </p>
          </div>

          {/* hotspots + connector lines (shop mode) */}
          {focusMode === "shop" && poseSettled && <HotspotLayer characterIndex={selected} />}
        </div>

        {/* right rail: look summary + mode switch */}
        <div className="hidden w-72 flex-col gap-4 md:flex" data-rail-in>
          <div className="rounded-2xl border border-ink/10 bg-white/70 p-5 backdrop-blur">
            <p className="text-[10px] uppercase tracking-[0.35em] text-smoke">Full look</p>
            <p className="font-display mt-1 text-3xl font-black text-ink">${outfitTotal(c)}</p>
            <p className="mt-1 text-xs text-smoke">5 pieces · {c.category}</p>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => setFocusMode("pose")}
                className={`flex-1 rounded-full py-2.5 text-[10px] font-bold uppercase tracking-[0.2em] transition ${focusMode === "pose" ? "bg-ink text-ivory" : "border border-ink/20 text-ink hover:bg-ink/5"}`}
              >
                Pose
              </button>
              <button
                onClick={() => setFocusMode("shop")}
                className={`flex-1 rounded-full py-2.5 text-[10px] font-bold uppercase tracking-[0.2em] transition ${focusMode === "shop" ? "text-ivory" : "border border-ink/20 text-ink hover:bg-ink/5"}`}
                style={focusMode === "shop" ? { background: c.accent } : {}}
              >
                Shop the look
              </button>
            </div>
            {focusMode === "shop" && (
              <button
                onClick={() => addOutfitToBag(selected)}
                className="mt-3 w-full rounded-full py-3 text-[11px] font-bold uppercase tracking-[0.25em] text-ivory transition hover:brightness-110"
                style={{ background: c.accent }}
              >
                Buy full outfit
              </button>
            )}
          </div>

          {/* garment list */}
          {focusMode === "shop" && (
            <div className="flex flex-col gap-2">
              {c.garments.map((g) => {
                const wished = wishlist.includes(g.id);
                return (
                  <button
                    key={g.id}
                    onClick={() => setActiveGarment(g.id)}
                    className="group flex items-center gap-3 rounded-xl border border-ink/10 bg-white/70 px-3 py-2.5 text-left backdrop-blur transition hover:border-ink/30 hover:bg-white"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ background: `${g.accent}18`, color: g.accent }}>
                      <GarmentArt type={g.type} className="h-7 w-7" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink">{g.name}</span>
                      <span className="block text-[10px] uppercase tracking-widest text-smoke">{GARMENT_LABELS[g.type]}</span>
                    </span>
                    <span className="text-sm font-bold text-ink">${g.price}</span>
                    <span
                      role="button"
                      tabIndex={0}
                      aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
                      onClick={(e) => { e.stopPropagation(); toggleWishlist(g.id); }}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); toggleWishlist(g.id); } }}
                      className={`flex h-10 w-10 items-center justify-center rounded-full transition ${wished ? "text-red-500" : "text-ink/30 hover:text-red-500"}`}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill={wished ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* mobile controls */}
        <div className="absolute inset-x-0 bottom-24 z-20 flex flex-col items-center gap-3 px-4 md:hidden">
          {focusMode === "shop" && poseSettled && (
            <div className="flex w-full gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
              {c.garments.map((g) => (
                <button
                  key={g.id}
                  onClick={() => setActiveGarment(g.id)}
                  className="flex shrink-0 items-center gap-2 rounded-full border border-ink/15 bg-white/85 px-3 py-2.5 text-[10px] font-bold uppercase tracking-widest text-ink shadow-sm backdrop-blur"
                >
                  <span className="h-2 w-2 rounded-full" style={{ background: g.accent }} />
                  {g.name} · ${g.price}
                </button>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <button onClick={() => setFocusMode("pose")} className={`rounded-full px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.2em] ${focusMode === "pose" ? "bg-ink text-ivory" : "bg-white/70 text-ink border border-ink/15"}`}>Pose</button>
            <button onClick={() => setFocusMode("shop")} className="rounded-full px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.2em] text-ivory" style={{ background: c.accent }}>Shop</button>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={replay} className="flex items-center gap-1.5 rounded-full bg-white/70 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.2em] text-ink backdrop-blur border border-ink/15">
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M10.5 6A4.5 4.5 0 1 1 6 1.5c1.6 0 3 .8 3.8 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/><path d="M9.5 1v3h-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
              Replay
            </button>
            {focusMode === "shop" && (
              <button onClick={() => addOutfitToBag(selected)} className="rounded-full px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.2em] text-ivory" style={{ background: c.accent }}>Buy look</button>
            )}
          </div>
        </div>
      </div>

      {/* bottom action bar */}
      <div className="relative z-10 flex items-center justify-between border-t border-ink/10 bg-white/50 px-5 py-4 backdrop-blur md:px-10">
        <p className="text-[10px] uppercase tracking-[0.3em] text-smoke">ANIMODE Atelier — Look {selected + 1} / {CHARACTERS.length}</p>
        <div className="flex items-center gap-3">
          <button onClick={replay} className="hidden items-center gap-2 rounded-full border border-ink/20 px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.25em] text-ink transition hover:bg-ink hover:text-ivory md:flex">
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M10.5 6A4.5 4.5 0 1 1 6 1.5c1.6 0 3 .8 3.8 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/><path d="M9.5 1v3h-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Replay pose
          </button>
          <button
            onClick={() => setPhase("circle")}
            className="rounded-full bg-ink px-6 py-3 text-[10px] font-bold uppercase tracking-[0.3em] text-ivory transition hover:scale-105"
          >
            Return to circle
          </button>
        </div>
      </div>

      {activeGarment && <ProductDrawer />}
    </div>
  );
}

/* ---------- Hotspots + connector lines ---------- */
function HotspotLayer({ characterIndex }: { characterIndex: number }) {
  const { setActiveGarment } = useStore();
  const c = CHARACTERS[characterIndex];
  const wrapRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [lines, setLines] = useState<{ x1: number; y1: number; x2: number; y2: number; id: string }[]>([]);

  useLayoutEffect(() => {
    const compute = () => {
      const wrap = wrapRef.current;
      if (!wrap) return;
      const wr = wrap.getBoundingClientRect();
      const next: typeof lines = [];
      c.garments.forEach((g) => {
        const dot = wrap.querySelector<HTMLElement>(`[data-hotspot="${g.id}"]`);
        const chip = chipRefs.current[g.id];
        if (!dot || !chip) return;
        const dr = dot.getBoundingClientRect();
        const cr = chip.getBoundingClientRect();
        next.push({
          id: g.id,
          x1: dr.left + dr.width / 2 - wr.left,
          y1: dr.top + dr.height / 2 - wr.top,
          x2: cr.left - wr.left,
          y2: cr.top + cr.height / 2 - wr.top,
        });
      });
      setLines(next);
    };
    compute();
    window.addEventListener("resize", compute);
    const t = setTimeout(compute, 350); // after fonts/layout settle
    return () => {
      window.removeEventListener("resize", compute);
      clearTimeout(t);
    };
  }, [c]);

  return (
    <div ref={wrapRef} className="pointer-events-none absolute inset-0">
      <svg className="absolute inset-0 h-full w-full overflow-visible">
        {lines.map((l) => (
          <g key={l.id}>
            <path
              d={`M ${l.x1} ${l.y1} C ${(l.x1 + l.x2) / 2} ${l.y1}, ${(l.x1 + l.x2) / 2} ${l.y2}, ${l.x2} ${l.y2}`}
              fill="none"
              stroke={c.accent}
              strokeWidth="1.2"
              strokeDasharray="4 4"
              opacity="0.7"
            />
            <circle cx={l.x2} cy={l.y2} r="3" fill={c.accent} />
          </g>
        ))}
      </svg>

      {/* hotspot dots over the figure */}
      {c.garments.map((g, i) => (
        <button
          key={g.id}
          data-hotspot={g.id}
          onClick={() => setActiveGarment(g.id)}
          aria-label={`Shop ${g.name}`}
          className="pointer-events-auto absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white/80 shadow-lg transition-transform hover:scale-125"
          style={{ left: `${g.hotspot.x * 100}%`, top: `${g.hotspot.y * 100}%`, background: g.accent, animation: `hotspotPulse 2s ease-in-out ${i * 0.25}s infinite` }}
        >
          <span className="font-display text-[10px] font-black text-white">{i + 1}</span>
        </button>
      ))}

      {/* right-side anchor chips measured for the connector lines */}
      <div className="absolute right-0 top-1/2 hidden -translate-y-1/2 flex-col gap-2 md:flex">
        {c.garments.map((g) => (
          <button
            key={g.id}
            ref={(el) => { chipRefs.current[g.id] = el; }}
            onClick={() => setActiveGarment(g.id)}
            className="pointer-events-auto flex items-center gap-2 rounded-full border border-ink/15 bg-white/85 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-ink shadow-sm backdrop-blur transition hover:bg-white"
          >
            <span className="h-2 w-2 rounded-full" style={{ background: g.accent }} />
            {g.name}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Product drawer ---------- */
export function ProductDrawer() {
  const { activeGarment, setActiveGarment, selected, addToBag, wishlist, toggleWishlist } = useStore();
  const c = CHARACTERS[selected];
  const g = c.garments.find((x) => x.id === activeGarment);
  const [size, setSize] = useState("M");
  const wished = activeGarment ? wishlist.includes(activeGarment) : false;

  useEffect(() => setSize("M"), [activeGarment]);

  if (!g) return null;

  return (
    <div className="absolute inset-0 z-50 flex justify-end" role="dialog" aria-label={`Product: ${g.name}`}>
      <div className="absolute inset-0 bg-ink/30 backdrop-blur-sm" onClick={() => setActiveGarment(null)} />
      <aside className="relative flex h-full w-full max-w-md flex-col overflow-y-auto bg-ivory shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink/10 px-6 py-4">
          <p className="text-[10px] uppercase tracking-[0.35em] text-smoke">{GARMENT_LABELS[g.type]} · {c.name}</p>
          <button onClick={() => setActiveGarment(null)} aria-label="Close product" className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 text-ink transition hover:bg-ink hover:text-ivory">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
          </button>
        </div>

        <div className="flex flex-1 flex-col items-center px-6 py-8">
          <div className="flex h-56 w-56 items-center justify-center rounded-3xl border border-ink/10" style={{ background: `linear-gradient(145deg, ${g.accent}22, ${g.accent}08)` }}>
            <GarmentArt type={g.type} className="h-36 w-36" />
          </div>
          <div className="mt-6 w-full">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-black text-ink">{g.name}</h3>
                <p className="mt-1 text-sm text-smoke">{g.blurb}</p>
              </div>
              <p className="font-display text-2xl font-black" style={{ color: g.accent }}>${g.price}</p>
            </div>

            <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.3em] text-smoke">Size</p>
            <div className="mt-2 flex gap-2">
              {SIZES.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`h-11 w-11 rounded-full border text-xs font-bold transition ${size === s ? "border-transparent text-white" : "border-ink/20 text-ink hover:border-ink"}`}
                  style={size === s ? { background: g.accent } : {}}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => addToBag(g, size, c.name, c.accent)}
                className="flex-1 rounded-full py-4 text-[11px] font-bold uppercase tracking-[0.25em] text-white transition hover:brightness-110"
                style={{ background: g.accent }}
              >
                Add to bag — ${g.price}
              </button>
              <button
                onClick={() => toggleWishlist(g.id)}
                aria-label="Toggle wishlist"
                className={`flex h-12 w-12 items-center justify-center rounded-full border transition ${wished ? "border-red-300 text-red-500" : "border-ink/20 text-ink/50 hover:text-red-500"}`}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill={wished ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>
              </button>
            </div>
            <p className="mt-4 text-center text-[10px] uppercase tracking-[0.25em] text-smoke">
              Demo storefront — checkout is illustrative
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CHARACTERS, CATEGORIES, VIDEOS, outfitTotal, Character } from "@/lib/data";
import { useStore } from "@/lib/store";

/** Full outfit visual: the complete character image, uncropped and fully visible. */
function Flatlay({ c }: { c: Character }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-b from-white/70 to-[#F6F1E7] p-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={c.image}
        alt={`${c.name} full outfit`}
        loading="lazy"
        className="max-h-full w-full object-contain object-center"
        draggable={false}
      />
      <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-ink/10 bg-white/80 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.25em] text-smoke backdrop-blur">
        {c.garments.length} pieces — full look
      </span>
    </div>
  );
}

gsap.registerPlugin(ScrollTrigger);

/* ---------------- Brand story ---------------- */
export function BrandStory() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-story-line]").forEach((el) => {
        gsap.fromTo(el, { yPercent: 110 }, {
          yPercent: 0, duration: 1, ease: "power4.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section id="story" ref={ref} className="relative scroll-mt-20 overflow-hidden bg-ink py-16 text-ivory md:py-28 xl:py-40">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-5 md:px-8 lg:px-[6vw]">
        <p className="text-[10px] uppercase tracking-[0.4em] text-ivory/50">01 — Brand story</p>
        <h2 className="fluid-h2 text-balance font-display mt-6 font-black text-ivory">
          {["Fashion drawn", "like a storyboard."].map((l) => (
            <span key={l} className="block overflow-hidden">
              <span data-story-line className="block">{l}</span>
            </span>
          ))}
        </h2>
        <div className="mt-16 grid gap-10 md:grid-cols-2">
          <p className="max-w-md text-base leading-relaxed text-ivory/70">
            ANIMODE treats every garment like a frame in an anime key visual — structured,
            emotional, impossible to ignore. Each character is a muse; each look, a scene.
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {CHARACTERS.slice(0, 3).map((c) => (
              <div key={c.id} className="overflow-hidden rounded-xl border border-ivory/10 bg-white/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.image} alt={c.name} loading="lazy" className="aspect-[4/3] w-full object-contain object-center p-2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Runway (scroll-controlled) ---------------- */
export function Runway() {
  const ref = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  // Pin + scrub only on large screens with a fine pointer; touch gets native swipe scroll.
  const [finePointer, setFinePointer] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (pointer: fine)");
    setFinePointer(mq.matches);
    if (!mq.matches) return;
    const track = trackRef.current;
    if (!track) return;
    const getDist = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const tween = gsap.to(track, {
      x: () => -getDist(),
      ease: "none",
      scrollTrigger: {
        trigger: ref.current,
        start: "top top",
        end: () => `+=${getDist() + window.innerHeight * 0.6}`,
        scrub: 1,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  const items = [
    { kind: "video" as const, src: VIDEOS[0].src, title: "Opening scene", sub: "Film 01" },
    { kind: "char" as const, i: 0 },
    { kind: "video" as const, src: VIDEOS[1].src, title: "Motion study", sub: "Film 02" },
    { kind: "char" as const, i: 1 },
    { kind: "video" as const, src: VIDEOS[2].src, title: "Color script", sub: "Film 03" },
    { kind: "char" as const, i: 2 },
    { kind: "video" as const, src: VIDEOS[3].src, title: "Finale walk", sub: "Film 04" },
    { kind: "char" as const, i: 3 },
    { kind: "video" as const, src: VIDEOS[4].src, title: "After credits", sub: "Film 05" },
    { kind: "char" as const, i: 4 },
  ];

  return (
    <section
      id="runway"
      ref={ref}
      className={
        finePointer
          ? "relative h-svh-fallback scroll-mt-20 overflow-hidden bg-ivory"
          : "relative scroll-mt-20 overflow-x-auto bg-ivory py-14 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      }
    >
      <div className="absolute left-4 top-8 z-10 sm:left-8 md:left-10 md:top-24">
        <p className="text-[10px] uppercase tracking-[0.4em] text-smoke">02 — Runway</p>
        <h2 className="fluid-h2 text-balance font-display mt-2 max-w-[16ch] font-black text-ink">Scroll the show</h2>
      </div>
      <div
        ref={trackRef}
        className={
          finePointer
            ? "flex h-full items-center gap-6 pl-[8vw] pr-[12vw] will-change-transform"
            : "flex w-max items-center gap-5 px-4 py-24 sm:gap-6 sm:px-8"
        }
      >
        {items.map((it, i) =>
          it.kind === "video" ? (
            <figure key={i} className="w-[70vw] shrink-0 md:w-[44vw]">
              <div className="overflow-hidden rounded-2xl border border-ink/10 bg-ink">
                <video src={it.src} muted loop autoPlay playsInline className="aspect-video w-full object-cover" />
              </div>
              <figcaption className="mt-3 flex items-baseline justify-between">
                <span className="font-display text-lg font-black text-ink">{it.title}</span>
                <span className="text-[10px] uppercase tracking-[0.3em] text-smoke">{it.sub}</span>
              </figcaption>
            </figure>
          ) : (
            <figure key={i} className="w-[62vw] shrink-0 md:w-[34vw]">
              <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-ink/10 bg-white/60">
                <span className="absolute left-3 top-3 z-10 rounded-full px-3 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-white" style={{ background: CHARACTERS[it.i].accent }}>
                  {CHARACTERS[it.i].category}
                </span>
                <Flatlay c={CHARACTERS[it.i]} />
              </div>
              <figcaption className="mt-3 flex items-baseline justify-between">
                <span className="font-display text-lg font-black" style={{ color: CHARACTERS[it.i].accent }}>{CHARACTERS[it.i].name}</span>
                <span className="text-[10px] uppercase tracking-[0.3em] text-smoke">{CHARACTERS[it.i].category} · ${outfitTotal(CHARACTERS[it.i])}</span>
              </figcaption>
            </figure>
          ),
        )}
      </div>
    </section>
  );
}

/* ---------------- Collection ---------------- */
export function Collection() {
  const { selectCharacter, reducedMotion } = useStore();
  const [cat, setCat] = useState("All");
  const list = CHARACTERS.filter((c) => cat === "All" || c.category === cat);

  return (
    <section id="collection" className="scroll-mt-20 bg-ivory py-16 md:py-28 xl:py-40">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-5 md:px-8 lg:px-[6vw]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.4em] text-smoke">03 — Collection</p>
            <h2 className="fluid-h2 text-balance font-display mt-2 font-black text-ink">The muses</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`min-h-[44px] rounded-full border px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.2em] transition ${cat === c ? "border-ink bg-ink text-ivory" : "border-ink/20 text-ink hover:border-ink"}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-5">
          {list.map((c) => {
            const i = CHARACTERS.indexOf(c);
            return (
              <button
                key={c.id}
                onClick={() => { selectCharacter(i); window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" }); }}
                className="group cursor-pointer text-left"
              >
                {/* garment flat-lay — every piece fully visible */}
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-ink/10 bg-white/60 transition-shadow duration-300 group-hover:shadow-[0_24px_50px_-24px_rgba(0,0,0,0.35)]">
                  <span className="absolute left-3 top-3 rounded-full px-3 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-white" style={{ background: c.accent }}>
                    {c.category}
                  </span>
                  <Flatlay c={c} />
                </div>
                <div className="mt-3 flex items-baseline justify-between px-1">
                  <span className="font-display text-lg font-black text-ink">{c.name}</span>
                  <span className="text-xs text-smoke">${outfitTotal(c)}</span>
                </div>
                <p className="px-1 text-xs text-smoke">{c.alias}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Moodboard ---------------- */
export function Moodboard() {
  const tiles: ({ kind: "v"; src: string } | { kind: "i"; i: number })[] = [
    { kind: "v", src: VIDEOS[0].src }, { kind: "i", i: 0 }, { kind: "v", src: VIDEOS[1].src },
    { kind: "i", i: 1 }, { kind: "v", src: VIDEOS[2].src }, { kind: "i", i: 2 },
    { kind: "v", src: VIDEOS[3].src }, { kind: "i", i: 3 }, { kind: "v", src: VIDEOS[4].src }, { kind: "i", i: 4 },
  ];
  return (
    <section id="moodboard" className="scroll-mt-20 bg-ink py-16 text-ivory md:py-28 xl:py-40">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-5 md:px-8 lg:px-[6vw]">
        <p className="text-[10px] uppercase tracking-[0.4em] text-ivory/50">04 — Moodboard</p>
        <h2 className="fluid-h2 text-balance font-display mt-2 font-black">Frames & fabric</h2>
        <div className="mt-12 columns-2 gap-4 md:columns-3 lg:columns-4 [&>*]:mb-4">
          {tiles.map((t, i) =>
            t.kind === "v" ? (
              <video key={i} src={t.src} muted loop autoPlay playsInline className="w-full rounded-xl object-cover" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={CHARACTERS[t.i].image} alt="" loading="lazy" className="w-full rounded-xl object-cover" />
            ),
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Campaign finale ---------------- */
export function Finale() {
  const { selectCharacter } = useStore();
  return (
    <section className="relative scroll-mt-20 overflow-hidden bg-ivory py-16 md:py-28 xl:py-40">
      <div className="mx-auto w-full max-w-[1440px] px-4 text-center sm:px-5 md:px-8 lg:px-[6vw]">
        <p className="text-[10px] uppercase tracking-[0.4em] text-smoke">05 — Campaign</p>
        <h2 className="font-display mt-4 text-[clamp(3rem,10vw,8rem)] font-black leading-[0.95] tracking-tight text-ink text-balance">
          WEAR THE<br /><span className="text-transparent" style={{ WebkitTextStroke: "1.5px #141310" }}>SCENE</span>
        </h2>
        <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-smoke">
          Five muses. Five looks. One wardrobe that behaves like a storyboard.
          Pick a character, shop the fit, return to the circle.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {CHARACTERS.map((c, i) => (
            <button
              key={c.id}
              onClick={() => { selectCharacter(i); window.scrollTo({ top: 0 }); }}
              className="flex items-center gap-2 rounded-full border border-ink/20 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.25em] text-ink transition hover:text-white"
              onMouseEnter={(e) => (e.currentTarget.style.background = c.accent)}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: c.accent }} />
              {c.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Footer ---------------- */
export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-footer-word]", { yPercent: 40, opacity: 0 }, {
        yPercent: 0, opacity: 1, duration: 1.2, ease: "power4.out",
        scrollTrigger: { trigger: ref.current, start: "top 80%", once: true },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <footer ref={ref} className="relative scroll-mt-20 overflow-hidden bg-ink pb-10 pt-16 text-ivory md:pt-24">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-5 md:px-8 lg:px-[6vw]">
        <div className="grid gap-12 md:grid-cols-3">
          <div>
            <p className="font-display text-2xl font-black tracking-[0.3em]">ANIMODE</p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ivory/60">
              An interactive anime fashion atelier. Concept storefront — generated with Next.js, GSAP and Lenis.
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-ivory/50">Navigate</p>
            <div className="mt-4 flex flex-col gap-2">
              {[["Story", "story"], ["Runway", "runway"], ["Collection", "collection"], ["Moodboard", "moodboard"]].map(([l, id]) => (
                <button
                  key={id}
                  onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })}
                  className="w-fit text-sm text-ivory/70 transition hover:text-ivory"
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-ivory/50">Dispatch</p>
            {done ? (
              <p className="mt-4 text-sm text-ivory/80">You're on the list. See you at the next show.</p>
            ) : (
              <form
                className="mt-4 flex overflow-hidden rounded-full border border-ivory/25"
                onSubmit={(e) => { e.preventDefault(); if (email) setDone(true); }}
              >
                <input
                  type="email"
                  required
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full bg-transparent px-5 py-3.5 text-sm text-ivory placeholder:text-ivory/40 focus:outline-none"
                />
                <button className="shrink-0 bg-ivory px-6 text-[10px] font-bold uppercase tracking-[0.25em] text-ink transition hover:bg-white">
                  Join
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="pointer-events-none mt-16 select-none overflow-hidden">
          <p data-footer-word className="font-display whitespace-nowrap text-center text-[18.5vw] font-black leading-[0.8] tracking-tighter text-ivory/[0.07]">
            ANIMODE
          </p>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-ivory/15 pt-6 text-[10px] uppercase tracking-[0.3em] text-ivory/40 md:flex-row">
          <span>© 2026 ANIMODE Atelier</span>
          <span>Concept experience — assets supplied locally · Higgsfield generation unavailable (0 credits)</span>
        </div>
      </div>
    </footer>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { CHARACTERS } from "@/lib/data";
import { useStore } from "@/lib/store";

gsap.registerPlugin(Draggable);

const N = CHARACTERS.length;
const STEP = 360 / N;
let justDraggedUntil = 0;

/** Card media: pose video over the character still; falls back to the image. */
function CharMedia({ id, image, video, alt }: { id: string; image: string; video: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-ink/10 bg-white/60">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt={alt} className="absolute inset-0 h-full w-full object-cover object-top" draggable={false} />
      {!failed && (
        <video
          key={id}
          src={video}
          poster={image}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
      )}
    </div>
  );
}

export default function HeroStage() {
  const { phase, selected, reducedMotion, selectCharacter, setPhase, setIntroDone, introDone } = useStore();
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const innerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nameRefs = useRef<(HTMLDivElement | null)[]>([]);
  const angleRef = useRef(0);
  const angleProxy = useRef({ angle: 0 });
  const dragging = useRef(false);
  const movedRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [frontIdx, setFrontIdx] = useState(0);
  const frontIdxRef = useRef(0);

  useEffect(() => {
    CHARACTERS.forEach((c) => {
      const im = new window.Image();
      im.src = c.image;
    });
  }, []);

  // Ellipse layout ticker — outer buttons only
  useEffect(() => {
    if (phase === "focus") return;
    const stage = stageRef.current;
    if (!stage) return;

    const rx = () => Math.min(window.innerWidth * 0.36, 460);
    const ry = () => Math.min(window.innerHeight * 0.24, 240);

    const render = () => {
      // idle auto-rotation: slow continuous spin, paused while dragging or animating
      if (
        phase === "circle" &&
        !dragging.current &&
        !reducedMotion &&
        introDone &&
        !gsap.isTweening(angleProxy.current)
      ) {
        angleProxy.current.angle += 0.14;
      }
      const a = (angleRef.current * Math.PI) / 180;
      const R = rx();
      const Y = ry();
      const baseY = stage.clientHeight * 0.34;
      let best = 0;
      let bestDepth = -1;
      for (let i = 0; i < N; i++) {
        const th = a + (i * STEP * Math.PI) / 180;
        const x = Math.cos(th) * R;
        const y = Math.sin(th) * Y;
        const depth = (Math.sin(th) + 1) / 2;
        if (depth > bestDepth) { bestDepth = depth; best = i; }
        const scale = 0.5 + 0.5 * depth;
        const el = cardRefs.current[i];
        const sh = shadowRefs.current[i];
        const nm = nameRefs.current[i];
        const ch = el ? el.offsetHeight : 280;
        if (el) {
          el.style.transform = `translate(-50%,-100%) translate(${x}px, ${baseY + y}px) scale(${scale})`;
          el.style.zIndex = String(Math.round(depth * 100));
          el.style.opacity = introDone ? String(0.35 + 0.65 * depth) : "1";
        }
        if (sh) {
          sh.style.transform = `translate(-50%,-50%) translate(${x}px, ${baseY + y + ch * scale * 0.96}px) scaleX(${0.4 + 0.6 * depth})`;
          sh.style.opacity = String(0.12 + 0.3 * depth);
          sh.style.zIndex = String(Math.round(depth * 100) - 1);
        }
        if (nm) {
          nm.style.transform = `translate(-50%,0) translate(${x}px, ${baseY + y + ch * scale + 10}px)`;
          nm.style.opacity = String(depth > 0.78 && introDone ? 1 : 0);
        }
      }
      if (best !== frontIdxRef.current) {
        frontIdxRef.current = best;
        setFrontIdx(best);
      }
    };

    render();
    const tick = gsap.ticker.add(render);
    const onResize = () => render();
    window.addEventListener("resize", onResize);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", onResize);
    };
  }, [phase, introDone, reducedMotion]);

  // sync tween proxy → angle ref
  useEffect(() => {
    const sync = () => {
      if (!dragging.current) angleRef.current = angleProxy.current.angle;
    };
    const tick = gsap.ticker.add(sync);
    return () => gsap.ticker.remove(tick);
  }, []);

  const tweenAngle = (target: number, duration = 0.8) => {
    if (reducedMotion) {
      angleRef.current = target;
      angleProxy.current.angle = target;
      return;
    }
    gsap.to(angleProxy.current, { angle: target, duration, ease: "power3.inOut", overwrite: "auto" });
  };

  const snapTo = (velocity = 0) => {
    const cur = angleRef.current;
    let target = Math.round(cur / STEP) * STEP;
    if (Math.abs(velocity) > 400) target += Math.sign(velocity) * STEP;
    tweenAngle(target, Math.min(1.0, Math.max(0.3, Math.abs(target - cur) / 700)));
  };

  const rotateBy = (dir: 1 | -1) => tweenAngle(angleRef.current + dir * STEP, 0.7);

  // on return from focus, bring selected char to front
  useEffect(() => {
    if (phase !== "circle") return;
    const target = 90 - selected * STEP;
    const cur = angleRef.current;
    let t = target;
    while (t < cur - 180) t += 360;
    while (t > cur + 180) t -= 360;
    tweenAngle(t, 1.0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // keyboard
  useEffect(() => {
    if (phase !== "circle" && phase !== "intro") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") { e.preventDefault(); rotateBy(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); rotateBy(-1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, reducedMotion]);

  // Draggable infinite rotation
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || phase !== "circle") return;

    const drag = Draggable.create(stage, {
      type: "x",
      allowEventDefault: true,
      minimumMovement: 3,
      cursor: "grab",
      activeCursor: "grabbing",
      onPress() {
        dragging.current = true;
        movedRef.current = false;
        gsap.killTweensOf(angleProxy.current);
      },
      onDrag() {
        movedRef.current = true;
        const dx = this.deltaX as number;
        angleRef.current += dx * 0.35;
        angleProxy.current.angle = angleRef.current;
        this.x = 0;
        this.y = 0;
      },
      onRelease() {
        dragging.current = false;
        if (!movedRef.current) return; // plain click — let the card handle it
        justDraggedUntil = Date.now() + 300;
        const v = (this as unknown as { getVelocity?: () => number }).getVelocity?.() ?? 0;
        snapTo(v);
      },
    })[0];

    return () => { drag.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, reducedMotion]);

  // Intro: wordmark letters + characters assemble into ellipse
  useEffect(() => {
    if (phase !== "intro") return;

    if (reducedMotion) {
      gsap.set("[data-intro-letter]", { opacity: 1, yPercent: 0 });
      setReady(true);
      setIntroDone();
      setPhase("circle");
      return;
    }

    const letters = gsap.utils.toArray<HTMLElement>("[data-intro-letter]");
    const inners = innerRefs.current.filter(Boolean) as HTMLDivElement[];

    inners.forEach((c, i) => {
      gsap.set(c, {
        x: (i - 2) * 200 + (i % 2 ? 80 : -80),
        y: i % 2 ? -180 : 160,
        scale: 0.5,
        opacity: 0,
        rotation: (i - 2) * 10,
      });
    });

    const tl = gsap.timeline({
      onComplete: () => {
        setReady(true);
        setIntroDone();
        setPhase("circle");
      },
    });

    tl.fromTo(
      letters,
      { yPercent: 120, opacity: 0, rotate: 5 },
      { yPercent: 0, opacity: 1, rotate: 0, duration: 0.9, stagger: 0.07, ease: "power4.out" },
    )
      .fromTo("[data-intro-sub]", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, "-=0.4")
      .to(
        inners,
        {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          rotation: 0,
          duration: 1.15,
          stagger: 0.09,
          ease: "power3.inOut",
        },
        "-=0.6",
      );

    return () => { tl.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, reducedMotion]);

  const handleSelect = (i: number) => {
    if (Date.now() < justDraggedUntil) return;
    selectCharacter(i);
  };

  return (
    <div className="safe-pb relative h-svh-fallback min-h-[560px] w-full overflow-hidden bg-ivory">
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(60% 50% at 50% 62%, rgba(0,0,0,0.05), transparent 70%)" }}
      />

      {phase === "intro" && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-ivory">
          <h1 className="font-display flex overflow-hidden text-[13vw] font-black leading-[0.9] tracking-tight text-ink md:text-[9vw]">
            {"ANIMODE".split("").map((ch, i) => (
              <span key={i} data-intro-letter className="inline-block will-change-transform">
                {ch}
              </span>
            ))}
          </h1>
          <p data-intro-sub className="mt-4 text-xs uppercase tracking-[0.4em] text-smoke opacity-0">
            Interactive anime fashion atelier
          </p>
        </div>
      )}

      <div className="pointer-events-none absolute left-1/2 top-[76px] z-10 -translate-x-1/2 md:top-[88px] xl:top-[96px]">
        <span className="font-display text-sm font-bold tracking-[0.5em] text-ink">ANIMODE</span>
      </div>

      <div
        ref={stageRef}
        className="absolute inset-0 z-10 cursor-grab touch-pan-y select-none active:cursor-grabbing"
        style={{ perspective: "1200px" }}
        role="group"
        aria-label="Character circle — drag, swipe or use arrow keys"
      >
        {CHARACTERS.map((c, i) => (
          <React.Fragment key={c.id}>
            <div
              ref={(el) => { shadowRefs.current[i] = el; }}
              className="pointer-events-none absolute left-1/2 top-0 h-10 w-44 rounded-[50%] bg-ink/25 blur-md"
              style={{ opacity: 0 }}
            />
            <button
              ref={(el) => { cardRefs.current[i] = el; }}
              data-char
              onClick={() => handleSelect(i)}
              aria-label={`Select ${c.name} — ${c.alias}`}
              className="absolute left-1/2 top-0 h-44 w-28 cursor-pointer sm:h-56 sm:w-36 md:h-72 md:w-44"
              style={{ opacity: 0, transform: "translate(-50%,-100%)" }}
            >
              <div
                ref={(el) => { innerRefs.current[i] = el; }}
                data-char-card
                className="h-full w-full"
                style={{ boxShadow: `0 20px 50px -20px ${c.accent}55` }}
              >
                <CharMedia id={c.id} image={c.image} video={c.poseVideo} alt={c.name} />
              </div>
            </button>
            <div
              ref={(el) => { nameRefs.current[i] = el; }}
              className="pointer-events-none absolute left-1/2 top-0 z-20 -translate-x-1/2 text-center"
              style={{ opacity: 0 }}
            >
              <span className="font-display text-lg font-black tracking-widest text-ink">{c.name}</span>
            </div>
          </React.Fragment>
        ))}
      </div>

      {(phase === "circle" || phase === "intro") && (
        <div className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between px-4 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:px-5 md:px-10 md:pb-6">
          <div className="max-w-[220px]">
            <p className="text-[10px] uppercase tracking-[0.35em] text-smoke">Now viewing</p>
            <p className="font-display text-2xl font-black text-ink md:text-3xl">{CHARACTERS[frontIdx].name}</p>
            <p className="mt-1 text-xs text-smoke">{CHARACTERS[frontIdx].alias}</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => rotateBy(-1)}
              aria-label="Previous character"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 bg-white/70 text-ink backdrop-blur transition hover:bg-ink hover:text-ivory"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
            <div className="hidden gap-1.5 sm:flex">
              {CHARACTERS.map((_, i) => (
                <span key={i} className={`h-1.5 rounded-full transition-all ${i === frontIdx ? "w-6 bg-ink" : "w-1.5 bg-ink/25"}`} />
              ))}
            </div>
            <button
              onClick={() => rotateBy(1)}
              aria-label="Next character"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 bg-white/70 text-ink backdrop-blur transition hover:bg-ink hover:text-ivory"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>

          <p className="hidden max-w-[220px] text-right text-[10px] uppercase leading-relaxed tracking-[0.3em] text-smoke md:block">
            Drag · Swipe · Arrow keys
            <br />
            Click a look to enter
          </p>
        </div>
      )}

      {ready && phase === "circle" && (
        <div className="absolute bottom-24 left-1/2 z-20 -translate-x-1/2">
          <button
            onClick={() => selectCharacter(frontIdx)}
            className="rounded-full bg-ink px-8 py-3.5 text-xs font-bold uppercase tracking-[0.3em] text-ivory shadow-xl transition-transform hover:scale-105"
          >
            Enter the look
          </button>
        </div>
      )}
    </div>
  );
}

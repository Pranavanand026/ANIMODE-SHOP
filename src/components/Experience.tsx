"use client";

import React, { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import HeroStage from "./HeroStage";
import Selection from "./Selection";
import { BrandStory, Runway, Collection, Moodboard, Finale, Footer } from "./Sections";
import { useStore } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger);

export default function Experience() {
  const { phase, reducedMotion } = useStore();

  // Lenis smooth scroll on fine-pointer devices only; touch keeps native scrolling.
  useEffect(() => {
    if (reducedMotion) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [reducedMotion]);

  // Pause videos that scroll out of view; resume when visible again.
  useEffect(() => {
    const videos = Array.from(document.querySelectorAll("video"));
    if (videos.length === 0 || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          const v = en.target as HTMLVideoElement;
          if (en.isIntersecting) {
            const p = v.play();
            if (p) p.catch(() => {});
          } else {
            v.pause();
          }
        });
      },
      { threshold: 0.05 },
    );
    videos.forEach((v) => io.observe(v));
    return () => io.disconnect();
  }, [phase]);

  // Recalc ScrollTrigger after images/fonts settle and on resize
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 600);
    window.addEventListener("load", () => ScrollTrigger.refresh());
    return () => clearTimeout(t);
  }, []);

  return (
    <main>
      <div className="relative">
        <HeroStage />
        {phase === "focus" && <Selection />}
      </div>
      <BrandStory />
      <Runway />
      <Collection />
      <Moodboard />
      <Finale />
      <Footer />
    </main>
  );
}

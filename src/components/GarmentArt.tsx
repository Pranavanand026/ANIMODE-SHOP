import React from "react";
import { GarmentType } from "@/lib/data";

/** Minimal line-art garment illustrations, drawn in `currentColor`. */
export default function GarmentArt({ type, className = "" }: { type: GarmentType; className?: string }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      {type === "coat" && (
        <g {...common}>
          <path d="M22 8 L32 14 L42 8 L52 14 L50 30 L46 28 L46 56 L18 56 L18 28 L14 30 L12 14 Z" />
          <path d="M32 14 L32 56" />
          <path d="M24 8 L28 12 M40 8 L36 12" />
          <circle cx="32" cy="34" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="32" cy="42" r="1.4" fill="currentColor" stroke="none" />
        </g>
      )}
      {type === "shirt" && (
        <g {...common}>
          <path d="M24 10 L18 16 L14 30 L20 33 L22 26 L22 54 L42 54 L42 26 L44 33 L50 30 L46 16 L40 10 L36 15 L32 12 L28 15 Z" />
          <path d="M32 12 L32 54" />
          <path d="M27 16 L32 20 L37 16" />
        </g>
      )}
      {type === "trousers" && (
        <g {...common}>
          <path d="M22 8 L42 8 L44 56 L36 56 L33 26 L31 26 L28 56 L20 56 Z" />
          <path d="M22 8 L24 14 M42 8 L40 14" />
          <path d="M26 20 L38 20" />
        </g>
      )}
      {type === "shoes" && (
        <g {...common}>
          <path d="M10 44 C10 38 16 36 22 36 L34 36 C42 36 48 40 50 44 L50 48 L10 48 Z" />
          <path d="M14 40 C18 38 24 37 30 37" />
          <path d="M44 36 L48 30 L52 32 L50 38" />
          <path d="M10 48 L50 48" />
        </g>
      )}
      {type === "accessory" && (
        <g {...common}>
          <rect x="14" y="22" width="36" height="26" rx="6" />
          <path d="M14 30 L50 30" />
          <path d="M26 22 L26 18 Q32 12 38 18 L38 22" />
          <circle cx="32" cy="35" r="4" />
        </g>
      )}
    </svg>
  );
}

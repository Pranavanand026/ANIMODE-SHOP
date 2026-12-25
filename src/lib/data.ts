export type GarmentType = "coat" | "shirt" | "trousers" | "shoes" | "accessory";

export interface Garment {
  id: string;
  type: GarmentType;
  name: string;
  price: number;
  accent: string;
  blurb: string;
  /** normalized hotspot anchor on the character figure (0-1) */
  hotspot: { x: number; y: number };
}

export interface Character {
  id: string;
  name: string;
  alias: string;
  tagline: string;
  image: string;
  poseVideo: string;
  accent: string;
  accentSoft: string;
  category: string;
  collection: string;
  garments: Garment[];
}

export const GARMENT_LABELS: Record<GarmentType, string> = {
  coat: "Coat",
  shirt: "Shirt",
  trousers: "Trousers",
  shoes: "Shoes",
  accessory: "Accessory",
};

const mk = (
  cid: string,
  type: GarmentType,
  name: string,
  price: number,
  accent: string,
  blurb: string,
  hotspot: { x: number; y: number },
): Garment => ({ id: `${cid}-${type}`, type, name, price, accent, blurb, hotspot });

export const CHARACTERS: Character[] = [
  {
    id: "kaede",
    name: "KAEDE",
    alias: "The Ivory Architect",
    tagline: "Structured ivory layers cut like blueprint lines.",
    image: "/assets/images/ch-kaede.png",
    poseVideo: "/assets/videos/v1.mp4",
    accent: "#C4502E",
    accentSoft: "#F3DDD2",
    category: "Outerwear",
    collection: "Archive 01 — Structure",
    garments: [
      mk("kaede", "coat", "Ivory Trench Coat", 480, "#C4502E", "Double-faced wool trench with sculpted shoulder line.", { x: 0.5, y: 0.3 }),
      mk("kaede", "shirt", "Washed Poplin Shirt", 120, "#C4502E", "Crisp ivory poplin, corozo buttons.", { x: 0.5, y: 0.48 }),
      mk("kaede", "trousers", "Pleated Wide Trousers", 210, "#C4502E", "High-rise pleats, fluid drape.", { x: 0.5, y: 0.68 }),
      mk("kaede", "shoes", "Loafer Boots", 260, "#C4502E", "Burnished calf leather, stacked sole.", { x: 0.42, y: 0.9 }),
      mk("kaede", "accessory", "Brushed Steel Tote", 190, "#C4502E", "Architectural tote in gunmetal.", { x: 0.68, y: 0.55 }),
    ],
  },
  {
    id: "ren",
    name: "REN",
    alias: "The Midnight Courier",
    tagline: "Black techwear with signal-orange accents.",
    image: "/assets/images/ch-ren.png",
    poseVideo: "/assets/videos/v2.mp4",
    accent: "#E8590C",
    accentSoft: "#FBE3D3",
    category: "Street",
    collection: "Archive 02 — Motion",
    garments: [
      mk("ren", "coat", "Aero Shell Jacket", 540, "#E8590C", "Water-repellent shell, magnetic closures.", { x: 0.5, y: 0.3 }),
      mk("ren", "shirt", "Mesh Layer Tee", 90, "#E8590C", "Breathable mesh with reflective print.", { x: 0.5, y: 0.48 }),
      mk("ren", "trousers", "Cargo Cargo Pants", 230, "#E8590C", "Six-pocket ripstop cargo silhouette.", { x: 0.5, y: 0.68 }),
      mk("ren", "shoes", "Runner High-Tops", 280, "#E8590C", "Cushioned sole, taped seams.", { x: 0.42, y: 0.9 }),
      mk("ren", "accessory", "Modular Harness", 160, "#E8590C", "Webbing harness with utility pouches.", { x: 0.66, y: 0.55 }),
    ],
  },
  {
    id: "mio",
    name: "MIO",
    alias: "The Pastel Dreamer",
    tagline: "Lavender softness with chrome details.",
    image: "/assets/images/ch-mio.png",
    poseVideo: "/assets/videos/v3.mp4",
    accent: "#7C5CFC",
    accentSoft: "#E4DEFF",
    category: "Editorial",
    collection: "Archive 03 — Soft Signal",
    garments: [
      mk("mio", "coat", "Cloud Bomber", 420, "#7C5CFC", "Iridescent satin bomber, oversized fit.", { x: 0.5, y: 0.3 }),
      mk("mio", "shirt", "Ruffle Blouse", 140, "#7C5CFC", "Lavender silk with tiered ruffles.", { x: 0.5, y: 0.48 }),
      mk("mio", "trousers", "Bias Skirt-Trousers", 200, "#7C5CFC", "Skirt front, trouser back.", { x: 0.5, y: 0.68 }),
      mk("mio", "shoes", "Mary Jane Platforms", 240, "#7C5CFC", "Glossy patent with 4cm platform.", { x: 0.42, y: 0.9 }),
      mk("mio", "accessory", "Star Charm Bag", 170, "#7C5CFC", "Mini bag with chrome star clasp.", { x: 0.68, y: 0.55 }),
    ],
  },
  {
    id: "sora",
    name: "SORA",
    alias: "The Greenroom Poet",
    tagline: "Olive utility softened by raw silk.",
    image: "/assets/images/ch-sora.png",
    poseVideo: "/assets/videos/v4.mp4",
    accent: "#4F7A4F",
    accentSoft: "#DCE8DA",
    category: "Outerwear",
    collection: "Archive 01 — Structure",
    garments: [
      mk("sora", "coat", "Field Overcoat", 460, "#4F7A4F", "Brushed cotton field coat, corozo buttons.", { x: 0.5, y: 0.3 }),
      mk("sora", "shirt", "Raw Silk Shirt", 150, "#4F7A4F", "Undyed silk, relaxed collar.", { x: 0.5, y: 0.48 }),
      mk("sora", "trousers", "Drawstring Trousers", 190, "#4F7A4F", "Pleated front, ankle length.", { x: 0.5, y: 0.68 }),
      mk("sora", "shoes", "Desert Boots", 250, "#4F7A4F", "Suede desert boot, crepe sole.", { x: 0.42, y: 0.9 }),
      mk("sora", "accessory", "Canvas Field Bag", 140, "#4F7A4F", "Waxed canvas with leather trim.", { x: 0.68, y: 0.55 }),
    ],
  },
  {
    id: "hina",
    name: "HINA",
    alias: "The Amber Signal",
    tagline: "Honey tones, chrome hardware, quiet drama.",
    image: "/assets/images/ch-hina.png",
    poseVideo: "/assets/videos/v5.mp4",
    accent: "#D98E04",
    accentSoft: "#F9E7C4",
    category: "Editorial",
    collection: "Archive 03 — Soft Signal",
    garments: [
      mk("hina", "coat", "Sculpted Wool Coat", 520, "#D98E04", "Oversized wool coat, sculpted waist seam.", { x: 0.5, y: 0.3 }),
      mk("hina", "shirt", "Satin Camp Shirt", 130, "#D98E04", "Amber satin with camp collar.", { x: 0.5, y: 0.48 }),
      mk("hina", "trousers", "Kick Flare Trousers", 220, "#D98E04", "High-rise flare, hidden zip.", { x: 0.5, y: 0.68 }),
      mk("hina", "shoes", "Sculpted Heels", 300, "#D98E04", "Architectural heel, matte finish.", { x: 0.42, y: 0.9 }),
      mk("hina", "accessory", "Chrome Belt Bag", 180, "#D98E04", "Polished chrome buckle, mini silhouette.", { x: 0.68, y: 0.55 }),
    ],
  },
];

export const CATEGORIES = ["All", "Outerwear", "Street", "Editorial"];

export const VIDEOS = [
  { id: "v1", src: "/assets/videos/v1.mp4" },
  { id: "v2", src: "/assets/videos/v2.mp4" },
  { id: "v3", src: "/assets/videos/v3.mp4" },
  { id: "v4", src: "/assets/videos/v4.mp4" },
  { id: "v5", src: "/assets/videos/v5.mp4" },
];

export const outfitTotal = (c: Character) => c.garments.reduce((s, g) => s + g.price, 0);

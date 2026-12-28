import * as React from "react";
import {
  Bed,
  Broadcast,
  Camera,
  CarProfile,
  Champagne,
  Confetti,
  Couch,
  Diamond,
  Dress,
  Flower,
  FlowerTulip,
  HairDryer,
  Notebook,
  PaintBrush,
  Scroll,
  SunHorizon,
  VideoCamera,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import { LaceEdge } from "@/components/ui/lace-edge";
import { cn } from "@/lib/cn";

const CATEGORY_ICONS: Record<string, Icon> = {
  venues: Champagne,
  "wedding-planner": Notebook,
  photographer: Camera,
  videographer: VideoCamera,
  "media-coverage": Broadcast,
  "makeup-artist": PaintBrush,
  "hair-artist": HairDryer,
  mazoon: Scroll,
  hotels: Bed,
  "photo-session-locations": SunHorizon,
  atelier: Dress,
  decorations: Couch,
  "dress-accessories": Diamond,
  flowers: FlowerTulip,
  "wedding-car": CarProfile,
  dj: Confetti,
};

const TONES = 5;
const LAYOUTS = [
  { name: "items-end justify-start text-start", icon: "-top-[8%] -left-[6%] h-[82%] -rotate-6", lace: false },
  { name: "items-start justify-start pt-16 text-start", icon: "-bottom-[14%] -left-[4%] h-[92%] rotate-6", lace: false },
  { name: "items-center justify-start text-start", icon: "bottom-[8%] left-[13%] h-[52%]", lace: true },
] as const;

function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) h = Math.imul(h ^ value.charCodeAt(i), 16777619);
  return h >>> 0;
}

export interface ProviderCoverProps {
  slug: string;
  name: string;
  categorySlug?: string | null;
  /** Position in a short list, so neighbours never share a colour or layout */
  index?: number;
}

/**
 * Stand-in for a provider with no cover photo: their name set like a printed
 * card. The trade picks the drawing; colour and layout come from the list
 * position when given, otherwise from the provider's slug.
 */
export function ProviderCover({ slug, name, categorySlug, index }: ProviderCoverProps) {
  const h = hash(slug);
  const tone = (index ?? h) % TONES;
  const layout =
    LAYOUTS[(index !== undefined ? index + Math.floor(index / 3) : Math.floor(h / TONES)) % LAYOUTS.length];
  const Drawing = (categorySlug && CATEGORY_ICONS[categorySlug]) || Flower;

  return (
    <div
      aria-hidden="true"
      className={cn("provider-cover absolute inset-0 flex select-none overflow-hidden p-6", `cover-tone-${tone}`, layout.name)}
    >
      {layout.lace && <LaceEdge className="absolute inset-y-0 left-0 text-surface-raised" />}
      <Drawing weight="fill" className={cn("provider-cover-drawing absolute aspect-square w-auto", layout.icon)} />
      <span className="relative line-clamp-3 max-w-[62%] font-invite text-[2rem] font-bold leading-snug">
        {name}
      </span>
    </div>
  );
}

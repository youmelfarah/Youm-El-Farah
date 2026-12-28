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
  { icon: "h-[68%] -rotate-6", lace: false },
  { icon: "h-[68%] rotate-6", lace: false },
  { icon: "h-[56%]", lace: true },
] as const;

function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) h = Math.imul(h ^ value.charCodeAt(i), 16777619);
  return h >>> 0;
}

export interface ProviderCoverProps {
  slug: string;
  categorySlug?: string | null;
  /** Position in a short list, so neighbours never share a colour or layout */
  index?: number;
}

/**
 * Stand-in for a provider with no cover photo: a drawing of their trade on a
 * flat tint (the card prints the name underneath). The category picks the drawing; colour and layout come from the list
 * position when given, otherwise from the provider's slug.
 */
export function ProviderCover({ slug, categorySlug, index }: ProviderCoverProps) {
  const h = hash(slug);
  const tone = (index ?? h) % TONES;
  const layout =
    LAYOUTS[(index !== undefined ? index + Math.floor(index / 3) : Math.floor(h / TONES)) % LAYOUTS.length];
  const Drawing = (categorySlug && CATEGORY_ICONS[categorySlug]) || Flower;

  return (
    <div
      aria-hidden="true"
      className={cn("provider-cover absolute inset-0 flex select-none items-center justify-center overflow-hidden", `cover-tone-${tone}`)}
    >
      {layout.lace && <LaceEdge className="absolute inset-y-0 left-0 text-[color:var(--cover-lace)]" />}
      <Drawing weight="fill" className={cn("provider-cover-drawing relative aspect-square w-auto", layout.icon)} />
    </div>
  );
}

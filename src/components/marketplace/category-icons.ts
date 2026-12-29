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
  FlowerTulip,
  HairDryer,
  Notebook,
  PaintBrush,
  Scroll,
  SunHorizon,
  VideoCamera,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";

/** One drawing per category, shared by the category index and the photo-less covers. */
export const CATEGORY_ICONS: Record<string, Icon> = {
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

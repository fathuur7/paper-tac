import type { MarkPackMeta, SurfaceMoodMeta, UserPreferences } from "@/types/theme";

export const MARK_PACKS: readonly MarkPackMeta[] = [
  {
    id: "classic",
    name: "Classic",
    summary: "Bold rounded cross and ring marks.",
    p1Label: "Cross",
    p2Label: "Ring",
  },
  {
    id: "geometric",
    name: "Geometric",
    summary: "Cut-paper diamond against a clean hexagon.",
    p1Label: "Diamond",
    p2Label: "Hex",
  },
  {
    id: "celestial",
    name: "Celestial",
    summary: "Four-point starburst facing a crescent arc.",
    p1Label: "Star",
    p2Label: "Moon",
  },
] as const;

export const SURFACE_MOODS: readonly SurfaceMoodMeta[] = [
  {
    id: "cream",
    name: "Cream Stock",
    summary: "Warm grained paper with blue-black ink.",
  },
  {
    id: "kraft",
    name: "Kraft Desk",
    summary: "Heavier oat-sand tray with deeper card edges.",
  },
  {
    id: "ink",
    name: "Ink Night",
    summary: "Deep midnight paper sheet with warm chalk ink.",
  },
] as const;

export const DEFAULT_PREFERENCES: UserPreferences = {
  markPack: "classic",
  surfaceMood: "cream",
  soundEnabled: true,
};

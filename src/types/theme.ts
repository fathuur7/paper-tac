export type MarkPackId = "classic" | "geometric" | "celestial";

export type SurfaceMoodId = "cream" | "kraft" | "ink";

export interface MarkPackMeta {
  readonly id: MarkPackId;
  readonly name: string;
  readonly summary: string;
  readonly p1Label: string;
  readonly p2Label: string;
}

export interface SurfaceMoodMeta {
  readonly id: SurfaceMoodId;
  readonly name: string;
  readonly summary: string;
}

export interface UserPreferences {
  readonly markPack: MarkPackId;
  readonly surfaceMood: SurfaceMoodId;
  readonly soundEnabled: boolean;
}

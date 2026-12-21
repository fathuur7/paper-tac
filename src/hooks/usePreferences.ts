"use client";

import { createContext, useContext } from "react";
import type { MarkPackId, SurfaceMoodId, UserPreferences } from "@/types/theme";

export interface PreferencesContextValue {
  readonly preferences: UserPreferences;
  readonly setMarkPack: (pack: MarkPackId) => void;
  readonly setSurfaceMood: (mood: SurfaceMoodId) => void;
  readonly toggleSound: () => void;
}

export const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within AppProviders");
  }
  return ctx;
}

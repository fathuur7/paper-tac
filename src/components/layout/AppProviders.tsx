"use client";

import { MotionConfig } from "motion/react";
import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { PreferencesContext } from "@/hooks/usePreferences";
import {
  getPreferencesServerSnapshot,
  getPreferencesSnapshot,
  savePreferences,
  subscribePreferences,
} from "@/lib/storage/preferencesStorage";
import type { MarkPackId, SurfaceMoodId } from "@/types/theme";

interface AppProvidersProps {
  readonly children: React.ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const preferences = useSyncExternalStore(
    subscribePreferences,
    getPreferencesSnapshot,
    getPreferencesServerSnapshot,
  );

  useEffect(() => {
    document.documentElement.dataset.surface = preferences.surfaceMood;
  }, [preferences.surfaceMood]);

  const setMarkPack = useCallback((markPack: MarkPackId) => {
    const latest = getPreferencesSnapshot();
    savePreferences({ ...latest, markPack });
  }, []);

  const setSurfaceMood = useCallback((surfaceMood: SurfaceMoodId) => {
    const latest = getPreferencesSnapshot();
    savePreferences({ ...latest, surfaceMood });
  }, []);

  const toggleSound = useCallback(() => {
    const latest = getPreferencesSnapshot();
    savePreferences({ ...latest, soundEnabled: !latest.soundEnabled });
  }, []);

  const value = useMemo(
    () => ({
      preferences,
      setMarkPack,
      setSurfaceMood,
      toggleSound,
    }),
    [preferences, setMarkPack, setSurfaceMood, toggleSound],
  );

  return (
    <MotionConfig reducedMotion="user">
      <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
    </MotionConfig>
  );
}

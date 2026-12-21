import { DEFAULT_PREFERENCES, MARK_PACKS, SURFACE_MOODS } from "@/constants/themes";
import type { MarkPackId, SurfaceMoodId, UserPreferences } from "@/types/theme";

const STORAGE_KEY = "hum_ttt_prefs_v1";
const VALID_PACKS = new Set<string>(MARK_PACKS.map((p) => p.id));
const VALID_MOODS = new Set<string>(SURFACE_MOODS.map((m) => m.id));

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedSnapshot: UserPreferences = DEFAULT_PREFERENCES;

function parsePreferences(raw: string | null): UserPreferences {
  if (!raw) return DEFAULT_PREFERENCES;
  try {
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      markPack:
        typeof parsed.markPack === "string" && VALID_PACKS.has(parsed.markPack)
          ? (parsed.markPack as MarkPackId)
          : DEFAULT_PREFERENCES.markPack,
      surfaceMood:
        typeof parsed.surfaceMood === "string" && VALID_MOODS.has(parsed.surfaceMood)
          ? (parsed.surfaceMood as SurfaceMoodId)
          : DEFAULT_PREFERENCES.surfaceMood,
      soundEnabled:
        typeof parsed.soundEnabled === "boolean"
          ? parsed.soundEnabled
          : DEFAULT_PREFERENCES.soundEnabled,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function getPreferencesServerSnapshot(): UserPreferences {
  return DEFAULT_PREFERENCES;
}

export function getPreferencesSnapshot(): UserPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    cachedSnapshot = parsePreferences(raw);
    return cachedSnapshot;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(prefs);
    cachedRaw = serialized;
    cachedSnapshot = prefs;
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    cachedSnapshot = prefs;
  }
  listeners.forEach((listener) => listener());
}

export function subscribePreferences(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === "undefined") {
    return () => listeners.delete(listener);
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

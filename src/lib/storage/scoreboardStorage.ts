import { createEmptyScores } from "@/lib/game/createInitialState";
import type { ScoreBoard } from "@/types/game";

const STORAGE_KEY = "hum_ttt_scores_v1";
const EMPTY_SCORES: ScoreBoard = createEmptyScores();

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedSnapshot: ScoreBoard = EMPTY_SCORES;

function isValidScore(value: unknown): value is ScoreBoard {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.X === "number" &&
    Number.isInteger(candidate.X) &&
    candidate.X >= 0 &&
    typeof candidate.O === "number" &&
    Number.isInteger(candidate.O) &&
    candidate.O >= 0 &&
    typeof candidate.draws === "number" &&
    Number.isInteger(candidate.draws) &&
    candidate.draws >= 0
  );
}

export function getScoreBoardServerSnapshot(): ScoreBoard {
  return EMPTY_SCORES;
}

export function getScoreBoardSnapshot(): ScoreBoard {
  if (typeof window === "undefined") return EMPTY_SCORES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    if (!raw) {
      cachedSnapshot = EMPTY_SCORES;
      return cachedSnapshot;
    }
    const parsed: unknown = JSON.parse(raw);
    cachedSnapshot = isValidScore(parsed) ? parsed : EMPTY_SCORES;
    return cachedSnapshot;
  } catch {
    return EMPTY_SCORES;
  }
}

export function saveScoreBoard(scores: ScoreBoard): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(scores);
    cachedRaw = serialized;
    cachedSnapshot = scores;
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    cachedSnapshot = scores;
  }
  listeners.forEach((listener) => listener());
}

export function subscribeScoreBoard(listener: () => void): () => void {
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

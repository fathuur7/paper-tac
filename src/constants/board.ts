import type { LineIndex } from "@/types/game";

export const BOARD_CELL_COUNT = 9;

export const WINNING_LINES: readonly (readonly [number, number, number])[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
] as const;

export interface StrikeCoords {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

/**
 * Center coordinates in a 300x300 viewBox aligned to a 3x3 cell grid.
 * Cell centers sit at 50, 150, and 250 on both axes.
 */
export const STRIKE_LINE_COORDS: Record<LineIndex, StrikeCoords> = {
  0: { x1: 24, y1: 50, x2: 276, y2: 50 },
  1: { x1: 24, y1: 150, x2: 276, y2: 150 },
  2: { x1: 24, y1: 250, x2: 276, y2: 250 },
  3: { x1: 50, y1: 24, x2: 50, y2: 276 },
  4: { x1: 150, y1: 24, x2: 150, y2: 276 },
  5: { x1: 250, y1: 24, x2: 250, y2: 276 },
  6: { x1: 28, y1: 28, x2: 272, y2: 272 },
  7: { x1: 272, y1: 28, x2: 28, y2: 272 },
};

export const CELL_LABELS: readonly string[] = [
  "Row 1, Column 1",
  "Row 1, Column 2",
  "Row 1, Column 3",
  "Row 2, Column 1",
  "Row 2, Column 2",
  "Row 2, Column 3",
  "Row 3, Column 1",
  "Row 3, Column 2",
  "Row 3, Column 3",
] as const;

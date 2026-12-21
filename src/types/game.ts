export type Player = "X" | "O";

export type CellValue = Player | null;

export type BoardState = readonly CellValue[];

export type GameMode = "pvp" | "bot";

export type LineIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface WinResult {
  readonly winner: Player | "draw" | null;
  readonly winningLine: readonly [number, number, number] | null;
  readonly lineIndex: LineIndex | null;
}

export interface ScoreBoard {
  readonly X: number;
  readonly O: number;
  readonly draws: number;
}

export interface MoveRecord {
  readonly index: number;
  readonly player: Player;
}

export interface GameState {
  readonly board: BoardState;
  readonly currentPlayer: Player;
  readonly startingPlayer: Player;
  readonly mode: GameMode;
  readonly moves: readonly MoveRecord[];
  readonly result: WinResult;
  readonly isBotThinking: boolean;
}

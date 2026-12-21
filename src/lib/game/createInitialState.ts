import { BOARD_CELL_COUNT } from "@/constants/board";
import type { BoardState, GameMode, GameState, Player, ScoreBoard } from "@/types/game";

export function createEmptyBoard(): BoardState {
  return Array.from({ length: BOARD_CELL_COUNT }, () => null);
}

export function createEmptyScores(): ScoreBoard {
  return { X: 0, O: 0, draws: 0 };
}

export function createInitialGameState(
  mode: GameMode = "pvp",
  startingPlayer: Player = "X",
): GameState {
  return {
    board: createEmptyBoard(),
    currentPlayer: startingPlayer,
    startingPlayer,
    mode,
    moves: [],
    result: {
      winner: null,
      winningLine: null,
      lineIndex: null,
    },
    isBotThinking: false,
  };
}

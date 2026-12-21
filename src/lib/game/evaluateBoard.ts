import { WINNING_LINES } from "@/constants/board";
import type { BoardState, LineIndex, WinResult } from "@/types/game";

export function evaluateBoard(board: BoardState): WinResult {
  for (let i = 0; i < WINNING_LINES.length; i += 1) {
    const line = WINNING_LINES[i];
    const first = board[line[0]];

    if (first !== null && first === board[line[1]] && first === board[line[2]]) {
      return {
        winner: first,
        winningLine: line,
        lineIndex: i as LineIndex,
      };
    }
  }

  const isBoardFull = board.every((cell) => cell !== null);
  if (isBoardFull) {
    return {
      winner: "draw",
      winningLine: null,
      lineIndex: null,
    };
  }

  return {
    winner: null,
    winningLine: null,
    lineIndex: null,
  };
}

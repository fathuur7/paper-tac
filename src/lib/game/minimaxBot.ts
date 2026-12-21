import type { BoardState, CellValue, Player } from "@/types/game";
import { evaluateBoard } from "./evaluateBoard";

function getOpponent(player: Player): Player {
  return player === "X" ? "O" : "X";
}

function minimax(
  board: CellValue[],
  depth: number,
  isMaximizing: boolean,
  botPlayer: Player,
  humanPlayer: Player,
  alpha: number,
  beta: number,
): number {
  const { winner } = evaluateBoard(board);
  if (winner === botPlayer) return 10 - depth;
  if (winner === humanPlayer) return depth - 10;
  if (winner === "draw") return 0;

  if (isMaximizing) {
    let best = -Infinity;
    let nextAlpha = alpha;

    for (let i = 0; i < board.length; i += 1) {
      if (board[i] !== null) continue;
      board[i] = botPlayer;
      const score = minimax(board, depth + 1, false, botPlayer, humanPlayer, nextAlpha, beta);
      board[i] = null;
      best = Math.max(best, score);
      nextAlpha = Math.max(nextAlpha, best);
      if (beta <= nextAlpha) break;
    }
    return best;
  }

  let best = Infinity;
  let nextBeta = beta;

  for (let i = 0; i < board.length; i += 1) {
    if (board[i] !== null) continue;
    board[i] = humanPlayer;
    const score = minimax(board, depth + 1, true, botPlayer, humanPlayer, alpha, nextBeta);
    board[i] = null;
    best = Math.min(best, score);
    nextBeta = Math.min(nextBeta, best);
    if (nextBeta <= alpha) break;
  }
  return best;
}

/**
 * Selects an optimal move for the bot player using alpha-beta Minimax.
 * Returns -1 when no valid moves remain.
 */
export function chooseBestBotMove(board: BoardState, botPlayer: Player): number {
  const mutable: CellValue[] = [...board];
  const emptyCount = mutable.filter((cell) => cell === null).length;

  if (emptyCount === 0) return -1;
  if (emptyCount === 9) return 4;

  const humanPlayer = getOpponent(botPlayer);
  let bestScore = -Infinity;
  let bestMove = -1;

  for (let i = 0; i < mutable.length; i += 1) {
    if (mutable[i] !== null) continue;
    mutable[i] = botPlayer;
    const score = minimax(mutable, 0, false, botPlayer, humanPlayer, -Infinity, Infinity);
    mutable[i] = null;

    if (score > bestScore) {
      bestScore = score;
      bestMove = i;
    }
  }

  return bestMove;
}

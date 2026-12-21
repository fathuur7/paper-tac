import type { GameState, Player, ScoreBoard } from "@/types/game";
import { evaluateBoard } from "./evaluateBoard";

export interface MoveOutcome {
  readonly nextGame: GameState;
  readonly nextScores: ScoreBoard;
  readonly event: "placed" | "win" | "draw" | "ignored";
  readonly actor: Player;
}

export function applyBoardMove(
  current: GameState,
  scores: ScoreBoard,
  index: number,
): MoveOutcome {
  if (
    index < 0 ||
    index >= current.board.length ||
    current.board[index] !== null ||
    current.result.winner !== null
  ) {
    return { nextGame: current, nextScores: scores, event: "ignored", actor: current.currentPlayer };
  }

  const actor = current.currentPlayer;
  const nextBoard = [...current.board];
  nextBoard[index] = actor;

  const nextResult = evaluateBoard(nextBoard);
  const nextPlayer: Player = actor === "X" ? "O" : "X";
  const nextBotThinking =
    current.mode === "bot" && nextResult.winner === null && nextPlayer === "O";

  let nextScores = scores;
  let event: MoveOutcome["event"] = "placed";

  if (nextResult.winner === "X") {
    nextScores = { ...scores, X: scores.X + 1 };
    event = "win";
  } else if (nextResult.winner === "O") {
    nextScores = { ...scores, O: scores.O + 1 };
    event = "win";
  } else if (nextResult.winner === "draw") {
    nextScores = { ...scores, draws: scores.draws + 1 };
    event = "draw";
  }

  return {
    actor,
    event,
    nextScores,
    nextGame: {
      ...current,
      board: nextBoard,
      currentPlayer: nextPlayer,
      moves: [...current.moves, { index, player: actor }],
      result: nextResult,
      isBotThinking: nextBotThinking,
    },
  };
}

export function revertLastTurn(current: GameState): GameState {
  if (current.moves.length === 0 || current.result.winner !== null || current.isBotThinking) {
    return current;
  }

  const stepsToRevert = current.mode === "bot" && current.moves.length >= 2 ? 2 : 1;
  const nextMoves = current.moves.slice(0, current.moves.length - stepsToRevert);
  const nextBoard = Array.from({ length: 9 }, () => null as Player | null);

  for (const move of nextMoves) {
    nextBoard[move.index] = move.player;
  }

  const nextPlayer: Player = nextMoves.length % 2 === 0 ? "X" : "O";

  return {
    ...current,
    board: nextBoard,
    currentPlayer: nextPlayer,
    moves: nextMoves,
    result: evaluateBoard(nextBoard),
    isBotThinking: false,
  };
}

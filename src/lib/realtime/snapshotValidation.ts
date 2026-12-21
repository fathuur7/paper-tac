import { BOARD_CELL_COUNT } from "@/constants/board";
import { evaluateBoard } from "@/lib/game/evaluateBoard";
import type { CellValue, MoveRecord, Player } from "@/types/game";
import type { OnlineRoomSnapshot } from "@/types/realtime";

export function isPlayer(value: unknown): value is Player {
  return value === "X" || value === "O";
}

export function isNonNegInt(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

export function sanitizeIncomingSnapshot(
  raw: unknown,
  expectedRoomCode: string,
): OnlineRoomSnapshot | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const sc = obj.scores as Record<string, unknown> | null;
  const gm = obj.game as Record<string, unknown> | null;

  if (
    obj.roomCode !== expectedRoomCode ||
    !isNonNegInt(obj.revision) ||
    typeof obj.updatedAt !== "number" ||
    !Number.isFinite(obj.updatedAt) ||
    !sc ||
    typeof sc !== "object" ||
    !isNonNegInt(sc.X) ||
    !isNonNegInt(sc.O) ||
    !isNonNegInt(sc.draws) ||
    !gm ||
    typeof gm !== "object" ||
    !Array.isArray(gm.board) ||
    gm.board.length !== BOARD_CELL_COUNT ||
    !isPlayer(gm.currentPlayer) ||
    !isPlayer(gm.startingPlayer) ||
    !Array.isArray(gm.moves) ||
    gm.moves.length > BOARD_CELL_COUNT
  ) {
    return null;
  }

  const board: CellValue[] = [];
  for (const cell of gm.board) {
    if (cell !== null && !isPlayer(cell)) return null;
    board.push(cell);
  }

  const moves: MoveRecord[] = [];
  for (const mv of gm.moves) {
    if (!mv || typeof mv !== "object") return null;
    const item = mv as Record<string, unknown>;
    if (!isNonNegInt(item.index) || item.index >= BOARD_CELL_COUNT || !isPlayer(item.player)) {
      return null;
    }
    moves.push({ index: item.index, player: item.player });
  }

  return {
    roomCode: expectedRoomCode,
    revision: obj.revision,
    updatedAt: obj.updatedAt,
    scores: { X: sc.X, O: sc.O, draws: sc.draws },
    game: {
      board,
      currentPlayer: gm.currentPlayer,
      startingPlayer: gm.startingPlayer,
      mode: "pvp",
      moves,
      result: evaluateBoard(board),
      isBotThinking: false,
    },
  };
}

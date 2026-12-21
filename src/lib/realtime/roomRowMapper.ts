import { BOARD_CELL_COUNT } from "@/constants/board";
import type { CellValue, LineIndex, MoveRecord, Player, WinResult } from "@/types/game";
import type { OnlineRoomSnapshot, RoomCueKind, RoomRole, RoomVoteFlags } from "@/types/realtime";

const isPlayer = (v: unknown): v is Player => v === "X" || v === "O";
const isNonNegInt = (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= 0;

function parseStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.length > 0);
}

function parseMoves(value: unknown): MoveRecord[] | null {
  if (!Array.isArray(value) || value.length > BOARD_CELL_COUNT) return null;
  const moves: MoveRecord[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") return null;
    const item = raw as Record<string, unknown>;
    if (!isNonNegInt(item.index) || item.index >= BOARD_CELL_COUNT || !isPlayer(item.player)) {
      return null;
    }
    moves.push({ index: item.index, player: item.player });
  }
  return moves;
}

function parseWinResult(
  winner: unknown,
  winningLine: unknown,
  lineIndex: unknown,
): WinResult | null {
  if (winner !== null && winner !== "draw" && !isPlayer(winner)) return null;
  if (winner === null || winner === "draw") {
    return { winner, winningLine: null, lineIndex: null };
  }
  const validLine =
    Array.isArray(winningLine) &&
    winningLine.length === 3 &&
    winningLine.every((n) => isNonNegInt(n) && n < BOARD_CELL_COUNT)
      ? ([winningLine[0], winningLine[1], winningLine[2]] as readonly [number, number, number])
      : null;
  const validIndex =
    isNonNegInt(lineIndex) && lineIndex <= 7 ? (lineIndex as LineIndex) : null;
  return { winner, winningLine: validLine, lineIndex: validIndex };
}

export function mapRoomRowToSnapshot(raw: unknown): OnlineRoomSnapshot | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  if (
    typeof row.room_code !== "string" ||
    typeof row.host_id !== "string" ||
    !row.host_id ||
    (row.guest_id !== null && typeof row.guest_id !== "string") ||
    !Array.isArray(row.board) ||
    row.board.length !== BOARD_CELL_COUNT ||
    !isPlayer(row.current_player) ||
    !isPlayer(row.starting_player) ||
    !isNonNegInt(row.score_x) ||
    !isNonNegInt(row.score_o) ||
    !isNonNegInt(row.score_draws) ||
    !isNonNegInt(row.revision)
  ) {
    return null;
  }

  const board: CellValue[] = [];
  for (const cell of row.board) {
    if (cell !== null && !isPlayer(cell)) return null;
    board.push(cell);
  }

  const moves = parseMoves(row.moves);
  const result = parseWinResult(row.winner, row.winning_line, row.line_index);
  if (!moves || !result) return null;

  const parsedTime = typeof row.updated_at === "string" ? Date.parse(row.updated_at) : NaN;
  return {
    roomCode: row.room_code,
    revision: row.revision,
    hostId: row.host_id,
    guestId: row.guest_id,
    rematchVotes: parseStringArray(row.rematch_votes),
    resetScoreVotes: parseStringArray(row.reset_score_votes),
    updatedAt: Number.isFinite(parsedTime) ? parsedTime : Date.now(),
    scores: { X: row.score_x, O: row.score_o, draws: row.score_draws },
    game: {
      board,
      currentPlayer: row.current_player,
      startingPlayer: row.starting_player,
      mode: "pvp",
      moves,
      result,
      isBotThinking: false,
    },
  };
}

export function deriveAuthoritativeRole(snapshot: OnlineRoomSnapshot, userId: string): RoomRole {
  if (!userId) return "spectator";
  if (userId === snapshot.hostId) return "X";
  if (snapshot.guestId !== null && userId === snapshot.guestId) return "O";
  return "spectator";
}

export function deriveVoteFlags(snapshot: OnlineRoomSnapshot, userId: string): RoomVoteFlags {
  const role = deriveAuthoritativeRole(snapshot, userId);
  if (role === "spectator") {
    return {
      opponentSeated: snapshot.guestId !== null,
      myRematchRequested: false,
      opponentRematchRequested: false,
      myScoreResetRequested: false,
      opponentScoreResetRequested: false,
    };
  }
  const opponentId = role === "X" ? snapshot.guestId : snapshot.hostId;
  return {
    opponentSeated: opponentId !== null,
    myRematchRequested: snapshot.rematchVotes.includes(userId),
    opponentRematchRequested: opponentId !== null && snapshot.rematchVotes.includes(opponentId),
    myScoreResetRequested: snapshot.resetScoreVotes.includes(userId),
    opponentScoreResetRequested:
      opponentId !== null && snapshot.resetScoreVotes.includes(opponentId),
  };
}

export function shouldAcceptSnapshot(
  current: OnlineRoomSnapshot | null,
  incoming: OnlineRoomSnapshot,
): boolean {
  if (!current) return true;
  return incoming.roomCode === current.roomCode && incoming.revision > current.revision;
}

export function canSubmitMoveLocally(
  snapshot: OnlineRoomSnapshot | null,
  userId: string,
  index: number,
): boolean {
  if (!snapshot || snapshot.game.result.winner !== null) return false;
  if (deriveAuthoritativeRole(snapshot, userId) !== snapshot.game.currentPlayer) return false;
  return Number.isInteger(index) && index >= 0 && index < BOARD_CELL_COUNT && snapshot.game.board[index] === null;
}

export function detectSnapshotCue(
  prev: OnlineRoomSnapshot | null,
  next: OnlineRoomSnapshot,
): { readonly event: RoomCueKind; readonly actor?: Player } {
  if (!prev) return { event: "synced" };
  if (next.game.moves.length > prev.game.moves.length) {
    if (next.game.result.winner === "X" || next.game.result.winner === "O") {
      return { event: "win", actor: next.game.result.winner };
    }
    if (next.game.result.winner === "draw") return { event: "draw" };
    const lastMove = next.game.moves[next.game.moves.length - 1];
    return { event: "placed", actor: lastMove?.player };
  }
  const boardReset =
    (prev.game.moves.length > 0 && next.game.moves.length === 0) ||
    (prev.game.startingPlayer !== next.game.startingPlayer && next.game.moves.length === 0);
  const prevTotal = prev.scores.X + prev.scores.O + prev.scores.draws;
  const nextTotal = next.scores.X + next.scores.O + next.scores.draws;
  if (boardReset || (prevTotal > 0 && nextTotal === 0)) {
    return { event: "reset" };
  }
  return { event: "ignored" };
}

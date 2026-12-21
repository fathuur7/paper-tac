import { applyBoardMove } from "@/lib/game/applyMove";
import { createEmptyScores, createInitialGameState } from "@/lib/game/createInitialState";
import { isNonNegInt, isPlayer, sanitizeIncomingSnapshot } from "./snapshotValidation";
import type { Player } from "@/types/game";
import type { OnlineRoomSnapshot, RoomBroadcastEvent, RoomRole } from "@/types/realtime";

export { extractPresencePeers, resolveRoomPresence } from "./roomPresence";
export { sanitizeIncomingSnapshot } from "./snapshotValidation";

export type ProtocolEventKind = "placed" | "win" | "draw" | "reset" | "synced" | "ignored";

export interface OnlineTransitionResult {
  readonly accepted: boolean;
  readonly reason: "ok" | "spectator_forbidden" | "wrong_turn" | "invalid_move";
  readonly event: ProtocolEventKind;
  readonly actor?: Player;
  readonly snapshot: OnlineRoomSnapshot;
}

export interface BroadcastApplyResult {
  readonly accepted: boolean;
  readonly needsSync: boolean;
  readonly shouldReplyWithSync: boolean;
  readonly event: ProtocolEventKind;
  readonly actor?: Player;
  readonly snapshot: OnlineRoomSnapshot;
}

export function getNextStartingPlayer(current: Player): Player {
  return current === "X" ? "O" : "X";
}

export function createInitialRoomSnapshot(
  roomCode: string,
  startingPlayer: Player = "X",
  updatedAt: number = Date.now(),
): OnlineRoomSnapshot {
  return {
    roomCode,
    revision: 0,
    game: createInitialGameState("pvp", startingPlayer),
    scores: createEmptyScores(),
    updatedAt,
  };
}

export function applyOnlineMove(
  snapshot: OnlineRoomSnapshot,
  actorRole: RoomRole,
  index: number,
  updatedAt: number = Date.now(),
): OnlineTransitionResult {
  if (actorRole === "spectator") {
    return { accepted: false, reason: "spectator_forbidden", event: "ignored", snapshot };
  }
  if (actorRole !== snapshot.game.currentPlayer) {
    return { accepted: false, reason: "wrong_turn", event: "ignored", snapshot };
  }
  if (!Number.isInteger(index)) {
    return { accepted: false, reason: "invalid_move", event: "ignored", snapshot };
  }
  const outcome = applyBoardMove(snapshot.game, snapshot.scores, index);
  if (outcome.event === "ignored") {
    return { accepted: false, reason: "invalid_move", event: "ignored", snapshot };
  }
  return {
    accepted: true,
    reason: "ok",
    event: outcome.event,
    actor: outcome.actor,
    snapshot: {
      roomCode: snapshot.roomCode,
      revision: snapshot.revision + 1,
      game: outcome.nextGame,
      scores: outcome.nextScores,
      updatedAt,
    },
  };
}

export function applyOnlineNewGame(
  snapshot: OnlineRoomSnapshot,
  actorRole: RoomRole,
  startingPlayer?: Player,
  updatedAt: number = Date.now(),
): OnlineTransitionResult {
  if (actorRole === "spectator") {
    return { accepted: false, reason: "spectator_forbidden", event: "ignored", snapshot };
  }
  const nextStarter = startingPlayer ?? getNextStartingPlayer(snapshot.game.startingPlayer);
  return {
    accepted: true,
    reason: "ok",
    event: "reset",
    snapshot: {
      roomCode: snapshot.roomCode,
      revision: snapshot.revision + 1,
      game: createInitialGameState("pvp", nextStarter),
      scores: snapshot.scores,
      updatedAt,
    },
  };
}

export function applyOnlineResetScores(
  snapshot: OnlineRoomSnapshot,
  actorRole: RoomRole,
  updatedAt: number = Date.now(),
): OnlineTransitionResult {
  if (actorRole === "spectator") {
    return { accepted: false, reason: "spectator_forbidden", event: "ignored", snapshot };
  }
  return {
    accepted: true,
    reason: "ok",
    event: "reset",
    snapshot: {
      roomCode: snapshot.roomCode,
      revision: snapshot.revision + 1,
      game: snapshot.game,
      scores: createEmptyScores(),
      updatedAt,
    },
  };
}

export function applyIncomingBroadcast(
  current: OnlineRoomSnapshot,
  message: RoomBroadcastEvent,
  updatedAt: number = Date.now(),
): BroadcastApplyResult {
  const noOp: BroadcastApplyResult = {
    accepted: false,
    needsSync: false,
    shouldReplyWithSync: false,
    event: "ignored",
    snapshot: current,
  };

  if (message.type === "sync_request") {
    return { ...noOp, shouldReplyWithSync: current.revision > 0 };
  }
  if (message.type === "state_sync") {
    const valid = sanitizeIncomingSnapshot(message.snapshot, current.roomCode);
    if (!valid || valid.revision <= current.revision) return noOp;
    return { ...noOp, accepted: true, event: "synced", snapshot: valid };
  }
  if (!isNonNegInt(message.revision) || message.revision <= current.revision) return noOp;
  if (message.revision > current.revision + 1) return { ...noOp, needsSync: true };

  const actorRole: RoomRole =
    message.type === "move" ? message.player : (message.actor ?? "X");
  const next =
    message.type === "move"
      ? isPlayer(message.player)
        ? applyOnlineMove(current, message.player, message.index, updatedAt)
        : null
      : message.type === "new_game"
        ? isPlayer(message.startingPlayer)
          ? applyOnlineNewGame(current, actorRole, message.startingPlayer, updatedAt)
          : null
        : applyOnlineResetScores(current, actorRole, updatedAt);

  if (!next || !next.accepted) return noOp;
  return { ...noOp, accepted: true, event: next.event, actor: next.actor, snapshot: next.snapshot };
}

import { generateRoomCode, isValidRoomCode, normalizeRoomCode } from "./roomCode";
import {
  applyIncomingBroadcast,
  applyOnlineMove,
  applyOnlineNewGame,
  applyOnlineResetScores,
  createInitialRoomSnapshot,
  type OnlineTransitionResult,
  type ProtocolEventKind,
} from "./roomProtocol";
import {
  createClientId,
  createConnectingRoomState,
  createIdleRoomState,
  openRoomChannelSession,
  type RoomChannelSession,
} from "./roomSession";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "./supabaseClient";
import type { Player } from "@/types/game";
import type {
  OnlineRoomSnapshot,
  OnlineRoomState,
  RoomBroadcastEvent,
  RoomRole,
} from "@/types/realtime";

export interface OnlineRoomController {
  readonly createRoom: () => string | null;
  readonly joinRoom: (code: string) => string | null;
  readonly leaveRoom: () => void;
  readonly playOnlineCell: (index: number) => boolean;
  readonly startOnlineNewGame: () => boolean;
  readonly resetOnlineScores: () => boolean;
  readonly dispose: () => void;
}

export function createOnlineRoomController(
  onStateChange: (nextState: OnlineRoomState) => void,
  onCue: (event: ProtocolEventKind, actor?: Player) => void,
): OnlineRoomController {
  const configured = isSupabaseConfigured();
  let clientId = "";
  let session: RoomChannelSession | null = null;
  let state: OnlineRoomState = createIdleRoomState("", configured);

  const emit = (next: OnlineRoomState) => {
    state = next;
    onStateChange(next);
  };

  const closeSession = () => {
    const active = session;
    session = null;
    if (active) active.close();
  };

  const connect = (rawCode: string, preferredRole?: Player): string | null => {
    const code = normalizeRoomCode(rawCode);
    if (!isValidRoomCode(code)) {
      emit({ ...state, errorMessage: "Enter a valid 6-character room code." });
      return null;
    }
    const client = getSupabaseBrowserClient();
    if (!client) {
      emit({
        ...state,
        status: "unconfigured",
        errorMessage: "Supabase Realtime is not configured.",
      });
      return null;
    }
    if (session?.roomCode === code) return code;

    closeSession();
    if (!clientId) clientId = createClientId();
    const initial = createInitialRoomSnapshot(code, "X");
    emit(createConnectingRoomState(code, clientId, initial, preferredRole));

    const activeId = clientId;
    session = openRoomChannelSession(client, code, activeId, preferredRole, {
      onStatus: (status, errorMessage) => emit({ ...state, status, errorMessage }),
      onPresence: (summary) =>
        emit({
          ...state,
          role: summary.role,
          peerCount: summary.peerCount,
          spectatorCount: summary.spectatorCount,
          opponentConnected: summary.opponentConnected,
        }),
      onPeerJoin: () => {
        if (state.snapshot && state.snapshot.revision > 0) {
          session?.send({ type: "state_sync", senderId: activeId, snapshot: state.snapshot });
        }
      },
      onBroadcast: (payload) => {
        const current = state.snapshot;
        if (!current) return;
        const outcome = applyIncomingBroadcast(current, payload);
        if (outcome.shouldReplyWithSync) {
          session?.send({ type: "state_sync", senderId: activeId, snapshot: current });
          return;
        }
        if (outcome.needsSync) {
          session?.send({ type: "sync_request", senderId: activeId });
          return;
        }
        if (!outcome.accepted) return;
        emit({ ...state, snapshot: outcome.snapshot });
        onCue(outcome.event, outcome.actor);
      },
    });
    return code;
  };

  const commitLocal = (
    transition: (snap: OnlineRoomSnapshot, role: Player) => OnlineTransitionResult,
    buildEvent: (snap: OnlineRoomSnapshot, role: Player, senderId: string) => RoomBroadcastEvent,
  ): boolean => {
    const current = state.snapshot;
    const role: RoomRole | null = state.role;
    if (!current || (role !== "X" && role !== "O") || state.status !== "connected") {
      return false;
    }
    const outcome = transition(current, role);
    if (!outcome.accepted) return false;
    emit({ ...state, snapshot: outcome.snapshot });
    session?.send(buildEvent(outcome.snapshot, role, clientId));
    onCue(outcome.event, outcome.actor);
    return true;
  };

  return {
    createRoom: () => connect(generateRoomCode(), "X"),
    joinRoom: (code) => connect(code),
    leaveRoom: () => {
      closeSession();
      emit(createIdleRoomState(clientId, configured));
    },
    playOnlineCell: (index) =>
      commitLocal(
        (snap, role) => applyOnlineMove(snap, role, index),
        (snap, role, senderId) => ({
          type: "move",
          senderId,
          revision: snap.revision,
          index,
          player: role,
        }),
      ),
    startOnlineNewGame: () =>
      commitLocal(
        (snap, role) => applyOnlineNewGame(snap, role),
        (snap, role, senderId) => ({
          type: "new_game",
          senderId,
          revision: snap.revision,
          startingPlayer: snap.game.startingPlayer,
          actor: role,
        }),
      ),
    resetOnlineScores: () =>
      commitLocal(
        (snap, role) => applyOnlineResetScores(snap, role),
        (snap, role, senderId) => ({
          type: "reset_scores",
          senderId,
          revision: snap.revision,
          actor: role,
        }),
      ),
    dispose: closeSession,
  };
}

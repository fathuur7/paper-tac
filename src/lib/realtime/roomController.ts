import type { SupabaseClient } from "@supabase/supabase-js";
import { isValidRoomCode, normalizeRoomCode } from "./roomCode";
import { canSubmitMoveLocally, detectSnapshotCue, shouldAcceptSnapshot } from "./roomRowMapper";
import * as roomRpc from "./roomRpc";
import type { RoomRpcResult } from "./roomRpc";
import {
  buildAuthoritativeRoomState,
  createIdleRoomState,
  openAuthoritativeRoomSession,
  type AuthoritativeRoomSession,
} from "./roomSession";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
  resolveAuthenticatedClient,
} from "./supabaseClient";
import type { Player } from "@/types/game";
import type {
  ConnectionStatus,
  OnlineRoomController,
  OnlineRoomSnapshot,
  OnlineRoomState,
  RoomCueKind,
} from "@/types/realtime";

export type { OnlineRoomController } from "@/types/realtime";

export function createOnlineRoomController(
  onStateChange: (nextState: OnlineRoomState) => void,
  onCue: (event: RoomCueKind, actor?: Player) => void,
): OnlineRoomController {
  const configured = isSupabaseConfigured();
  let userId = "";
  let status: ConnectionStatus = configured ? "idle" : "unconfigured";
  let snapshot: OnlineRoomSnapshot | null = null;
  let presentIds = new Set<string>();
  let isPending = false;
  let error: string | null = null;
  let session: AuthoritativeRoomSession | null = null;
  let token = 0;

  const emit = () => {
    onStateChange(
      snapshot
        ? buildAuthoritativeRoomState(status, userId, snapshot, presentIds, isPending, error)
        : { ...createIdleRoomState(userId, configured), status, errorMessage: error },
    );
  };

  const applySnapshot = (incoming: OnlineRoomSnapshot): boolean => {
    if (!shouldAcceptSnapshot(snapshot, incoming)) return false;
    const prev = snapshot;
    snapshot = incoming;
    error = null;
    emit();
    const cue = detectSnapshotCue(prev, incoming);
    if (cue.event !== "ignored" && cue.event !== "synced") onCue(cue.event, cue.actor);
    return true;
  };

  const closeSession = () => {
    token += 1;
    session?.close();
    session = null;
  };

  const enterRoom = async (
    runRpc: (client: SupabaseClient) => Promise<RoomRpcResult>,
  ): Promise<string | null> => {
    const auth = await resolveAuthenticatedClient();
    if (!auth.ok) {
      status = auth.unconfigured ? "unconfigured" : snapshot ? "error" : "idle";
      error = auth.error;
      emit();
      return null;
    }

    userId = auth.userId;
    closeSession();
    const activeToken = token;
    status = "connecting";
    error = null;
    emit();

    const res = await runRpc(auth.client);
    if (activeToken !== token) return null;
    if (!res.ok) {
      status = "idle";
      snapshot = null;
      error = res.error;
      emit();
      return null;
    }

    snapshot = res.snapshot;
    presentIds = new Set<string>([userId]);
    isPending = false;
    error = null;
    emit();

    session = openAuthoritativeRoomSession(auth.client, res.snapshot.roomCode, userId, {
      onStatus: (nextStatus, nextError) => {
        if (activeToken !== token) return;
        status = nextStatus;
        if (nextError !== null || nextStatus === "connected") error = nextError;
        emit();
      },
      onSnapshot: (incoming) => {
        if (activeToken === token) applySnapshot(incoming);
      },
      onPresenceIds: (nextIds) => {
        if (activeToken !== token) return;
        presentIds = nextIds;
        emit();
      },
    });
    return res.snapshot.roomCode;
  };

  const runAction = async (
    runRpc: (client: SupabaseClient, roomCode: string) => Promise<RoomRpcResult>,
  ): Promise<boolean> => {
    const client = getSupabaseBrowserClient();
    if (!client || !snapshot || status !== "connected" || isPending) return false;
    const activeToken = token;
    isPending = true;
    error = null;
    emit();

    const res = await runRpc(client, snapshot.roomCode);
    if (activeToken !== token) return false;
    isPending = false;
    if (!res.ok) {
      error = res.error;
      emit();
      return false;
    }
    if (!applySnapshot(res.snapshot)) emit();
    return true;
  };

  return {
    createRoom: () => enterRoom((client) => roomRpc.rpcCreateRoom(client)),
    joinRoom: (rawCode) => {
      const code = normalizeRoomCode(rawCode);
      if (!isValidRoomCode(code)) {
        error = "Enter a valid 6-character room code.";
        emit();
        return Promise.resolve(null);
      }
      if (session?.roomCode === code && snapshot?.roomCode === code) return Promise.resolve(code);
      return enterRoom((client) => roomRpc.rpcJoinRoom(client, code));
    },
    leaveRoom: async () => {
      const activeCode = snapshot?.roomCode ?? session?.roomCode ?? null;
      closeSession();
      snapshot = null;
      presentIds = new Set<string>();
      isPending = false;
      status = configured ? "idle" : "unconfigured";
      error = null;
      emit();
      const client = getSupabaseBrowserClient();
      if (activeCode && client) await roomRpc.rpcLeaveRoom(client, activeCode);
    },
    playOnlineCell: (index) =>
      canSubmitMoveLocally(snapshot, userId, index)
        ? runAction((client, code) => roomRpc.rpcPlayMove(client, code, index))
        : Promise.resolve(false),
    startOnlineNewGame: () => runAction((client, code) => roomRpc.rpcStartNewGame(client, code)),
    resetOnlineScores: () => runAction((client, code) => roomRpc.rpcResetRoomScores(client, code)),
    dispose: closeSession,
  };
}

import type { SupabaseClient } from "@supabase/supabase-js";
import { ROOM_BROADCAST_EVENT } from "@/constants/realtime";
import { getRoomChannelName } from "./roomCode";
import { extractPresencePeers, resolveRoomPresence } from "./roomPresence";
import type { Player } from "@/types/game";
import type {
  ConnectionStatus,
  OnlineRoomSnapshot,
  OnlineRoomState,
  RoomBroadcastEvent,
  RoomPresencePeer,
  RoomPresenceSummary,
} from "@/types/realtime";

export function createClientId(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `peer-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createIdleRoomState(clientId: string, configured: boolean): OnlineRoomState {
  return {
    status: configured ? "idle" : "unconfigured",
    roomCode: null,
    role: null,
    clientId,
    snapshot: null,
    peerCount: 0,
    spectatorCount: 0,
    opponentConnected: false,
    errorMessage: null,
  };
}

export function createConnectingRoomState(
  roomCode: string,
  clientId: string,
  snapshot: OnlineRoomSnapshot,
  preferredRole?: Player,
): OnlineRoomState {
  return {
    status: "connecting",
    roomCode,
    role: preferredRole ?? null,
    clientId,
    snapshot,
    peerCount: 0,
    spectatorCount: 0,
    opponentConnected: false,
    errorMessage: null,
  };
}

export interface RoomChannelCallbacks {
  readonly onStatus: (status: ConnectionStatus, errorMessage: string | null) => void;
  readonly onPresence: (summary: RoomPresenceSummary) => void;
  readonly onPeerJoin: () => void;
  readonly onBroadcast: (payload: RoomBroadcastEvent) => void;
}

export interface RoomChannelSession {
  readonly roomCode: string;
  readonly send: (payload: RoomBroadcastEvent) => void;
  readonly close: () => void;
}

export function openRoomChannelSession(
  client: SupabaseClient,
  roomCode: string,
  localId: string,
  initialPreferredRole: Player | undefined,
  callbacks: RoomChannelCallbacks,
): RoomChannelSession {
  let closed = false;
  let preferredRole = initialPreferredRole;
  const joinedAt = Date.now();

  const channel = client.channel(getRoomChannelName(roomCode), {
    config: {
      broadcast: { self: false },
      presence: { key: localId },
    },
  });

  const send = (payload: RoomBroadcastEvent) => {
    if (closed) return;
    void channel.send({
      type: "broadcast",
      event: ROOM_BROADCAST_EVENT,
      payload,
    });
  };

  const trackCurrent = () => {
    if (closed) return;
    void channel.track({
      clientId: localId,
      joinedAt,
      ...(preferredRole ? { preferredRole } : {}),
    });
  };

  channel
    .on("presence", { event: "sync" }, () => {
      if (closed) return;
      const peers = extractPresencePeers(channel.presenceState<RoomPresencePeer>());
      const summary = resolveRoomPresence(peers, localId);
      if (!preferredRole && summary.role === "O" && summary.playerXId !== null) {
        preferredRole = "O";
        trackCurrent();
      }
      callbacks.onPresence(summary);
    })
    .on("presence", { event: "join" }, ({ key }) => {
      if (closed || key === localId) return;
      callbacks.onPeerJoin();
    })
    .on("broadcast", { event: ROOM_BROADCAST_EVENT }, (envelope) => {
      if (closed) return;
      const payload = envelope.payload as RoomBroadcastEvent | undefined;
      if (!payload || typeof payload !== "object" || payload.senderId === localId) return;
      callbacks.onBroadcast(payload);
    })
    .subscribe((subscribeStatus, err) => {
      if (closed) return;
      if (subscribeStatus === "SUBSCRIBED") {
        callbacks.onStatus("connected", null);
        trackCurrent();
        send({ type: "sync_request", senderId: localId });
      } else if (subscribeStatus === "TIMED_OUT") {
        callbacks.onStatus("reconnecting", "Connection timed out. Retrying.");
      } else if (subscribeStatus === "CHANNEL_ERROR") {
        callbacks.onStatus("error", err?.message || "Could not connect to the room.");
      } else if (subscribeStatus === "CLOSED") {
        callbacks.onStatus("reconnecting", null);
      }
    });

  return {
    roomCode,
    send,
    close: () => {
      if (closed) return;
      closed = true;
      void client.removeChannel(channel);
    },
  };
}

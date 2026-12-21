import type { SupabaseClient } from "@supabase/supabase-js";
import { ONLINE_ROOMS_TABLE } from "@/constants/realtime";
import { getRoomChannelName } from "./roomCode";
import { computePresenceCounts, extractPresentUserIds } from "./roomPresence";
import {
  deriveAuthoritativeRole,
  deriveVoteFlags,
  mapRoomRowToSnapshot,
} from "./roomRowMapper";
import type {
  ConnectionStatus,
  OnlineRoomSnapshot,
  OnlineRoomState,
} from "@/types/realtime";

export interface AuthoritativeSessionCallbacks {
  readonly onStatus: (status: ConnectionStatus, errorMessage: string | null) => void;
  readonly onSnapshot: (snapshot: OnlineRoomSnapshot) => void;
  readonly onPresenceIds: (presentIds: Set<string>) => void;
}

export interface AuthoritativeRoomSession {
  readonly roomCode: string;
  readonly close: () => void;
}

export function createIdleRoomState(userId: string, configured: boolean): OnlineRoomState {
  return {
    status: configured ? "idle" : "unconfigured",
    roomCode: null,
    role: null,
    userId,
    hostId: null,
    guestId: null,
    snapshot: null,
    peerCount: 0,
    spectatorCount: 0,
    opponentSeated: false,
    opponentConnected: false,
    myRematchRequested: false,
    opponentRematchRequested: false,
    myScoreResetRequested: false,
    opponentScoreResetRequested: false,
    isPendingAction: false,
    errorMessage: null,
  };
}

export function buildAuthoritativeRoomState(
  status: ConnectionStatus,
  userId: string,
  snapshot: OnlineRoomSnapshot,
  presentUserIds: ReadonlySet<string>,
  isPendingAction: boolean,
  errorMessage: string | null,
): OnlineRoomState {
  const role = deriveAuthoritativeRole(snapshot, userId);
  const votes = deriveVoteFlags(snapshot, userId);
  const presence = computePresenceCounts(presentUserIds, snapshot, userId);

  return {
    status,
    roomCode: snapshot.roomCode,
    role,
    userId,
    hostId: snapshot.hostId,
    guestId: snapshot.guestId,
    snapshot,
    peerCount: presence.peerCount,
    spectatorCount: presence.spectatorCount,
    opponentSeated: votes.opponentSeated,
    opponentConnected: presence.opponentOnline,
    myRematchRequested: votes.myRematchRequested,
    opponentRematchRequested: votes.opponentRematchRequested,
    myScoreResetRequested: votes.myScoreResetRequested,
    opponentScoreResetRequested: votes.opponentScoreResetRequested,
    isPendingAction,
    errorMessage,
  };
}

export function openAuthoritativeRoomSession(
  client: SupabaseClient,
  roomCode: string,
  userId: string,
  callbacks: AuthoritativeSessionCallbacks,
): AuthoritativeRoomSession {
  let closed = false;

  const channel = client.channel(getRoomChannelName(roomCode), {
    config: {
      presence: { key: userId },
      postgres_changes_options: { wait: true },
    },
  });

  const catchUpRow = async () => {
    const { data } = await client
      .from(ONLINE_ROOMS_TABLE)
      .select("*")
      .eq("room_code", roomCode)
      .maybeSingle();
    if (closed || !data) return;
    const snap = mapRoomRowToSnapshot(data);
    if (snap) callbacks.onSnapshot(snap);
  };

  channel
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: ONLINE_ROOMS_TABLE,
        filter: `room_code=eq.${roomCode}`,
      },
      (payload) => {
        if (closed) return;
        const snap = mapRoomRowToSnapshot(payload.new);
        if (snap) callbacks.onSnapshot(snap);
      },
    )
    .on("presence", { event: "sync" }, () => {
      if (closed) return;
      callbacks.onPresenceIds(extractPresentUserIds(channel.presenceState()));
    })
    .subscribe((subscribeStatus, err) => {
      if (closed) return;
      if (subscribeStatus === "SUBSCRIBED") {
        callbacks.onStatus("connected", null);
        void channel.track({ userId });
        void catchUpRow();
      } else if (subscribeStatus === "TIMED_OUT") {
        callbacks.onStatus("reconnecting", "Connection timed out. Retrying.");
      } else if (subscribeStatus === "CHANNEL_ERROR") {
        callbacks.onStatus("error", err?.message || "Could not subscribe to room updates.");
      } else if (subscribeStatus === "CLOSED") {
        callbacks.onStatus("reconnecting", null);
      }
    });

  return {
    roomCode,
    close: () => {
      if (closed) return;
      closed = true;
      void client.removeChannel(channel);
    },
  };
}

import type { SupabaseClient } from "@supabase/supabase-js";
import { generateRoomCode } from "./roomCode";
import { mapRoomRowToSnapshot } from "./roomRowMapper";
import type { OnlineRoomSnapshot } from "@/types/realtime";

export type RoomRpcResult =
  | { readonly ok: true; readonly snapshot: OnlineRoomSnapshot }
  | { readonly ok: false; readonly error: string };

const MAX_CREATE_RETRIES = 3;

function errorText(error: { message?: string } | null, fallback: string): string {
  const msg = error?.message?.trim();
  return msg && msg.length > 0 ? msg : fallback;
}

async function callSnapshotRpc(
  client: SupabaseClient,
  rpcName: string,
  params: Record<string, unknown>,
  fallbackError: string,
): Promise<RoomRpcResult> {
  const { data, error } = await client.rpc(rpcName, params);
  if (error) {
    return { ok: false, error: errorText(error, fallbackError) };
  }
  const snapshot = mapRoomRowToSnapshot(data);
  if (!snapshot) {
    return { ok: false, error: "Unexpected room payload returned by server." };
  }
  return { ok: true, snapshot };
}

export async function rpcCreateRoom(client: SupabaseClient): Promise<RoomRpcResult> {
  for (let attempt = 0; attempt < MAX_CREATE_RETRIES; attempt += 1) {
    const code = generateRoomCode();
    const { data, error } = await client.rpc("create_room", { p_room_code: code });
    if (error) {
      if (error.code === "23505" && attempt < MAX_CREATE_RETRIES - 1) continue;
      return { ok: false, error: errorText(error, "Could not create room.") };
    }
    const snapshot = mapRoomRowToSnapshot(data);
    if (!snapshot) {
      return { ok: false, error: "Unexpected room payload returned by server." };
    }
    return { ok: true, snapshot };
  }
  return { ok: false, error: "Could not allocate a unique room code." };
}

export function rpcJoinRoom(client: SupabaseClient, roomCode: string): Promise<RoomRpcResult> {
  return callSnapshotRpc(client, "join_room", { p_room_code: roomCode }, "Could not join room.");
}

export function rpcPlayMove(
  client: SupabaseClient,
  roomCode: string,
  cellIndex: number,
): Promise<RoomRpcResult> {
  return callSnapshotRpc(
    client,
    "play_move",
    { p_room_code: roomCode, p_cell_index: cellIndex },
    "Move rejected by server.",
  );
}

export function rpcStartNewGame(client: SupabaseClient, roomCode: string): Promise<RoomRpcResult> {
  return callSnapshotRpc(
    client,
    "start_new_game",
    { p_room_code: roomCode },
    "Could not start a new game.",
  );
}

export function rpcResetRoomScores(
  client: SupabaseClient,
  roomCode: string,
): Promise<RoomRpcResult> {
  return callSnapshotRpc(
    client,
    "reset_room_scores",
    { p_room_code: roomCode },
    "Could not reset room scores.",
  );
}

export async function rpcLeaveRoom(client: SupabaseClient, roomCode: string): Promise<void> {
  try {
    await client.rpc("leave_room", { p_room_code: roomCode });
  } catch {
    // Non-fatal on exit.
  }
}

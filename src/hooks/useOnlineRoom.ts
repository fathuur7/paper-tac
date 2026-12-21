"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  playDrawSound,
  playPlaceSound,
  playResetSound,
  playWinSound,
} from "@/lib/audio/soundEffects";
import {
  createOnlineRoomController,
  type OnlineRoomController,
} from "@/lib/realtime/roomController";
import type { ProtocolEventKind } from "@/lib/realtime/roomProtocol";
import { createIdleRoomState } from "@/lib/realtime/roomSession";
import { isSupabaseConfigured } from "@/lib/realtime/supabaseClient";
import type { Player } from "@/types/game";
import type { OnlineRoomState, UseOnlineRoomReturn } from "@/types/realtime";

export type { UseOnlineRoomReturn } from "@/types/realtime";

export function useOnlineRoom(soundEnabled: boolean): UseOnlineRoomReturn {
  const [state, setState] = useState<OnlineRoomState>(() =>
    createIdleRoomState("", isSupabaseConfigured()),
  );

  const controllerRef = useRef<OnlineRoomController | null>(null);
  const soundEnabledRef = useRef<boolean>(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      controllerRef.current?.dispose();
      controllerRef.current = null;
    };
  }, []);

  const playCue = useCallback((event: ProtocolEventKind, actor?: Player) => {
    if (!soundEnabledRef.current) return;
    if (event === "win") playWinSound();
    else if (event === "draw") playDrawSound();
    else if (event === "placed" && actor) playPlaceSound(actor);
    else if (event === "reset") playResetSound();
  }, []);

  const getController = useCallback((): OnlineRoomController => {
    if (!controllerRef.current) {
      controllerRef.current = createOnlineRoomController(setState, playCue);
    }
    return controllerRef.current;
  }, [playCue]);

  const createRoom = useCallback(() => getController().createRoom(), [getController]);
  const joinRoom = useCallback((code: string) => getController().joinRoom(code), [getController]);
  const leaveRoom = useCallback(() => {
    controllerRef.current?.leaveRoom();
  }, []);
  const playOnlineCell = useCallback(
    (index: number) => controllerRef.current?.playOnlineCell(index) ?? false,
    [],
  );
  const startOnlineNewGame = useCallback(
    () => controllerRef.current?.startOnlineNewGame() ?? false,
    [],
  );
  const resetOnlineScores = useCallback(
    () => controllerRef.current?.resetOnlineScores() ?? false,
    [],
  );

  const isSeated = state.role === "X" || state.role === "O";
  const isMyTurn =
    isSeated &&
    state.snapshot !== null &&
    state.snapshot.game.result.winner === null &&
    state.snapshot.game.currentPlayer === state.role;

  return {
    state,
    isConfigured: state.status !== "unconfigured",
    isSpectator: state.role === "spectator",
    isMyTurn,
    canPlay: state.status === "connected" && isMyTurn,
    canControlRoom: state.status === "connected" && isSeated,
    createRoom,
    joinRoom,
    leaveRoom,
    playOnlineCell,
    startOnlineNewGame,
    resetOnlineScores,
  };
}

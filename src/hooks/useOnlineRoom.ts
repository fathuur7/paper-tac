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
import { createIdleRoomState } from "@/lib/realtime/roomSession";
import { isSupabaseConfigured } from "@/lib/realtime/supabaseClient";
import type { Player } from "@/types/game";
import type { OnlineRoomState, RoomCueKind, UseOnlineRoomReturn } from "@/types/realtime";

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

  const playCue = useCallback((event: RoomCueKind, actor?: Player) => {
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
  const leaveRoom = useCallback(
    () => controllerRef.current?.leaveRoom() ?? Promise.resolve(),
    [],
  );
  const playOnlineCell = useCallback(
    (index: number) => controllerRef.current?.playOnlineCell(index) ?? Promise.resolve(false),
    [],
  );
  const startOnlineNewGame = useCallback(
    () => controllerRef.current?.startOnlineNewGame() ?? Promise.resolve(false),
    [],
  );
  const resetOnlineScores = useCallback(
    () => controllerRef.current?.resetOnlineScores() ?? Promise.resolve(false),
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
    canPlay: state.status === "connected" && isMyTurn && !state.isPendingAction,
    canControlRoom: state.status === "connected" && isSeated && !state.isPendingAction,
    opponentSeated: state.opponentSeated,
    opponentConnected: state.opponentConnected,
    myRematchRequested: state.myRematchRequested,
    opponentRematchRequested: state.opponentRematchRequested,
    myScoreResetRequested: state.myScoreResetRequested,
    opponentScoreResetRequested: state.opponentScoreResetRequested,
    createRoom,
    joinRoom,
    leaveRoom,
    playOnlineCell,
    startOnlineNewGame,
    resetOnlineScores,
  };
}

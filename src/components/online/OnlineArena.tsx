"use client";

import { motion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { GameBoard } from "@/components/game/GameBoard";
import { MoveHistoryStrip } from "@/components/game/MoveHistoryStrip";
import { ROOM_CODE_LENGTH } from "@/constants/realtime";
import { useOnlineRoom } from "@/hooks/useOnlineRoom";
import { usePreferences } from "@/hooks/usePreferences";
import { isValidRoomCode, normalizeRoomCode } from "@/lib/realtime/roomCode";
import { entranceItemVariants, staggerContainerVariants } from "@/motion/variants";
import { OnlineRestartAction } from "./OnlineRestartAction";
import { OnlineScoreBoard } from "./OnlineScoreBoard";
import { OnlineStatusBanner } from "./OnlineStatusBanner";
import { RoomHeader } from "./RoomHeader";
import { RoomLobby } from "./RoomLobby";
import { SetupNotice } from "./SetupNotice";

export function OnlineArena() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { preferences } = usePreferences();
  const room = useOnlineRoom(preferences.soundEnabled);
  const { state, isConfigured, canPlay, canControlRoom, opponentSeated, opponentConnected } = room;
  const { createRoom, joinRoom, leaveRoom, playOnlineCell, startOnlineNewGame, resetOnlineScores } =
    room;

  const roomParam = normalizeRoomCode(searchParams.get("room") ?? "").slice(0, ROOM_CODE_LENGTH);
  const handledParamRef = useRef<string | null>(null);

  useEffect(() => {
    if (!roomParam) {
      handledParamRef.current = null;
      return;
    }
    if (!isConfigured || !isValidRoomCode(roomParam)) return;
    if (handledParamRef.current === roomParam) return;
    handledParamRef.current = roomParam;
    void joinRoom(roomParam);
  }, [isConfigured, joinRoom, roomParam]);

  useEffect(() => {
    if (!state.roomCode) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable)
      ) {
        return;
      }
      if (event.key >= "1" && event.key <= "9") {
        event.preventDefault();
        void playOnlineCell(Number(event.key) - 1);
      } else if (event.key.toLowerCase() === "n" && canControlRoom && !room.myRematchRequested) {
        event.preventDefault();
        void startOnlineNewGame();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [canControlRoom, playOnlineCell, room.myRematchRequested, startOnlineNewGame, state.roomCode]);

  const handleCreateRoom = useCallback(async () => {
    const code = await createRoom();
    if (!code) return;
    handledParamRef.current = code;
    router.replace(`/online?room=${code}`, { scroll: false });
  }, [createRoom, router]);

  const handleJoinRoom = useCallback(
    async (code: string) => {
      const joined = await joinRoom(code);
      if (!joined) return;
      handledParamRef.current = joined;
      router.replace(`/online?room=${joined}`, { scroll: false });
    },
    [joinRoom, router],
  );

  const handleLeaveRoom = useCallback(async () => {
    await leaveRoom();
    router.replace("/online", { scroll: false });
  }, [leaveRoom, router]);

  if (!isConfigured) return <SetupNotice />;

  if (!state.roomCode || !state.snapshot) {
    return (
      <RoomLobby
        initialCode={isValidRoomCode(roomParam) ? "" : roomParam}
        isBusy={state.isPendingAction}
        errorMessage={state.errorMessage}
        onCreateRoom={() => void handleCreateRoom()}
        onJoinRoom={(code) => void handleJoinRoom(code)}
      />
    );
  }

  const { game, scores } = state.snapshot;

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="initial"
      animate="animate"
      className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,448px)_minmax(0,1fr)] lg:gap-12"
    >
      <motion.section
        variants={entranceItemVariants}
        className="flex flex-col items-center lg:items-start"
      >
        <GameBoard
          board={game.board}
          currentPlayer={game.currentPlayer}
          pack={preferences.markPack}
          result={game.result}
          isLocked={!canPlay}
          onPlayCell={(index) => void playOnlineCell(index)}
        />
      </motion.section>

      <motion.section variants={entranceItemVariants} className="flex flex-col gap-6">
        <RoomHeader
          roomCode={state.roomCode}
          role={state.role}
          status={state.status}
          opponentSeated={opponentSeated}
          opponentConnected={opponentConnected}
          peerCount={state.peerCount}
          spectatorCount={state.spectatorCount}
          errorMessage={state.errorMessage}
          pack={preferences.markPack}
          onLeaveRoom={() => void handleLeaveRoom()}
        />

        <OnlineStatusBanner
          status={state.status}
          role={state.role}
          opponentSeated={opponentSeated}
          opponentConnected={opponentConnected}
          currentPlayer={game.currentPlayer}
          result={game.result}
          canControlRoom={canControlRoom}
          errorMessage={state.errorMessage}
          pack={preferences.markPack}
        />

        <OnlineRestartAction
          isRoundFinished={game.result.winner !== null}
          hasMoves={game.moves.length > 0}
          opponentSeated={opponentSeated}
          canControlRoom={canControlRoom}
          myRematchRequested={room.myRematchRequested}
          opponentRematchRequested={room.opponentRematchRequested}
          errorMessage={state.errorMessage}
          onStartNewGame={() => void startOnlineNewGame()}
        />

        <OnlineScoreBoard
          scores={scores}
          pack={preferences.markPack}
          canControlRoom={canControlRoom}
          opponentSeated={opponentSeated}
          myScoreResetRequested={room.myScoreResetRequested}
          opponentScoreResetRequested={room.opponentScoreResetRequested}
          onResetScores={() => void resetOnlineScores()}
        />

        <MoveHistoryStrip moveCount={game.moves.length} />
      </motion.section>
    </motion.div>
  );
}

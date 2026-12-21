"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import {
  playDrawSound,
  playPlaceSound,
  playResetSound,
  playWinSound,
} from "@/lib/audio/soundEffects";
import { applyBoardMove, revertLastTurn } from "@/lib/game/applyMove";
import { createEmptyScores, createInitialGameState } from "@/lib/game/createInitialState";
import { chooseBestBotMove } from "@/lib/game/minimaxBot";
import {
  getScoreBoardServerSnapshot,
  getScoreBoardSnapshot,
  saveScoreBoard,
  subscribeScoreBoard,
} from "@/lib/storage/scoreboardStorage";
import type { GameMode, GameState } from "@/types/game";

const BOT_DELAY_MS = 260;

export function useTicTacToe(soundEnabled: boolean) {
  const [game, setGame] = useState<GameState>(() => createInitialGameState("pvp", "X"));
  const scores = useSyncExternalStore(
    subscribeScoreBoard,
    getScoreBoardSnapshot,
    getScoreBoardServerSnapshot,
  );

  const commitMove = useCallback(
    (currentGame: GameState, index: number) => {
      const currentScores = getScoreBoardSnapshot();
      const outcome = applyBoardMove(currentGame, currentScores, index);
      if (outcome.event === "ignored") return;

      setGame(outcome.nextGame);
      if (outcome.nextScores !== currentScores) {
        saveScoreBoard(outcome.nextScores);
      }

      if (!soundEnabled) return;
      if (outcome.event === "win") playWinSound();
      else if (outcome.event === "draw") playDrawSound();
      else playPlaceSound(outcome.actor);
    },
    [soundEnabled],
  );

  const playCell = useCallback(
    (index: number) => {
      if (game.isBotThinking || game.result.winner !== null || game.board[index] !== null) {
        return;
      }
      commitMove(game, index);
    },
    [commitMove, game],
  );

  useEffect(() => {
    if (game.mode !== "bot" || game.result.winner !== null || game.currentPlayer !== "O") {
      return;
    }

    const timer = window.setTimeout(() => {
      const botIndex = chooseBestBotMove(game.board, "O");
      if (botIndex >= 0) commitMove(game, botIndex);
    }, BOT_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [commitMove, game]);

  const startNewGame = useCallback(() => {
    if (soundEnabled) playResetSound();
    setGame((prev) => createInitialGameState(prev.mode, "X"));
  }, [soundEnabled]);

  const setMode = useCallback(
    (nextMode: GameMode) => {
      if (soundEnabled) playResetSound();
      setGame(createInitialGameState(nextMode, "X"));
    },
    [soundEnabled],
  );

  const undoLastMove = useCallback(() => {
    setGame((prev) => revertLastTurn(prev));
  }, []);

  const resetScores = useCallback(() => {
    if (soundEnabled) playResetSound();
    saveScoreBoard(createEmptyScores());
  }, [soundEnabled]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key >= "1" && event.key <= "9") {
        event.preventDefault();
        playCell(Number(event.key) - 1);
      } else if (event.key.toLowerCase() === "n") {
        event.preventDefault();
        startNewGame();
      } else if (event.key.toLowerCase() === "z") {
        event.preventDefault();
        undoLastMove();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [playCell, startNewGame, undoLastMove]);

  const canUndo = game.moves.length > 0 && game.result.winner === null && !game.isBotThinking;

  return {
    game,
    scores,
    canUndo,
    playCell,
    startNewGame,
    setMode,
    undoLastMove,
    resetScores,
  };
}

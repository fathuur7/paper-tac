"use client";

import { motion } from "motion/react";
import { usePreferences } from "@/hooks/usePreferences";
import { useTicTacToe } from "@/hooks/useTicTacToe";
import { entranceItemVariants, staggerContainerVariants } from "@/motion/variants";
import { GameBoard } from "./GameBoard";
import { GameControls } from "./GameControls";
import { MoveHistoryStrip } from "./MoveHistoryStrip";
import { ScoreBoard } from "./ScoreBoard";
import { StatusBanner } from "./StatusBanner";

export function GameArena() {
  const { preferences, setMarkPack } = usePreferences();
  const {
    game,
    scores,
    canUndo,
    playCell,
    startNewGame,
    setMode,
    undoLastMove,
    resetScores,
  } = useTicTacToe(preferences.soundEnabled);

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="initial"
      animate="animate"
      className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,448px)_minmax(0,1fr)] lg:gap-12"
    >
      <motion.section variants={entranceItemVariants} className="flex flex-col items-center lg:items-start">
        <GameBoard
          board={game.board}
          currentPlayer={game.currentPlayer}
          pack={preferences.markPack}
          result={game.result}
          isLocked={game.isBotThinking}
          onPlayCell={playCell}
        />
      </motion.section>

      <motion.section variants={entranceItemVariants} className="flex flex-col gap-6">
        <div>
          <h1 className="text-display font-semibold text-ink">Tic-Tac-Toe</h1>
          <p className="mt-2 text-sm text-muted">
            Two players on cut card stock, or face an unbeatable Minimax bot.
          </p>
        </div>

        <StatusBanner
          currentPlayer={game.currentPlayer}
          mode={game.mode}
          pack={preferences.markPack}
          result={game.result}
          isBotThinking={game.isBotThinking}
        />

        <GameControls
          mode={game.mode}
          markPack={preferences.markPack}
          canUndo={canUndo}
          onNewGame={startNewGame}
          onUndo={undoLastMove}
          onModeChange={setMode}
          onMarkPackChange={setMarkPack}
        />

        <ScoreBoard
          scores={scores}
          mode={game.mode}
          pack={preferences.markPack}
          onResetScores={resetScores}
        />

        <MoveHistoryStrip moveCount={game.moves.length} />
      </motion.section>
    </motion.div>
  );
}

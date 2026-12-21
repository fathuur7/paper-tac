"use client";

import { motion } from "motion/react";
import { MarkIcon } from "@/components/icons/MarkIcon";
import { scoreTickVariants } from "@/motion/variants";
import type { GameMode, ScoreBoard as ScoreBoardType } from "@/types/game";
import type { MarkPackId } from "@/types/theme";

interface ScoreBoardProps {
  readonly scores: ScoreBoardType;
  readonly mode: GameMode;
  readonly pack: MarkPackId;
  readonly onResetScores: () => void;
}

export function ScoreBoard({ scores, mode, pack, onResetScores }: ScoreBoardProps) {
  const hasAnyScore = scores.X > 0 || scores.O > 0 || scores.draws > 0;
  const p1Name = mode === "bot" ? "You" : "Player 1";
  const p2Name = mode === "bot" ? "Bot" : "Player 2";

  return (
    <section aria-label="Scoreboard" className="border-t border-rule pt-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-title font-semibold text-ink">Scoreboard</h2>
        <button
          type="button"
          onClick={onResetScores}
          disabled={!hasAnyScore}
          className="stock-btn stock-btn--sm"
        >
          Reset scores
        </button>
      </div>

      <dl className="mt-4 grid grid-cols-3 divide-x divide-rule">
        <div className="pr-3">
          <dt className="flex items-center gap-1.5 text-sm text-muted">
            <span className="text-p1-ink">
              <MarkIcon player="X" pack={pack} size={15} animate={false} />
            </span>
            <span>{p1Name}</span>
          </dt>
          <dd className="num mt-1 text-2xl font-semibold text-ink">
            <motion.span
              key={`x-${scores.X}`}
              variants={scoreTickVariants}
              initial="initial"
              animate="animate"
              className="inline-block"
            >
              {scores.X}
            </motion.span>
          </dd>
        </div>

        <div className="px-3">
          <dt className="text-sm text-muted">Draws</dt>
          <dd className="num mt-1 text-2xl font-semibold text-ink">
            <motion.span
              key={`d-${scores.draws}`}
              variants={scoreTickVariants}
              initial="initial"
              animate="animate"
              className="inline-block"
            >
              {scores.draws}
            </motion.span>
          </dd>
        </div>

        <div className="pl-3">
          <dt className="flex items-center gap-1.5 text-sm text-muted">
            <span className="text-p2-ink">
              <MarkIcon player="O" pack={pack} size={15} animate={false} />
            </span>
            <span>{p2Name}</span>
          </dt>
          <dd className="num mt-1 text-2xl font-semibold text-ink">
            <motion.span
              key={`o-${scores.O}`}
              variants={scoreTickVariants}
              initial="initial"
              animate="animate"
              className="inline-block"
            >
              {scores.O}
            </motion.span>
          </dd>
        </div>
      </dl>
    </section>
  );
}

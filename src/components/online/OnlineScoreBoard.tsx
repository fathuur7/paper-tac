"use client";

import { motion } from "motion/react";
import { MarkIcon } from "@/components/icons/MarkIcon";
import { CheckIcon } from "@/components/icons/UiIcons";
import { scoreTickVariants } from "@/motion/variants";
import type { ScoreBoard as ScoreBoardType } from "@/types/game";
import type { MarkPackId } from "@/types/theme";

interface OnlineScoreBoardProps {
  readonly scores: ScoreBoardType;
  readonly pack: MarkPackId;
  readonly canControlRoom: boolean;
  readonly opponentSeated: boolean;
  readonly myScoreResetRequested: boolean;
  readonly opponentScoreResetRequested: boolean;
  readonly onResetScores: () => void;
}

export function OnlineScoreBoard({
  scores,
  pack,
  canControlRoom,
  opponentSeated,
  myScoreResetRequested,
  opponentScoreResetRequested,
  onResetScores,
}: OnlineScoreBoardProps) {
  const hasAnyScore = scores.X > 0 || scores.O > 0 || scores.draws > 0;
  const isAcceptState = opponentSeated && opponentScoreResetRequested && !myScoreResetRequested;
  const isWaitingState = opponentSeated && myScoreResetRequested;
  const isDisabled = !canControlRoom || !hasAnyScore || isWaitingState;

  const buttonLabel = isWaitingState
    ? "Reset requested"
    : isAcceptState
      ? "Accept score reset"
      : "Reset scores";

  const buttonClass = isAcceptState
    ? "stock-btn stock-btn--sm stock-btn--consent"
    : "stock-btn stock-btn--sm";

  const helperText = isWaitingState
    ? "Waiting for opponent to confirm score reset."
    : isAcceptState
      ? "Opponent requested to reset the scoreboard."
      : null;

  return (
    <section aria-label="Scoreboard" className="border-t border-rule pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-title font-semibold text-ink">Scoreboard</h2>
        <button
          type="button"
          onClick={onResetScores}
          disabled={isDisabled}
          className={buttonClass}
        >
          {isAcceptState && <CheckIcon />}
          <span>{buttonLabel}</span>
        </button>
      </div>

      {helperText !== null && (
        <p
          role="status"
          aria-live="polite"
          className="online-helper mt-2"
          data-tone={isAcceptState ? "live" : undefined}
        >
          {helperText}
        </p>
      )}

      <dl className="mt-4 grid grid-cols-3 divide-x divide-rule">
        <div className="pr-3">
          <dt className="flex items-center gap-1.5 text-sm text-muted">
            <span className="text-p1-ink">
              <MarkIcon player="X" pack={pack} size={15} animate={false} />
            </span>
            <span>Player 1</span>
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
            <span>Player 2</span>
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

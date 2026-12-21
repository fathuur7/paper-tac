"use client";

import { motion } from "motion/react";
import { STRIKE_LINE_COORDS } from "@/constants/board";
import { winStrikeVariants } from "@/motion/variants";
import type { LineIndex } from "@/types/game";

interface WinningLineProps {
  readonly lineIndex: LineIndex;
}

export function WinningLine({ lineIndex }: WinningLineProps) {
  const coords = STRIKE_LINE_COORDS[lineIndex];

  return (
    <svg
      className="winning-strike-overlay"
      viewBox="0 0 300 300"
      fill="none"
      aria-hidden="true"
    >
      <motion.line
        x1={coords.x1}
        y1={coords.y1}
        x2={coords.x2}
        y2={coords.y2}
        stroke="var(--color-strike)"
        strokeWidth="6"
        strokeOpacity="0.62"
        strokeLinecap="round"
        variants={winStrikeVariants}
        initial="initial"
        animate="animate"
      />
    </svg>
  );
}

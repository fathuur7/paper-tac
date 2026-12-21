"use client";

import { motion } from "motion/react";
import { markStrokeVariants, markWrapperVariants } from "@/motion/variants";
import type { Player } from "@/types/game";
import type { MarkPackId } from "@/types/theme";

interface MarkIconProps {
  readonly player: Player;
  readonly pack: MarkPackId;
  readonly size?: number;
  readonly animate?: boolean;
}

export function MarkIcon({ player, pack, size = 54, animate = true }: MarkIconProps) {
  const strokeWidth = pack === "classic" ? 7 : 5.5;
  const strokeProps = animate
    ? { variants: markStrokeVariants, initial: "initial", animate: "animate" }
    : {};

  return (
    <motion.span
      variants={animate ? markWrapperVariants : undefined}
      initial={animate ? "initial" : false}
      animate={animate ? "animate" : undefined}
      className="inline-flex items-center justify-center shrink-0"
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {pack === "classic" && player === "X" && (
          <>
            <motion.path d="M16 16 L48 48" {...strokeProps} />
            <motion.path d="M48 16 L16 48" {...strokeProps} />
          </>
        )}
        {pack === "classic" && player === "O" && (
          <motion.circle cx="32" cy="32" r="18" {...strokeProps} />
        )}
        {pack === "geometric" && player === "X" && (
          <motion.polygon points="32,11 53,32 32,53 11,32" {...strokeProps} />
        )}
        {pack === "geometric" && player === "O" && (
          <motion.polygon points="32,11 50,21 50,43 32,53 14,43 14,21" {...strokeProps} />
        )}
        {pack === "celestial" && player === "X" && (
          <>
            <motion.path d="M32 10 L38 26 L54 32 L38 38 L32 54 L26 38 L10 32 L26 26 Z" {...strokeProps} />
          </>
        )}
        {pack === "celestial" && player === "O" && (
          <motion.path
            d="M41 14 A19 19 0 1 0 47 46 A14 14 0 1 1 41 14 Z"
            {...strokeProps}
          />
        )}
      </svg>
    </motion.span>
  );
}

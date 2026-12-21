"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { entranceItemVariants, staggerContainerVariants } from "@/motion/variants";

const SHORTCUTS = [
  { keyLabel: "1 to 9", action: "Place the active mark in squares 1 through 9, left to right." },
  { keyLabel: "N", action: "Start a fresh round while keeping the running scoreboard." },
  { keyLabel: "Z", action: "Undo the most recent turn during an active round." },
] as const;

export function RulesGuide() {
  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="initial"
      animate="animate"
      className="flex max-w-3xl flex-col gap-8"
    >
      <motion.div variants={entranceItemVariants}>
        <h1 className="text-display font-semibold text-ink">How Paper Tac plays</h1>
        <p className="mt-2 text-sm text-muted">
          Classic three-in-a-row rules on tactile card stock, built for quick local matches or solo
          practice against an optimal bot.
        </p>
      </motion.div>

      <motion.section
        variants={entranceItemVariants}
        aria-labelledby="heading-core-rules"
        className="border-t border-rule pt-6"
      >
        <h2 id="heading-core-rules" className="text-section font-semibold text-ink">
          Core rules
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-ink-2">
          <li>Player 1 and Player 2 alternate placing marks on any open tile of the 3 by 3 board.</li>
          <li>The first player to connect three matching marks horizontally, vertically, or diagonally wins the round.</li>
          <li>When all nine tiles fill with no winning line, the round ends in a draw.</li>
          <li>Press New Game to clear the board; wins and draws stay counted in the scoreboard until you reset them.</li>
        </ol>
      </motion.section>

      <motion.section
        variants={entranceItemVariants}
        aria-labelledby="heading-shortcuts"
        className="border-t border-rule pt-6"
      >
        <h2 id="heading-shortcuts" className="text-section font-semibold text-ink">
          Keyboard controls
        </h2>
        <dl className="mt-4 divide-y divide-rule">
          {SHORTCUTS.map((item) => (
            <div
              key={item.keyLabel}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <dt>
                <kbd className="kbd-chip">{item.keyLabel}</kbd>
              </dt>
              <dd className="text-sm text-ink-2">{item.action}</dd>
            </div>
          ))}
        </dl>
      </motion.section>

      <motion.section
        variants={entranceItemVariants}
        aria-labelledby="heading-bot"
        className="hum-well"
      >
        <h2 id="heading-bot" className="text-title font-semibold text-ink">
          About the Minimax bot
        </h2>
        <p className="mt-2 text-sm text-ink-2">
          In vs Bot mode, the opponent searches the complete game tree with alpha-beta pruning and
          depth scoring. It takes immediate wins, blocks forced forks, and always forces at least a
          draw against optimal play.
        </p>
      </motion.section>

      <motion.div variants={entranceItemVariants}>
        <Link href="/" className="stock-btn stock-btn--primary w-fit">
          Back to game
        </Link>
      </motion.div>
    </motion.div>
  );
}

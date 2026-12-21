"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { MarkIcon } from "@/components/icons/MarkIcon";
import { MARK_PACKS, SURFACE_MOODS } from "@/constants/themes";
import { usePreferences } from "@/hooks/usePreferences";
import { entranceItemVariants, staggerContainerVariants } from "@/motion/variants";
import { LiveMiniPreview } from "./LiveMiniPreview";

export function CustomizePanel() {
  const { preferences, setMarkPack, setSurfaceMood, toggleSound } = usePreferences();

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="initial"
      animate="animate"
      className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:gap-12"
    >
      <motion.div variants={entranceItemVariants} className="flex flex-col gap-8">
        <div>
          <h1 className="text-display font-semibold text-ink">Customize the board</h1>
          <p className="mt-2 text-sm text-muted">
            Switch mark sets, paper stock, and audio cues. Choices save automatically in your browser.
          </p>
        </div>

        <section aria-labelledby="heading-marks" className="border-t border-rule pt-6">
          <h2 id="heading-marks" className="text-section font-semibold text-ink">
            Mark set
          </h2>
          <p className="mt-1 text-sm text-muted">
            Choose custom geometric SVG marks for Player 1 and Player 2.
          </p>
          <div className="mt-4 flex flex-col gap-3">
            {MARK_PACKS.map((pack) => {
              const isSelected = preferences.markPack === pack.id;
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => setMarkPack(pack.id)}
                  aria-pressed={isSelected}
                  data-active={isSelected ? "true" : "false"}
                  className="stock-choice-row"
                >
                  <span className="flex flex-col gap-0.5 whitespace-normal">
                    <span className="font-semibold">{pack.name}</span>
                    <span className="text-xs opacity-80">{pack.summary}</span>
                  </span>
                  <span className="flex items-center gap-2 shrink-0">
                    <MarkIcon player="X" pack={pack.id} size={22} animate={false} />
                    <MarkIcon player="O" pack={pack.id} size={22} animate={false} />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="heading-surface" className="border-t border-rule pt-6">
          <h2 id="heading-surface" className="text-section font-semibold text-ink">
            Paper surface
          </h2>
          <p className="mt-1 text-sm text-muted">
            Swap between warm cream paper, heavier kraft stock, or deep midnight ink.
          </p>
          <div className="mt-4 pill-group" role="group" aria-label="Paper surface options">
            {SURFACE_MOODS.map((mood) => (
              <button
                key={mood.id}
                type="button"
                onClick={() => setSurfaceMood(mood.id)}
                data-active={preferences.surfaceMood === mood.id ? "true" : "false"}
                aria-pressed={preferences.surfaceMood === mood.id}
                className="stock-pill"
              >
                {mood.name}
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="heading-sound" className="border-t border-rule pt-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 id="heading-sound" className="text-section font-semibold text-ink">
                Tactile audio
              </h2>
              <p className="mt-1 text-sm text-muted">
                Synthesized clicks and victory chords generated with Web Audio.
              </p>
            </div>
            <button
              type="button"
              onClick={toggleSound}
              data-active={preferences.soundEnabled ? "true" : "false"}
              aria-pressed={preferences.soundEnabled}
              className="stock-pill"
            >
              {preferences.soundEnabled ? "Enabled" : "Muted"}
            </button>
          </div>
        </section>
      </motion.div>

      <motion.aside variants={entranceItemVariants} className="flex flex-col gap-5">
        <div className="hum-well flex flex-col gap-4">
          <h2 className="text-title font-semibold text-ink">Live tile preview</h2>
          <p className="text-sm text-muted">
            Player 1 coral, Player 2 cobalt, and mint winning state side by side.
          </p>
          <LiveMiniPreview markPack={preferences.markPack} />
        </div>

        <Link href="/" className="stock-btn stock-btn--primary w-fit">
          Back to game
        </Link>
      </motion.aside>
    </motion.div>
  );
}

import type { Transition } from "motion/react";

/**
 * Hallmark Hum motion posture:
 * - snap easing for routine state changes and entrances
 * - spring easing reserved for the primary action and winning celebration
 */
export const EASE_SNAP: readonly [number, number, number, number] = [0.22, 1, 0.36, 1];

export const TRANSITION_MICRO: Transition = {
  duration: 0.14,
  ease: EASE_SNAP,
};

export const TRANSITION_SHORT: Transition = {
  duration: 0.22,
  ease: EASE_SNAP,
};

export const TRANSITION_PAGE: Transition = {
  duration: 0.24,
  ease: EASE_SNAP,
};

export const TRANSITION_SPRING: Transition = {
  type: "spring",
  duration: 0.42,
  bounce: 0.22,
};

export const TRANSITION_STROKE: Transition = {
  duration: 0.24,
  ease: EASE_SNAP,
};

export const TRANSITION_WIN_LINE: Transition = {
  duration: 0.34,
  ease: EASE_SNAP,
};

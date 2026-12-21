import type { Variants } from "motion/react";
import {
  TRANSITION_MICRO,
  TRANSITION_PAGE,
  TRANSITION_SHORT,
  TRANSITION_SPRING,
  TRANSITION_STROKE,
  TRANSITION_WIN_LINE,
} from "./transitions";

export const pageTransitionVariants: Variants = {
  initial: { opacity: 0.92, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: TRANSITION_PAGE,
  },
};

export const staggerContainerVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.02,
    },
  },
};

export const entranceItemVariants: Variants = {
  initial: { opacity: 0.9, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: TRANSITION_SHORT,
  },
};

export const markWrapperVariants: Variants = {
  initial: { opacity: 0, y: -4 },
  animate: {
    opacity: 1,
    y: 0,
    transition: TRANSITION_MICRO,
  },
};

export const markStrokeVariants: Variants = {
  initial: { pathLength: 0, opacity: 0 },
  animate: {
    pathLength: 1,
    opacity: 1,
    transition: TRANSITION_STROKE,
  },
};

export const winBannerVariants: Variants = {
  initial: { opacity: 0, y: -6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: TRANSITION_SPRING,
  },
  exit: {
    opacity: 0,
    y: 4,
    transition: TRANSITION_MICRO,
  },
};

export const winStrikeVariants: Variants = {
  initial: { pathLength: 0, opacity: 0 },
  animate: {
    pathLength: 1,
    opacity: 1,
    transition: TRANSITION_WIN_LINE,
  },
};

export const scoreTickVariants: Variants = {
  initial: { opacity: 0.4, y: -6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: TRANSITION_MICRO,
  },
};

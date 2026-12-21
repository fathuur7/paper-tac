"use client";

import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import { pageTransitionVariants } from "@/motion/variants";

interface PageTransitionProps {
  readonly children: React.ReactNode;
}

export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();

  return (
    <motion.main
      key={pathname}
      className="container flex-1 py-6 md:py-8"
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
    >
      {children}
    </motion.main>
  );
}

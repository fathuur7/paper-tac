import type { Metadata } from "next";
import { RulesGuide } from "@/components/rules/RulesGuide";

export const metadata: Metadata = {
  title: "Rules | Paper Tac",
  description: "Game rules, keyboard shortcuts, and how the alpha-beta Minimax bot plays.",
};

export default function RulesPage() {
  return <RulesGuide />;
}

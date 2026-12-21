import type { Metadata } from "next";
import { CustomizePanel } from "@/components/customize/CustomizePanel";

export const metadata: Metadata = {
  title: "Customize | Paper Tac",
  description: "Choose custom geometric mark sets, paper surfaces, and tactile Web Audio cues.",
};

export default function CustomizePage() {
  return <CustomizePanel />;
}

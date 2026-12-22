import type { Metadata } from "next";
import ThiefHuntGame from "@/components/booth/ThiefHuntGame";

export const metadata: Metadata = {
  title: { absolute: "泥棒を捕まえろ！ - ブースミニゲーム" },
  robots: { index: false, follow: true },
};

export default function PlayJaPage() {
  return <ThiefHuntGame />;
}

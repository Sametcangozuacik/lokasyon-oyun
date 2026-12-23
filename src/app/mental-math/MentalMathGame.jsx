"use client";

import MathRace from "@/components/game/MathRace";
import { pick, randomInt } from "@/lib/random";

const MAX_TOTAL_FOR_DOUBLING = 50;

/** Ara sonuç hiç eksiye düşmeyecek şekilde sıradaki adımı üretir. */
function createStep(total, { maxStep, canMultiply }) {
  const kinds = ["add"];
  if (total > 1) kinds.push("subtract");
  if (canMultiply && total > 1 && total <= MAX_TOTAL_FOR_DOUBLING) kinds.push("double");

  switch (pick(kinds)) {
    case "subtract": {
      const amount = randomInt(1, Math.min(maxStep, total - 1));
      return { label: `− ${amount}`, total: total - amount };
    }
    case "double":
      return { label: "× 2", total: total * 2 };
    default: {
      const amount = randomInt(1, maxStep);
      return { label: `+ ${amount}`, total: total + amount };
    }
  }
}

const game = {
  id: "zihinden",
  title: "Zihinden Matematik",
  icon: "⚡",
  tone: "green",
  symbols: ["+", "−", "×"],
  lead: "Sayılar sırayla görünüp kaybolur. Aklında tut, sonucu yaz",
  points: 20,
  levels: [
    { key: "kolay", label: "Kolay", range: "3 adım", stepCount: 3, maxStep: 9, stepMs: 1300 },
    { key: "orta", label: "Orta", range: "4 adım", stepCount: 4, maxStep: 15, stepMs: 1200 },
    {
      key: "zor",
      label: "Zor",
      range: "5 adım, × 2 dahil",
      stepCount: 5,
      maxStep: 25,
      stepMs: 1100,
      canMultiply: true,
    },
  ],
  howTo: [
    "İlk sayıyla başla, ekrana gelen her işlemi sırayla uygula.",
    "“Sonuç?” yazısını görünce bulduğun sayıyı yaz.",
    "5 seride x1.5, 10 seride x2 puan çarpanı aktif olur.",
    "Tab ile soruyu pas geçebilir, Esc ile oyunu duraklatabilirsin.",
  ],
  createQuestion(level) {
    let total = randomInt(2, level.maxStep);
    const steps = [String(total)];
    while (steps.length < level.stepCount) {
      const step = createStep(total, level);
      total = step.total;
      steps.push(step.label);
    }
    return { text: steps.join(" → "), answer: total, steps };
  },
};

export default function MentalMathGame() {
  return <MathRace game={game} />;
}

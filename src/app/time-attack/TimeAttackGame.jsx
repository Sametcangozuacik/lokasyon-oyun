"use client";

import MathRace from "@/components/game/MathRace";
import { pick, randomInt } from "@/lib/random";

const CORRECT_PER_TIER = 5;
const MAX_TIER = 6;

// Kademe (tier) yükseldikçe sayılar büyür
const OPERATIONS = [
  (tier) => {
    const a = randomInt(2, 10 + tier * 12);
    const b = randomInt(2, 10 + tier * 12);
    return { text: `${a} + ${b}`, answer: a + b };
  },
  (tier) => {
    const b = randomInt(1, 8 + tier * 8);
    const answer = randomInt(1, 8 + tier * 8);
    return { text: `${answer + b} − ${b}`, answer };
  },
  (tier) => {
    const a = randomInt(2, 5 + tier);
    const b = randomInt(2, 8 + tier);
    return { text: `${a} × ${b}`, answer: a * b };
  },
  (tier) => {
    const b = randomInt(2, 5 + tier);
    const answer = randomInt(2, 8 + tier);
    return { text: `${answer * b} ÷ ${b}`, answer };
  },
];

const game = {
  id: "zamana-karsi",
  title: "Zamana Karşı",
  icon: "⏱",
  tone: "rose",
  symbols: ["+", "−", "×", "÷"],
  lead: "Doğru cevap süreni uzatır, yanlış cevap kısaltır. Ne kadar dayanabilirsin?",
  points: 10,
  levels: [
    {
      key: "kolay",
      label: "Kolay",
      range: "+4 sn / −2 sn",
      clock: { start: 30, max: 40, bonus: 4, penalty: 2 },
    },
    {
      key: "orta",
      label: "Orta",
      range: "+3 sn / −3 sn",
      clock: { start: 20, max: 30, bonus: 3, penalty: 3 },
    },
    {
      key: "zor",
      label: "Zor",
      range: "+2 sn / −4 sn",
      clock: { start: 15, max: 20, bonus: 2, penalty: 4 },
    },
  ],
  howTo: [
    "Her doğru cevap süre ekler, yanlış cevap ve pas süre götürür.",
    "Her 5 doğruda sorular biraz daha zorlaşır.",
    "5 seride x1.5, 10 seride x2 puan çarpanı aktif olur.",
    "Tab ile soruyu pas geçebilir, Esc ile oyunu duraklatabilirsin.",
  ],
  createQuestion(level, correctCount) {
    const tier = Math.min(MAX_TIER, Math.floor(correctCount / CORRECT_PER_TIER));
    return pick(OPERATIONS)(tier);
  },
};

export default function TimeAttackGame() {
  return <MathRace game={game} />;
}

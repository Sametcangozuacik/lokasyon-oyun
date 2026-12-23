"use client";

import MathRace from "@/components/game/MathRace";
import { pick, randomInt } from "@/lib/random";

// Kalıplar, sonuç her zaman sıfır veya pozitif bir tam sayı olacak şekilde kurulur.
const EASY = [
  () => {
    const [a, b, c] = [randomInt(1, 20), randomInt(2, 9), randomInt(2, 9)];
    return { text: `${a} + ${b} × ${c}`, answer: a + b * c };
  },
  () => {
    const [a, b] = [randomInt(2, 9), randomInt(2, 9)];
    const c = randomInt(1, a * b);
    return { text: `${a} × ${b} − ${c}`, answer: a * b - c };
  },
  () => {
    const [a, b, quotient] = [randomInt(1, 20), randomInt(2, 9), randomInt(2, 9)];
    return { text: `${a} + ${b * quotient} ÷ ${b}`, answer: a + quotient };
  },
];

const MEDIUM = [
  () => {
    const [a, b, c] = [randomInt(2, 10), randomInt(2, 10), randomInt(2, 9)];
    return { text: `(${a} + ${b}) × ${c}`, answer: (a + b) * c };
  },
  () => {
    const [a, c, difference] = [randomInt(2, 9), randomInt(1, 10), randomInt(2, 9)];
    return { text: `${a} × (${c + difference} − ${c})`, answer: a * difference };
  },
  () => {
    const [b, c] = [randomInt(2, 9), randomInt(2, 9)];
    const a = b * c + randomInt(0, 30);
    return { text: `${a} − ${b} × ${c}`, answer: a - b * c };
  },
  () => {
    const [divisor, quotient] = [randomInt(2, 9), randomInt(2, 9)];
    const total = divisor * quotient;
    const a = randomInt(1, total - 1);
    return { text: `(${a} + ${total - a}) ÷ ${divisor}`, answer: quotient };
  },
];

const HARD = [
  () => {
    const [a, b, d, difference] = [
      randomInt(2, 9),
      randomInt(2, 9),
      randomInt(1, 9),
      randomInt(2, 9),
    ];
    return {
      text: `(${a} + ${b}) × (${d + difference} − ${d})`,
      answer: (a + b) * difference,
    };
  },
  () => {
    const [a, b, c, d] = [randomInt(2, 9), randomInt(2, 9), randomInt(2, 9), randomInt(2, 9)];
    return { text: `${a} × ${b} + ${c} × ${d}`, answer: a * b + c * d };
  },
  () => {
    const [b, c, d] = [randomInt(2, 9), randomInt(2, 9), randomInt(2, 6)];
    const a = (b + c) * d + randomInt(0, 40);
    return { text: `${a} − (${b} + ${c}) × ${d}`, answer: a - (b + c) * d };
  },
  () => {
    const [a, c, quotient] = [randomInt(2, 9), randomInt(2, 9), randomInt(2, 9)];
    const d = randomInt(1, a * quotient);
    return { text: `${a} × ${c * quotient} ÷ ${c} − ${d}`, answer: a * quotient - d };
  },
];

const game = {
  id: "islem-onceligi",
  title: "İşlem Önceliği",
  icon: "( )",
  tone: "purple",
  symbols: ["(", "×", ")", "+", "÷", "−"],
  lead: "Önce parantez, sonra çarpma ve bölme, en son toplama ve çıkarma",
  points: 15,
  levels: [
    { key: "kolay", label: "Kolay", range: "4 + 3 × 2", patterns: EASY },
    { key: "orta", label: "Orta", range: "(4 + 3) × 2", patterns: MEDIUM },
    { key: "zor", label: "Zor", range: "Uzun işlemler", patterns: HARD },
  ],
  howTo: [
    "İşlem sırası: parantez içi, çarpma ve bölme, toplama ve çıkarma.",
    "Çarpma ile bölme aynı önceliktedir, soldan sağa yapılır.",
    "5 seride x1.5, 10 seride x2 puan çarpanı aktif olur.",
    "Tab ile soruyu pas geçebilir, Esc ile oyunu duraklatabilirsin.",
  ],
  createQuestion: (level) => pick(level.patterns)(),
};

export default function OrderOfOperationsGame() {
  return <MathRace game={game} />;
}

"use client";

import MathRace from "@/components/game/MathRace";
import { pick, randomInt } from "@/lib/random";

const TRUE = 1;
const FALSE = 0;

const OPERATIONS = {
  add: ({ sum }) => {
    const [a, b] = [randomInt(2, sum), randomInt(2, sum)];
    return { text: `${a} + ${b}`, result: a + b };
  },
  subtract: ({ sum }) => {
    const [b, result] = [randomInt(1, sum), randomInt(1, sum)];
    return { text: `${b + result} − ${b}`, result };
  },
  multiply: ({ factor }) => {
    const [a, b] = [randomInt(2, factor), randomInt(2, 10)];
    return { text: `${a} × ${b}`, result: a * b };
  },
  divide: ({ factor }) => {
    const [b, result] = [randomInt(2, 10), randomInt(2, factor)];
    return { text: `${b * result} ÷ ${b}`, result };
  },
};

/** Gerçeğe yakın ama yanlış, pozitif bir sonuç */
function nearMiss(result) {
  const offsets = [-10, -2, -1, 1, 2, 10].filter((offset) => result + offset > 0);
  return result + pick(offsets);
}

const game = {
  id: "dogru-yanlis",
  title: "Doğru mu Yanlış mı?",
  icon: "✓",
  tone: "green",
  symbols: ["✓", "✕"],
  lead: "İşleme bak, sonucun doğru olup olmadığına hızlıca karar ver",
  points: 5,
  showEquals: false,
  choices: [
    { value: FALSE, label: "Yanlış", shortcut: "ArrowLeft", shortcutLabel: "←", tone: "rose" },
    { value: TRUE, label: "Doğru", shortcut: "ArrowRight", shortcutLabel: "→", tone: "green" },
  ],
  levels: [
    { key: "kolay", label: "Kolay", range: "+ ve −", operations: ["add", "subtract"], sum: 15 },
    {
      key: "orta",
      label: "Orta",
      range: "Dört işlem",
      operations: ["add", "subtract", "multiply", "divide"],
      sum: 50,
      factor: 10,
    },
    {
      key: "zor",
      label: "Zor",
      range: "Büyük sayılar",
      operations: ["add", "subtract", "multiply", "divide"],
      sum: 250,
      factor: 25,
    },
  ],
  howTo: [
    "Bilgisayarda sol ok Yanlış, sağ ok Doğru demektir.",
    "Yanlış karar seriyi bozar ve kısa bir süre bekletir, rastgele basma.",
    "5 seride x1.5, 10 seride x2 puan çarpanı aktif olur.",
    "Esc ile oyunu duraklatabilirsin.",
  ],
  createQuestion(level) {
    const { text, result } = OPERATIONS[pick(level.operations)](level);
    const isTrue = Math.random() < 0.5;
    return {
      text: `${text} = ${isTrue ? result : nearMiss(result)}`,
      answer: isTrue ? TRUE : FALSE,
    };
  },
};

export default function TrueFalseGame() {
  return <MathRace game={game} />;
}

"use client";

import MathRace from "@/components/game/MathRace";
import { pick, randomInt } from "@/lib/random";

/** Sonucu `value` olan bir toplama veya çıkarma */
function expressionFor(value) {
  if (value > 2 && Math.random() < 0.5) {
    const a = randomInt(1, value - 1);
    return `${a} + ${value - a}`;
  }
  const b = randomInt(1, 20);
  return `${value + b} − ${b}`;
}

function product(max) {
  const [a, b] = [randomInt(2, max), randomInt(2, 10)];
  return { text: `${a} × ${b}`, value: a * b };
}

/** İki taraf birbirine yakın olsun; yaklaşık üçte bir ihtimalle eşit */
const nearby = (value, spread) =>
  Math.random() < 0.33 ? value : Math.max(1, value + pick([-1, 1]) * randomInt(1, spread));

const compare = (left, right) => Math.sign(left - right);

const game = {
  id: "karsilastirma",
  title: "Hangisi Büyük?",
  icon: "<",
  tone: "blue",
  symbols: ["<", "=", ">"],
  lead: "İki tarafı karşılaştır, soru işaretinin yerine gelecek işareti seç",
  points: 10,
  showEquals: false,
  choices: [
    { value: -1, label: "<", shortcut: "ArrowLeft", shortcutLabel: "←" },
    { value: 0, label: "=", shortcut: "ArrowDown", shortcutLabel: "↓" },
    { value: 1, label: ">", shortcut: "ArrowRight", shortcutLabel: "→" },
  ],
  levels: [
    {
      key: "kolay",
      label: "Kolay",
      range: "4 + 3 ? 8",
      create() {
        const left = randomInt(3, 20);
        const right = nearby(left, 4);
        return { text: `${expressionFor(left)} ? ${right}`, answer: compare(left, right) };
      },
    },
    {
      key: "orta",
      label: "Orta",
      range: "9 + 8 ? 20 − 4",
      create() {
        const left = randomInt(10, 60);
        const right = nearby(left, 5);
        return {
          text: `${expressionFor(left)} ? ${expressionFor(right)}`,
          answer: compare(left, right),
        };
      },
    },
    {
      key: "zor",
      label: "Zor",
      range: "7 × 8 ? 60 − 5",
      create() {
        const left = product(12);
        const right = nearby(left.value, 6);
        return {
          text: `${left.text} ? ${expressionFor(right)}`,
          answer: compare(left.value, right),
        };
      },
    },
  ],
  howTo: [
    "İşaretin açık ağzı her zaman büyük olan tarafa bakar: 3 < 5.",
    "Bilgisayarda sol ok <, aşağı ok =, sağ ok > seçer.",
    "5 seride x1.5, 10 seride x2 puan çarpanı aktif olur.",
    "Esc ile oyunu duraklatabilirsin.",
  ],
  createQuestion: (level) => level.create(),
};

export default function CompareGame() {
  return <MathRace game={game} />;
}

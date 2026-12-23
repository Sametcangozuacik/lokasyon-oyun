"use client";

import MathRace from "@/components/game/MathRace";
import { randomInt } from "@/lib/random";

const TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10];

const game = {
  id: "carpim-tablosu",
  title: "Çarpım Tablosu",
  icon: "×",
  tone: "orange",
  symbols: ["×"],
  lead: "Çalışmak istediğin tabloyu seç, süre bitmeden en çok doğruyu yap",
  points: 10,
  levelLegend: "Hangi tablo?",
  levels: [
    { key: "karisik", label: "Karışık tablo", short: "🎲 Karışık" },
    ...TABLES.map((table) => ({
      key: String(table),
      label: `${table} tablosu`,
      short: String(table),
      table,
    })),
  ],
  howTo: [
    "Bir tablo seç ya da Karışık ile 2’den 10’a kadar hepsini çalış.",
    "Cevabı yazınca otomatik kontrol edilir, Enter’a gerek yok.",
    "5 seride x1.5, 10 seride x2 puan çarpanı aktif olur.",
    "Tab ile soruyu pas geçebilir, Esc ile oyunu duraklatabilirsin.",
  ],
  createQuestion(level) {
    const a = level.table ?? randomInt(2, 10);
    const b = randomInt(1, 10);
    return { text: `${a} × ${b}`, answer: a * b };
  },
};

export default function MultiplicationTableGame() {
  return <MathRace game={game} />;
}

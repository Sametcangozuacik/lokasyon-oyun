"use client";

import MathRace from "@/components/game/MathRace";
import { pick, randomInt } from "@/lib/random";

const VISIBLE_TERMS = 5;

/** İlk terimden başlayıp her adımda `next` uygular; son terim cevaptır. */
function buildSequence(first, next) {
  const terms = [first];
  while (terms.length <= VISIBLE_TERMS) terms.push(next(terms.at(-1), terms.length, terms));
  return terms;
}

// Sabit artış veya azalış
const increasing = (maxStep) => () => {
  const step = randomInt(2, maxStep);
  return buildSequence(randomInt(1, 20), (last) => last + step);
};
const decreasing = (maxStep) => () => {
  const step = randomInt(2, maxStep);
  return buildSequence(step * VISIBLE_TERMS + randomInt(0, 20), (last) => last - step);
};

// 1, 2, 4, 8…
const doubling = () => buildSequence(randomInt(1, 5), (last) => last * 2);

// Sırayla iki farklı artış: +2, +5, +2, +5…
const alternating = () => {
  const first = randomInt(1, 6);
  const second = first + randomInt(1, 5);
  return buildSequence(randomInt(1, 10), (last, i) => last + (i % 2 === 1 ? first : second));
};

// Her seferinde büyüyen artış: +1, +2, +3…
const growing = () => {
  const start = randomInt(1, 4);
  return buildSequence(randomInt(1, 10), (last, i) => last + start + i - 1);
};

// Kare sayılar ve komşuları
const squares = () => {
  const [offset, shift] = [randomInt(1, 5), randomInt(0, 3)];
  return Array.from({ length: VISIBLE_TERMS + 1 }, (_, i) => (i + offset) ** 2 + shift);
};

// Her terim önceki ikisinin toplamı
const sumOfPreviousTwo = () => {
  const second = randomInt(2, 6);
  return buildSequence(randomInt(1, 4), (last, i, terms) =>
    i === 1 ? second : last + terms[i - 2]
  );
};

// Önce katla, sonra 1 ekle
const doublePlusOne = () => buildSequence(randomInt(1, 4), (last) => last * 2 + 1);

const game = {
  id: "oruntu",
  title: "Sayı Örüntüsü",
  icon: "…",
  tone: "rose",
  symbols: ["1", "2", "3", "5", "8"],
  lead: "Sayılar arasındaki kuralı bul, sıradaki sayıyı yaz",
  points: 15,
  showEquals: false,
  levels: [
    {
      key: "kolay",
      label: "Kolay",
      range: "3, 6, 9, 12…",
      patterns: [increasing(6), decreasing(5)],
    },
    {
      key: "orta",
      label: "Orta",
      range: "3, 6, 12, 24…",
      patterns: [increasing(15), decreasing(12), doubling, alternating],
    },
    {
      key: "zor",
      label: "Zor",
      range: "1, 4, 9, 16…",
      patterns: [alternating, growing, squares, sumOfPreviousTwo, doublePlusOne],
    },
  ],
  howTo: [
    "Önce yan yana sayılar arasındaki farka bak.",
    "Fark değişiyorsa: ikiye katlanıyor olabilir, fark da büyüyor olabilir.",
    "5 seride x1.5, 10 seride x2 puan çarpanı aktif olur.",
    "Tab ile soruyu pas geçebilir, Esc ile oyunu duraklatabilirsin.",
  ],
  createQuestion(level) {
    const terms = pick(level.patterns)();
    return { text: `${terms.slice(0, -1).join(", ")}, ?`, answer: terms.at(-1) };
  },
};

export default function NumberPatternsGame() {
  return <MathRace game={game} />;
}

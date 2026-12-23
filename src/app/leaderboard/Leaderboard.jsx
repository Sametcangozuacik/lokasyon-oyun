"use client";

import Link from "next/link";
import { durationLabel } from "@/lib/format";
import { FOUR_OPERATION_GAMES, GAMES } from "@/lib/games";
import { useRecords } from "@/lib/records";
import styles from "./leaderboard.module.scss";

const ALL_GAMES = [...FOUR_OPERATION_GAMES, ...GAMES];

const LEVEL_LABELS = { kolay: "Kolay", orta: "Orta", zor: "Zor", karisik: "Karışık tablo" };

/** "orta_60" → "Orta · 1 dk", "7_30" → "7 tablosu · 30 sn" */
function slotLabel(slot) {
  const [level, duration] = slot.split("_");
  const label = LEVEL_LABELS[level] ?? `${level} tablosu`;
  return duration ? `${label} · ${durationLabel(Number(duration))}` : label;
}

function GameRow({ game }) {
  const [topRecord] = Object.entries(useRecords(game.id)).sort(([, a], [, b]) => b - a);

  return (
    <li>
      <Link href={game.href} className={`${styles.row} ${styles[game.tone]}`}>
        <span className={styles.icon} aria-hidden="true">
          {game.icon}
        </span>
        <span className={styles.info}>
          <span className={styles.name}>{game.title}</span>
          <span className={styles.meta}>
            {topRecord ? slotLabel(topRecord[0]) : "Henüz rekorun yok"}
          </span>
        </span>
        {topRecord ? (
          <span className={styles.score}>
            {topRecord[1]} <small>puan</small>
          </span>
        ) : (
          <span className={styles.play}>Oyna →</span>
        )}
      </Link>
    </li>
  );
}

export default function Leaderboard() {
  return (
    <section className={styles.section} aria-labelledby="leaderboard-title">
      <header className={styles.header}>
        <h1 id="leaderboard-title" className={styles.title}>
          Skor Tablosu
        </h1>
        <p className={styles.subtitle}>
          Her oyundaki en yüksek puanın. Rekorlar yalnızca bu cihazda saklanır.
        </p>
      </header>
      <ul className={styles.list}>
        {ALL_GAMES.map((game) => (
          <GameRow key={game.id} game={game} />
        ))}
      </ul>
      <Link href="/" className={styles.backLink}>
        ← Ana sayfaya dön
      </Link>
    </section>
  );
}

import React from "react";
import Link from "next/link";
import styles from "./mainsection.module.scss";

const GAMES = [
  {
    href: "/four-operations",
    icon: "➕",
    title: "Dört İşlem",
    desc: "Toplama, çıkarma, çarpma ve bölme",
    featured: true,
  },
  {
    href: "/multiplication-table",
    icon: "✖️",
    title: "Çarpım Tablosu",
    desc: "Hızlı çarpma alıştırmaları",
  },
  {
    href: "/time-attack",
    icon: "⏱️",
    title: "Zamana Karşı",
    desc: "Süre bitmeden en yüksek skoru yap",
  },
  {
    href: "/number-guess",
    icon: "🎯",
    title: "Sayı Tahmini",
    desc: "İpuçlarıyla doğru sayıyı bul",
  },
  {
    href: "/order-of-operations",
    icon: "🧠",
    title: "İşlem Önceliği",
    desc: "Parantez ve işlem sırası testleri",
  },
  {
    href: "/mental-math",
    icon: "⚡",
    title: "Zihinden Matematik",
    desc: "Kâğıt kalemsiz hızlı hesaplama",
  },
];

export default function MainSection() {
  return (
    <section className={styles.heroSection} aria-labelledby="hero-title">
      <div className={styles.heroCard}>
        <div className={styles.header}>
          <div className={styles.badge}>
            <span className={styles.statusDot} aria-hidden="true" />
            <span>Ücretsiz &amp; Etkileşimli Matematik Oyunları</span>
          </div>

          <h1 id="hero-title" className={styles.title}>
            Matematiği oynayarak{" "}
            <span className={styles.highlight}>hızlan</span> ve eğlen.
          </h1>

          <p className={styles.subtitle}>
            Hızını test et, kendi rekorunu kır ve sayısal becerilerini her gün
            bir adım ileri taşı.
          </p>
        </div>

        <div className={styles.gameGrid}>
          {GAMES.map((game) => (
            <Link
              key={game.href}
              href={game.href}
              className={`${styles.gameCard} ${
                game.featured ? styles.featuredCard : ""
              }`}
            >
              <span className={styles.iconBox} aria-hidden="true">
                {game.icon}
              </span>
              <div className={styles.cardText}>
                <span className={styles.cardTitle}>{game.title}</span>
                <span className={styles.cardDesc}>{game.desc}</span>
              </div>
              <span className={styles.arrow} aria-hidden="true">
                →
              </span>
            </Link>
          ))}
        </div>

        <div className={styles.footerAction}>
          <Link href="/leaderboard" className={styles.leaderboardLink}>
            🏆 Skor Tablosunu Gör
          </Link>
        </div>
      </div>
    </section>
  );
}
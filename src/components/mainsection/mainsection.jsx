import Link from "next/link";
import { GAMES } from "@/lib/games";
import styles from "./mainsection.module.scss";

const HOME_CARDS = [
  {
    href: "/four-operations",
    title: "Dört İşlem",
    desc: "Toplama, çıkarma, çarpma ve bölme",
    featured: true,
  },
  ...GAMES,
];

export default function MainSection() {
  return (
    <section className={styles.heroSection} aria-labelledby="hero-title">
      <div className={styles.container}>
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
          {HOME_CARDS.map((game) => (
            <Link
              key={game.href}
              href={game.href}
              className={`${styles.gameCard} ${
                game.featured ? styles.featuredCard : styles[game.tone]
              }`}
            >
              {game.featured ? (
                <span className={styles.symbols} aria-hidden="true">
                  <span>+</span>
                  <span>−</span>
                  <span>×</span>
                  <span>÷</span>
                </span>
              ) : (
                <span
                  className={`${styles.iconBox} ${game.icon === "×" ? styles.symbolIcon : ""}`}
                  aria-hidden="true"
                >
                  {game.icon}
                </span>
              )}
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
            <span aria-hidden="true">🏆</span> Skor Tablosunu Gör
          </Link>
        </div>
      </div>
    </section>
  );
}

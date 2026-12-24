import Link from "next/link";
import { FOUR_OPERATION_GAMES, GAMES } from "@/lib/games";
import GameExplorer from "./GameExplorer";
import MiniQuiz from "./MiniQuiz";
import styles from "./mainsection.module.scss";

const FACTS = [
  `${GAMES.length + FOUR_OPERATION_GAMES.length} farklı oyun`,
  "Tamamen ücretsiz",
  "Üyelik gerekmez",
];

const FEATURES = [
  {
    icon: "🎚️",
    title: "Seviyeni sen seç",
    text: "Çoğu oyunda kolay, orta ve zor seviye var. Kolaydan başla, hızlandıkça zorlaştır.",
  },
  {
    icon: "🏆",
    title: "Kendi rekorunu kır",
    text: "En yüksek puanların bu cihazda saklanır. Hepsini Skor Tablosu'nda görebilirsin.",
  },
  {
    icon: "💡",
    title: "Hatandan öğren",
    text: "Yarış oyunlarının sonunda yanlış yaptığın soruları doğru cevaplarıyla incele.",
  },
];

export default function MainSection() {
  return (
    <div className={styles.home}>
      {/* Tanıtım */}
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroText}>
          <h1 id="hero-title" className={styles.title}>
            Matematiği oynayarak{" "}
            <span className={styles.highlight}>hızlan</span> ve eğlen.
          </h1>
          <p className={styles.subtitle}>
            Dört işlemden hafıza oyunlarına, kısa turlarla işlem hızını geliştir ve kendi
            rekorunu kır.
          </p>
          <div className={styles.heroActions}>
            <Link href="/four-operations" className={styles.primaryBtn}>
              Hemen Oyna
            </Link>
            <a href="#oyun-ara" className={styles.secondaryBtn}>
              Oyun Ara
            </a>
          </div>
          <ul className={styles.facts}>
            {FACTS.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </div>
        <MiniQuiz />
      </section>

      {/* Arama ve hızlı başlangıç */}
      <GameExplorer />

      {/* Özellikler */}
      <section className={styles.features} aria-labelledby="features-title">
        <h2 id="features-title" className={styles.featuresTitle}>
          Neden Lokasyon Oyun?
        </h2>
        <ul className={styles.featureList}>
          {FEATURES.map(({ icon, title, text }) => (
            <li key={title} className={styles.feature}>
              <span className={styles.featureIcon} aria-hidden="true">
                {icon}
              </span>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ul>
        <Link href="/leaderboard" className={styles.leaderboardLink}>
          <span aria-hidden="true">🏆</span> Skor Tablosunu Gör
        </Link>
      </section>
    </div>
  );
}

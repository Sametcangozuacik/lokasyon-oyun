import React from "react";
import Link from "next/link";
import styles from "./mainSection.module.scss";

export default function MainSection() {
  return (
    <section className={styles.heroSection} aria-labelledby="hero-title">
      <div className={styles.glowEffect} aria-hidden="true" />

      <div className={styles.heroCard}>
        <div className={styles.badge}>
          <span className={styles.statusDot} aria-hidden="true" />
          <span>Ücretsiz &amp; Etkileşimli Matematik Oyunları</span>
        </div>

        <h1 id="hero-title" className={styles.title}>
          Matematiği oynayarak <span className={styles.highlight}>hızlan</span> ve eğlen.
        </h1>

        <p className={styles.subtitle}>
          Toplama, çıkarma, çarpma ve bölme işlemlerinde hızını test et, kendi
          rekorunu kır ve sayısal becerilerini her gün geliştir.
        </p>

        <div className={styles.actions}>
          <Link href="/four-operations" className={styles.primaryBtn}>
            Dört İşlem
            <span className={styles.arrow} aria-hidden="true">→</span>
          </Link>

          <Link href="/multiplication-table" className={styles.secondaryBtn}>
            Çarpım Tablosu
          </Link>

          <Link href="/time-attack" className={styles.secondaryBtn}>
            Zamana Karşı
          </Link>

          <Link href="/number-guess" className={styles.secondaryBtn}>
            Sayı Tahmini
          </Link>

          <Link href="/order-of-operations" className={styles.secondaryBtn}>
            İşlem Önceliği
          </Link>

          <Link href="/mental-math" className={styles.secondaryBtn}>
            Zihinden Matematik
          </Link>

          <Link href="/leaderboard" className={styles.ghostBtn}>
            Skor Tablosu
          </Link>
        </div>
      </div>
    </section>
  );
}
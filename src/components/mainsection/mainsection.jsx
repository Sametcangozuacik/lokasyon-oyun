import React from "react";
import Link from "next/link";
import styles from "./mainSection.module.scss";

export default function MainSection() {
  return (
    <section className={styles.heroSection} aria-labelledby="hero-title">
      <div className={styles.heroCard}>
        <div className={styles.badge}>
          <span className={styles.statusDot} aria-hidden="true" />
          <span>Ücretsiz &amp; Etkileşimli Matematik Oyunları</span>
        </div>

        <h1 id="hero-title" className={styles.title}>
          Matematiği oynayarak hızlan ve eğlen.
        </h1>

        <p className={styles.subtitle}>
          Toplama, çıkarma, çarpma ve bölme işlemlerinde hızını test et, kendi rekorunu kır ve
          sayısal becerilerini her gün geliştir.
        </p>

        <div className={styles.actions}>
          <Link href="/four-operations" className={styles.primaryBtn}>
            Dört İşlem
            <span aria-hidden="true"> →</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
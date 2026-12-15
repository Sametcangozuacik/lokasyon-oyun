import React from "react";
import Link from "next/link";
import styles from "./mainsection.module.scss";

// href verilen işlem kendi sayfasına gider, verilmeyenler /dort-islem?islem=... adresine
const OPERATIONS = [
  {
    slug: "toplama",
    href: "/collection",
    label: "Toplama",
    symbol: "+",
    example: "12 + 7",
    desc: "Sayıları hızla topla, ritmini yakala.",
    tone: "green",
  },
  {
    slug: "cikarma",
    href: "/subtraction",
    label: "Çıkarma",
    symbol: "−",
    example: "25 − 9",
    desc: "Farkı bul, hatasız ilerle.",
    tone: "blue",
  },
  {
    slug: "carpma",
    label: "Çarpma",
    symbol: "×",
    example: "6 × 8",
    desc: "Çarpım tablosunu refleks hâline getir.",
    tone: "orange",
  },
  {
    slug: "bolme",
    label: "Bölme",
    symbol: "÷",
    example: "56 ÷ 7",
    desc: "Kalansız bölmelerde hızını test et.",
    tone: "purple",
  },
];

export default function MainSection() {
  return (
    <section className={styles.mainSection} aria-labelledby="main-title">
      <div className={styles.container}>
        {/* Başlık Alanı */}
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Dört İşlem Yarışı</p>
          <h1 id="main-title" className={styles.title}>
            Hangi işlemle <span className={styles.highlight}>yarışmak</span> istersin?
          </h1>
          <p className={styles.subtitle}>
            Bir işlem seç, süre bitmeden olabildiğince çok soruyu doğru çöz ve kendi rekorunu kır.
          </p>
        </header>

        {/* İşlem Kartları */}
        <ul className={styles.opGrid} role="list">
          {OPERATIONS.map((op) => (
            <li key={op.slug}>
              <Link
                href={op.href ?? { pathname: "/dort-islem", query: { islem: op.slug } }}
                className={`${styles.opCard} ${styles[op.tone]}`}
                aria-label={`${op.label} işlemiyle yarışmaya başla`}
              >
                <span className={styles.opSymbol} aria-hidden="true">
                  {op.symbol}
                </span>

                <div className={styles.opBody}>
                  <h2 className={styles.opLabel}>{op.label}</h2>
                  <p className={styles.opDesc}>{op.desc}</p>
                </div>

                <div className={styles.opFooter} aria-hidden="true">
                  <span className={styles.opExample}>{op.example} = ?</span>
                  <span className={styles.opArrow}>→</span>
                </div>
              </Link>
            </li>
          ))}

          {/* Karışık Mod */}
          <li className={styles.mixedItem}>
            <Link
              href={{ pathname: "/dort-islem", query: { islem: "karisik" } }}
              className={styles.mixedCard}
              aria-label="Karışık mod ile dört işlem yarışmasına hemen başla"
            >
              <div className={styles.mixedSymbols} aria-hidden="true">
                <span>+</span>
                <span>−</span>
                <span>×</span>
                <span>÷</span>
              </div>

              <div className={styles.opBody}>
                <h2 className={styles.mixedLabel}>Karışık Mod</h2>
                <p className={styles.mixedDesc}>
                  Dört işlem bir arada: gerçek hız testi burada başlıyor.
                </p>
              </div>

              <span className={styles.mixedCta} aria-hidden="true">
                Hemen Başla <span>→</span>
              </span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
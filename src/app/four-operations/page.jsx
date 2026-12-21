"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./four-operations.module.scss";

const LEVELS = [
  { id: "easy", label: "Çırak", sub: "Hızlı ısınma", duration: 45 },
  { id: "medium", label: "Usta", sub: "Dengeli tempo", duration: 60 },
  { id: "hard", label: "Efsane", sub: "Tam refleks", duration: 90 },
];

const OPERATIONS = [
  {
    slug: "addition",
    href: "/four-operations/addition",
    label: "Toplama",
    symbol: "+",
    tone: "green",
    shortcut: "1",
    desc: "Sayıları hızla birleştir, seri yakala.",
    examples: {
      easy: { q: "12 + 7", a: "19" },
      medium: { q: "48 + 37", a: "85" },
      hard: { q: "184 + 269", a: "453" },
    },
  },
  {
    slug: "subtraction",
    href: "/four-operations/subtraction",
    label: "Çıkarma",
    symbol: "−",
    tone: "blue",
    shortcut: "2",
    desc: "Aradaki farkı anında gör, hata yapma.",
    examples: {
      easy: { q: "18 − 6", a: "12" },
      medium: { q: "73 − 28", a: "45" },
      hard: { q: "412 − 167", a: "245" },
    },
  },
  {
    slug: "multiplication",
    href: "/four-operations/multiplication",
    label: "Çarpma",
    symbol: "×",
    tone: "orange",
    shortcut: "3",
    desc: "Çarpım tablosunu kas hafızasına dönüştür.",
    examples: {
      easy: { q: "6 × 7", a: "42" },
      medium: { q: "14 × 6", a: "84" },
      hard: { q: "23 × 15", a: "345" },
    },
  },
  {
    slug: "division",
    href: "/four-operations/division",
    label: "Bölme",
    symbol: "÷",
    tone: "purple",
    shortcut: "4",
    desc: "Parçalara ayır, en hızlı bölümü bul.",
    examples: {
      easy: { q: "42 ÷ 6", a: "7" },
      medium: { q: "96 ÷ 8", a: "12" },
      hard: { q: "225 ÷ 15", a: "15" },
    },
  },
];

export default function FourOperations() {
  const router = useRouter();
  const [level, setLevel] = useState("medium");
  const [bestScores, setBestScores] = useState({});

  const currentLevelObj = LEVELS.find((l) => l.id === level) || LEVELS[1];

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("lokasyon_math_records") || "{}");
      setBestScores(saved);
    } catch {
      // Hata durumunda sessiz geç
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      const op = OPERATIONS.find((item) => item.shortcut === e.key);
      if (op) {
        router.push(`${op.href}?level=${level}&duration=${currentLevelObj.duration}`);
      } else if (e.key === "Enter") {
        router.push(`/four-operations/mixed?level=${level}&duration=${currentLevelObj.duration}`);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [level, currentLevelObj.duration, router]);

  return (
    <section className={styles.mainSection} aria-labelledby="main-title">
      <div className={styles.container}>
        {/* Üst Başlık ve Lig Seçici */}
        <header className={styles.intro}>
          <div className={styles.liveTag}>
            <span className={styles.pulseDot} aria-hidden="true" />
            <span>Dört İşlem Arenası</span>
          </div>

          <h1 id="main-title" className={styles.title}>
            Zihnini hızlandır, <span className={styles.highlight}>rekorunu</span> parçala.
          </h1>

          {/* İnteraktif Lig / Zorluk Seçici */}
          <div className={styles.levelBar} role="tablist" aria-label="Zorluk seviyesi">
            {LEVELS.map((item) => {
              const isActive = level === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setLevel(item.id)}
                  className={`${styles.levelTab} ${isActive ? styles.activeLevel : ""}`}
                >
                  <span className={styles.levelName}>{item.label}</span>
                  <span className={styles.levelMeta}>{item.duration} sn</span>
                </button>
              );
            })}
          </div>
        </header>

        {/* 4 İşlem Kartları */}
        <ul className={styles.opGrid} role="list">
          {OPERATIONS.map((op) => {
            const record = bestScores[`${op.slug}_${level}`];
            const currentEx = op.examples[level];

            return (
              <li key={op.slug}>
                <Link
                  href={`${op.href}?level=${level}&duration=${currentLevelObj.duration}`}
                  className={`${styles.opCard} ${styles[op.tone]}`}
                  aria-label={`${op.label} - ${currentLevelObj.label} seviyesiyle başla`}
                >
                  {/* Üst Satır: 3D Sembol + Rekor / Tuş */}
                  <div className={styles.cardHeader}>
                    <div className={styles.symbolBox} aria-hidden="true">
                      <span>{op.symbol}</span>
                    </div>

                    <div className={styles.headerBadges}>
                      {record ? (
                        <span className={styles.recordChip}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
                          </svg>
                          {record}
                        </span>
                      ) : (
                        <span className={styles.readyChip}>Hazır</span>
                      )}
                      <kbd className={styles.keyHint} aria-hidden="true">
                        {op.shortcut}
                      </kbd>
                    </div>
                  </div>

                  {/* Orta: Başlık & Açıklama */}
                  <div className={styles.cardBody}>
                    <h2 className={styles.opLabel}>{op.label}</h2>
                    <p className={styles.opDesc}>{op.desc}</p>
                  </div>

                  {/* Alt: Hover'da Cevabı Gösteren İnteraktif Denklem */}
                  <div className={styles.cardFooter} aria-hidden="true">
                    <div className={styles.equationBox}>
                      <span className={styles.eqQuestion}>{currentEx.q} = ?</span>
                      <span className={styles.eqAnswer}>{currentEx.q} = {currentEx.a}</span>
                    </div>

                    <span className={styles.playBtn}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}

          {/* Karışık Mod - Final Arenası */}
          <li className={styles.mixedItem}>
            <Link
              href={`/four-operations/mixed?level=${level}&duration=${currentLevelObj.duration}`}
              className={styles.mixedCard}
              aria-label={`Karışık mod ${currentLevelObj.label} seviyesiyle yarışmaya başla`}
            >
              {/* Arka planda uçuşan dekoratif semboller */}
              <div className={styles.floatingArt} aria-hidden="true">
                <span>+</span>
                <span>−</span>
                <span>×</span>
                <span>÷</span>
              </div>

              <div className={styles.mixedLeft}>
                <div className={styles.mixedBadge}>
                  <span>⚡ COMBO MODU</span>
                </div>
                <h2 className={styles.mixedLabel}>Karışık Dört İşlem</h2>
                <p className={styles.mixedDesc}>
                  Toplama, çıkarma, çarpma ve bölme art arda gelir. Gerçek işlem hızın burada ölçülür.
                </p>
              </div>

              <div className={styles.mixedAction}>
                {bestScores[`mixed_${level}`] && (
                  <div className={styles.mixedRecord}>
                    <span className={styles.mixedRecordLabel}>REKORUN</span>
                    <span className={styles.mixedRecordValue}>{bestScores[`mixed_${level}`]} Puan</span>
                  </div>
                )}

                <span className={styles.mixedCta}>
                  Arenaya Gir
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              </div>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
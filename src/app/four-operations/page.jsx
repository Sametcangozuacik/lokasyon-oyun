"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { recordSlot, settingsKey, useRecords } from "@/lib/records";
import { writeJSON } from "@/lib/storage";
import styles from "./four-operations.module.scss";

const LEVELS = [
  { id: "kolay", label: "Çırak", sub: "Hızlı ısınma", duration: 45 },
  { id: "orta", label: "Usta", sub: "Dengeli tempo", duration: 60 },
  { id: "zor", label: "Efsane", sub: "Tam refleks", duration: 90 },
];

const OPERATIONS = [
  {
    id: "toplama",
    href: "/collection",
    label: "Toplama",
    symbol: "+",
    tone: "green",
    shortcut: "1",
    desc: "Sayıları hızla birleştir, seri yakala.",
    examples: {
      kolay: { q: "12 + 7", a: "19" },
      orta: { q: "48 + 37", a: "85" },
      zor: { q: "184 + 269", a: "453" },
    },
  },
  {
    id: "cikarma",
    href: "/subtraction",
    label: "Çıkarma",
    symbol: "−",
    tone: "blue",
    shortcut: "2",
    desc: "Aradaki farkı anında gör, hata yapma.",
    examples: {
      kolay: { q: "18 − 6", a: "12" },
      orta: { q: "73 − 28", a: "45" },
      zor: { q: "412 − 167", a: "245" },
    },
  },
  {
    id: "carpma",
    href: "/multiplication",
    label: "Çarpma",
    symbol: "×",
    tone: "orange",
    shortcut: "3",
    desc: "Çarpım tablosunu kas hafızasına dönüştür.",
    examples: {
      kolay: { q: "6 × 7", a: "42" },
      orta: { q: "14 × 6", a: "84" },
      zor: { q: "23 × 15", a: "345" },
    },
  },
  {
    id: "bolme",
    href: "/division",
    label: "Bölme",
    symbol: "÷",
    tone: "purple",
    shortcut: "4",
    desc: "Parçalara ayır, en hızlı bölümü bul.",
    examples: {
      kolay: { q: "42 ÷ 6", a: "7" },
      orta: { q: "96 ÷ 8", a: "12" },
      zor: { q: "225 ÷ 15", a: "15" },
    },
  },
];

const MIXED = { id: "karisik", href: "/mixed" };

/** Seçilen ligi, açılacak oyunun ayarı olarak kaydeder. */
const saveGameSettings = (gameId, league) =>
  writeJSON(settingsKey(gameId), { level: league.id, duration: league.duration });

export default function FourOperations() {
  const router = useRouter();
  const [level, setLevel] = useState("orta");

  const currentLevelObj = LEVELS.find((l) => l.id === level) || LEVELS[1];

  const slot = recordSlot(currentLevelObj.id, currentLevelObj.duration);
  const bestScores = {
    toplama: useRecords("toplama")[slot],
    cikarma: useRecords("cikarma")[slot],
    carpma: useRecords("carpma")[slot],
    bolme: useRecords("bolme")[slot],
    karisik: useRecords("karisik")[slot],
  };

  // 1-4 işlem seçer, Enter karışık modu açar
  useEffect(() => {
    const onKeyDown = (event) => {
      // Odaktaki bağlantı veya düğme kendi işini yapsın
      if (event.key === "Enter" && event.target.closest("a, button")) return;

      const operation = OPERATIONS.find((item) => item.shortcut === event.key);
      const target = operation ?? (event.key === "Enter" ? MIXED : null);
      if (!target) return;
      saveGameSettings(target.id, currentLevelObj);
      router.push(target.href);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentLevelObj, router]);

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
            const record = bestScores[op.id];
            const currentEx = op.examples[level];

            return (
              <li key={op.id}>
                <Link
                  href={op.href}
                  onClick={() => saveGameSettings(op.id, currentLevelObj)}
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
              href={MIXED.href}
              onClick={() => saveGameSettings(MIXED.id, currentLevelObj)}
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
                {bestScores.karisik && (
                  <div className={styles.mixedRecord}>
                    <span className={styles.mixedRecordLabel}>REKORUN</span>
                    <span className={styles.mixedRecordValue}>{bestScores.karisik} Puan</span>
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
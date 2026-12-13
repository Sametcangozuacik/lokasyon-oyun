"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.scss";

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const [shouldRenderLoader, setShouldRenderLoader] = useState(true);

  useEffect(() => {
    const hasVisited = sessionStorage.getItem("hasVisitedLokasyonOyun");
    const duration = hasVisited ? 400 : 1000;

    const timer = setTimeout(() => {
      setIsLoading(false);
      sessionStorage.setItem("hasVisitedLokasyonOyun", "true");
    }, duration);

    const removeTimer = setTimeout(() => {
      setShouldRenderLoader(false);
    }, duration + 650);

    return () => {
      clearTimeout(timer);
      clearTimeout(removeTimer);
    };
  }, []);

  return (
    <>
      {shouldRenderLoader && (
        <div
          className={`${styles.loaderWrapper} ${!isLoading ? styles.slideUp : ""}`}
          aria-hidden={!isLoading}
        >
          <div className={styles.loaderContent}>
            <div className={styles.emblem}>
              <div className={styles.arc}></div>
              <span className={styles.monogram}>LO</span>
            </div>

            <div className={styles.textGroup}>
              <span className={styles.logoText}>Lokasyon Oyun</span>
              <span className={styles.subText}>Eğitici Matematik Oyunları</span>
            </div>
          </div>
        </div>
      )}

      <main className={`${styles.main} ${!isLoading ? styles.mainVisible : ""}`}>
        {/* Sayfa içeriği buraya eklenecek */}
      </main>
    </>
  );
}
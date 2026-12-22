"use client";

import { useEffect, useState } from "react";
import MainSection from "../components/mainsection/MainSection";
import styles from "./page.module.scss";

const LOADER_CONFIG = {
  storageKey: "hasVisitedLokasyonOyun",
  firstVisitDuration: 1000,
  repeatVisitDuration: 400,
  exitAnimationDuration: 650,
};

function getHasVisited() {
  try {
    return Boolean(sessionStorage.getItem(LOADER_CONFIG.storageKey));
  } catch {
    return false;
  }
}

function setHasVisited() {
  try {
    sessionStorage.setItem(LOADER_CONFIG.storageKey, "true");
  } catch {
    // Gizli sekme veya depolama kısıtlamasında sessizce geç
  }
}

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(true);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const visited = getHasVisited();
    const delay = prefersReducedMotion
      ? 0
      : visited
        ? LOADER_CONFIG.repeatVisitDuration
        : LOADER_CONFIG.firstVisitDuration;

    const loadTimer = setTimeout(() => {
      setIsLoading(false);
      setHasVisited();
    }, delay);

    const unmountTimer = setTimeout(() => {
      setIsMounted(false);
    }, delay + (prefersReducedMotion ? 0 : LOADER_CONFIG.exitAnimationDuration));

    return () => {
      clearTimeout(loadTimer);
      clearTimeout(unmountTimer);
    };
  }, []);

  return (
    <>
      {isMounted && (
        <div
          className={`${styles.loaderWrapper} ${!isLoading ? styles.slideUp : ""}`}
          role="status"
          aria-live="polite"
          aria-hidden={!isLoading}
        >
          <div className={styles.loaderContent}>
            <div className={styles.emblem} aria-hidden="true">
              <div className={styles.arc} />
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
        <MainSection />
      </main>
    </>
  );
}
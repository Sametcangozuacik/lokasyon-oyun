"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FOUR_OPERATION_GAMES, GAMES } from "@/lib/games";
import logo from "../../../public/header/sametmathsicon.svg";
import logo1 from "../../../public/header/sametmathsicon1.svg";
import home from "../../../public/header/homeicon.svg";
import phone from "../../../public/header/phoneicon.svg";
import GamesPanel from "./GamesPanel";
import styles from "./header.module.scss";

const PLAY_HREF = "/four-operations";
const GAME_PATHS = new Set([PLAY_HREF, ...[...FOUR_OPERATION_GAMES, ...GAMES].map((g) => g.href)]);

function GamepadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M7.5 6h9a5.5 5.5 0 0 1 5.4 4.5l1 5.4a2.7 2.7 0 0 1-4.7 2.2L16.3 16H7.7l-1.9 2.1a2.7 2.7 0 0 1-4.7-2.2l1-5.4A5.5 5.5 0 0 1 7.5 6ZM7.25 8.5v1.75H5.5v1.5h1.75v1.75h1.5v-1.75h1.75v-1.5H8.75V8.5h-1.5ZM15 11.75a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3Zm2.5-3a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3Z"
      />
    </svg>
  );
}

function TrophyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M7 3h10v2h4v3a4.5 4.5 0 0 1-4.6 4.5A5.5 5.5 0 0 1 13 15.4V18h3.5v3h-9v-3H11v-2.6a5.5 5.5 0 0 1-3.4-2.9A4.5 4.5 0 0 1 3 8V5h4V3Zm0 4H5v1a2.5 2.5 0 0 0 2 2.45V7Zm10 0v3.45A2.5 2.5 0 0 0 19 8V7h-2Z"
      />
    </svg>
  );
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false); // telefon ve tablet menüsü
  const [gamesOpen, setGamesOpen] = useState(false); // masaüstü oyun listesi
  const [scrolled, setScrolled] = useState(false);

  const headerRef = useRef(null);
  const gamesButtonRef = useRef(null);
  const pathname = usePathname();
  const onGamePage = GAME_PATHS.has(pathname);

  const closeAll = () => {
    setMenuOpen(false);
    setGamesOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        closeAll();
      }
    };

    const handleEscape = (event) => {
      if (event.key !== "Escape") return;
      // Odak kapanan listenin içinde kaybolmasın
      if (event.target.closest?.("#games-panel")) gamesButtonRef.current?.focus();
      closeAll();
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    // Yalnızca mobil/masaüstü sınırı aşılınca kapanır
    const desktop = window.matchMedia("(min-width: 921px)");

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();
    desktop.addEventListener("change", closeAll);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      desktop.removeEventListener("change", closeAll);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const linkProps = (href) => ({
    href,
    className: `${styles.headerlink} ${pathname === href ? styles.active : ""}`,
    onClick: closeAll,
    "aria-current": pathname === href ? "page" : undefined,
  });

  return (
    <header
      className={`${styles.header} ${scrolled ? styles.scrolled : ""}`}
      ref={headerRef}
    >
      {/* Marka Logosu */}
      <Link href="/" className={styles.logoLink} onClick={closeAll}>
        {/* Tarayıcı yalnızca ekrana uygun logoyu indirir */}
        <picture>
          <source media="(max-width: 920px)" srcSet={logo1.src} />
          <Image
            className={styles.headerLogo}
            src={logo}
            alt="Lokasyon Oyun – Ana Sayfa"
            loading="eager"
          />
        </picture>
      </Link>

      <button
        type="button"
        className={`${styles.hamburger} ${menuOpen ? styles.active : ""}`}
        onClick={() => setMenuOpen((open) => !open)}
        aria-expanded={menuOpen}
        aria-controls="main-nav"
        aria-label="Menüyü Aç/Kapat"
      >
        <span className={styles.bars} aria-hidden="true" />
      </button>

      {/* Ana Navigasyon */}
      <nav
        id="main-nav"
        className={`${styles.navContainer} ${menuOpen ? styles.open : ""}`}
        aria-label="Ana menü"
      >
        <ul className={styles.link}>
          <li>
            <Link {...linkProps("/")}>
              <Image src={home} width={20} height={20} alt="" />
              <span>Anasayfa</span>
            </Link>
          </li>

          {/* Oyunlar: masaüstünde açılır liste, telefonda menünün altında açık durur */}
          <li
            className={styles.gamesItem}
            onBlur={(event) => {
              const next = event.relatedTarget;
              if (next && !event.currentTarget.contains(next)) setGamesOpen(false);
            }}
          >
            <button
              ref={gamesButtonRef}
              type="button"
              className={`${styles.headerlink} ${styles.gamesToggle} ${
                onGamePage ? styles.active : ""
              }`}
              onClick={() => setGamesOpen((open) => !open)}
              aria-expanded={gamesOpen}
              aria-controls="games-panel"
            >
              <GamepadIcon />
              <span>Oyunlar</span>
              <span className={styles.chevron} aria-hidden="true" />
            </button>
            <GamesPanel
              id="games-panel"
              open={gamesOpen}
              pathname={pathname}
              onNavigate={closeAll}
            />
          </li>

          <li>
            <Link {...linkProps("/leaderboard")}>
              <TrophyIcon />
              <span>Skor Tablosu</span>
            </Link>
          </li>

          <li>
            <Link {...linkProps("/bize-ulas")}>
              <Image src={phone} width={20} height={20} alt="" />
              <span>Bize Ulaş</span>
            </Link>
          </li>
        </ul>
      </nav>

      {/* Oyun sayfalarında telefonda gizlenir: yanlışlıkla basılıp oyun yarıda kalmasın */}
      <Link
        href={PLAY_HREF}
        className={`${styles.playBtn} ${onGamePage ? styles.playHidden : ""}`}
        onClick={closeAll}
      >
        <span>
          <span className={styles.playWide}>Hemen </span>Oyna
        </span>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
      </Link>
    </header>
  );
}

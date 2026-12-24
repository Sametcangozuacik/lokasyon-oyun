"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FOUR_OPERATION_GAMES, GAMES } from "@/lib/games";
import { searchGames } from "@/lib/search";
import styles from "./game-explorer.module.scss";

const ARENA = {
  href: "/four-operations",
  title: "Dört İşlem",
  desc: "Toplama, çıkarma, çarpma ve bölme",
  keywords: "arena karışık",
  featured: true,
};
const ALL_GAMES = [ARENA, ...GAMES, ...FOUR_OPERATION_GAMES];

/** Arama yapılmadan gösterilen oyunlar; değiştirmek için adresleri düzenlemek yeterli */
const QUICK_PICKS = [
  "/four-operations",
  "/multiplication-table",
  "/time-attack",
  "/memory-match",
  "/true-false",
  "/mental-math",
].map((href) => ALL_GAMES.find((game) => game.href === href));

function GameCard({ game }) {
  return (
    <Link
      href={game.href}
      className={`${styles.card} ${game.featured ? styles.featured : styles[game.tone]}`}
    >
      {game.featured ? (
        <span className={styles.symbols} aria-hidden="true">
          <span>+</span>
          <span>−</span>
          <span>×</span>
          <span>÷</span>
        </span>
      ) : (
        <span className={styles.icon} aria-hidden="true">
          {game.icon}
        </span>
      )}
      <span className={styles.arrow} aria-hidden="true">
        →
      </span>
      <span className={styles.text}>
        <span className={styles.title}>{game.title}</span>
        <span className={styles.desc}>{game.desc}</span>
      </span>
    </Link>
  );
}

export default function GameExplorer() {
  const router = useRouter();
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const isSearching = query.trim() !== "";
  const games = isSearching
    ? searchGames(ALL_GAMES, query)
    : showAll
      ? ALL_GAMES
      : QUICK_PICKS;

  const clear = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  return (
    <section className={styles.explorer} aria-labelledby="games-title">
      <div className={styles.head}>
        <h2 id="games-title" className={styles.heading}>
          {isSearching ? "Arama sonuçları" : showAll ? "Tüm oyunlar" : "Hızlı başla"}
        </h2>

        <form
          className={styles.search}
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            // Enter ilk sonucu açar
            if (isSearching && games.length > 0) router.push(games[0].href);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13Zm4.8 11.3L20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <input
            id="oyun-ara"
            ref={inputRef}
            type="text"
            inputMode="search"
            enterKeyHint="go"
            autoComplete="off"
            aria-label="Oyun ara"
            placeholder="Oyun ara: çarpma, hafıza…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => event.key === "Escape" && setQuery("")}
          />
          {query && (
            <button type="button" onClick={clear} aria-label="Aramayı temizle">
              ×
            </button>
          )}
        </form>
      </div>

      <p className={styles.srOnly} role="status">
        {isSearching && `${games.length} oyun bulundu`}
      </p>

      {games.length > 0 ? (
        <ul className={styles.grid}>
          {games.map((game) => (
            <li key={game.href}>
              <GameCard game={game} />
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <p>
            <strong>“{query.trim()}”</strong> için oyun bulamadık.
          </p>
          <button type="button" className={styles.moreBtn} onClick={clear}>
            Aramayı temizle
          </button>
        </div>
      )}

      {!isSearching && (
        <button
          type="button"
          className={styles.moreBtn}
          onClick={() => setShowAll((all) => !all)}
          aria-expanded={showAll}
        >
          {showAll ? "Daha az göster" : "Tüm oyunları göster"}
        </button>
      )}
    </section>
  );
}

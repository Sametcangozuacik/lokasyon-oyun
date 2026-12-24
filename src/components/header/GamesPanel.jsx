import Link from "next/link";
import { FOUR_OPERATION_GAMES, GAMES } from "@/lib/games";
import styles from "./header.module.scss";

function GameList({ games, pathname, onNavigate }) {
  return (
    <ul className={styles.gameList}>
      {games.map((game) => (
        <li key={game.href}>
          <Link
            href={game.href}
            className={`${styles.gameLink} ${styles[game.tone]}`}
            onClick={onNavigate}
            aria-current={pathname === game.href ? "page" : undefined}
          >
            <span className={styles.gameIcon} aria-hidden="true">
              {game.icon}
            </span>
            {game.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * Menüdeki oyun listesi. Oyunlar lib/games.js dosyasından gelir;
 * oraya eklenen yeni oyun burada kendiliğinden görünür.
 */
export default function GamesPanel({ id, open, pathname, onNavigate }) {
  return (
    <div id={id} className={`${styles.gamesPanel} ${open ? styles.panelOpen : ""}`}>
      <div className={styles.operationsGroup}>
        <Link
          href="/four-operations"
          className={styles.groupTitle}
          onClick={onNavigate}
          aria-current={pathname === "/four-operations" ? "page" : undefined}
        >
          Dört İşlem Arenası <span aria-hidden="true">→</span>
        </Link>
        <GameList games={FOUR_OPERATION_GAMES} pathname={pathname} onNavigate={onNavigate} />
      </div>
      <div className={styles.gamesGroup}>
        <p className={styles.groupTitle}>Diğer oyunlar</p>
        <GameList games={GAMES} pathname={pathname} onNavigate={onNavigate} />
      </div>
    </div>
  );
}

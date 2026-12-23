"use client";

import { useEffect, useReducer } from "react";
import {
  Confetti,
  GameHead,
  GameShell,
  HowTo,
  Hud,
  LevelPicker,
  ResultActions,
  ResultGrid,
  ResultScore,
  SoundButton,
  StartRow,
} from "@/components/game/GameParts";
import gameStyles from "@/components/game/game.module.scss";
import { pick, randomInt, shuffle } from "@/lib/random";
import { saveRecord, settingsKey, useRecords } from "@/lib/records";
import { useSound } from "@/lib/sound";
import { useStoredJSON, writeJSON } from "@/lib/storage";
import styles from "./memory-match.module.scss";

const GAME_ID = "hafiza";
const NO_SETTINGS = {};
const MISMATCH_MS = 1000;
const MOVE_PENALTY = 5;
const MIN_PAIR_POINTS = 5;

const LEVELS = [
  { key: "kolay", label: "Kolay", range: "6 çift", pairs: 6, points: 30, kinds: ["add"] },
  {
    key: "orta",
    label: "Orta",
    range: "8 çift",
    pairs: 8,
    points: 40,
    kinds: ["add", "subtract", "multiply"],
  },
  {
    key: "zor",
    label: "Zor",
    range: "10 çift",
    pairs: 10,
    points: 50,
    kinds: ["subtract", "multiply", "divide"],
  },
];

const HOW_TO = [
  "Her hamlede iki kart aç: birinde işlem, diğerinde sonucu yazar.",
  "Eşleşen kartlar açık kalır, eşleşmeyenler kapanır.",
  "Ne kadar az hamlede bitirirsen o kadar çok puan alırsın.",
];

const EXPRESSIONS = {
  add: () => {
    const [a, b] = [randomInt(2, 15), randomInt(2, 15)];
    return { text: `${a} + ${b}`, result: a + b };
  },
  subtract: () => {
    const [b, result] = [randomInt(2, 20), randomInt(2, 30)];
    return { text: `${b + result} − ${b}`, result };
  },
  multiply: () => {
    const [a, b] = [randomInt(2, 9), randomInt(2, 9)];
    return { text: `${a} × ${b}`, result: a * b };
  },
  divide: () => {
    const [b, result] = [randomInt(2, 9), randomInt(2, 12)];
    return { text: `${b * result} ÷ ${b}`, result };
  },
};

/** Sonuçları birbirinden farklı çiftler üretir ve karıştırır. */
function createDeck({ pairs, kinds }) {
  const byResult = new Map();
  while (byResult.size < pairs) {
    const { text, result } = EXPRESSIONS[pick(kinds)]();
    if (!byResult.has(result)) byResult.set(result, text);
  }
  return shuffle(
    [...byResult].flatMap(([result, text]) => [
      { id: `${result}-islem`, pair: result, text },
      { id: `${result}-sonuc`, pair: result, text: String(result) },
    ])
  );
}

const INITIAL_STATE = {
  phase: "menu", // menu | playing | over
  deck: [],
  open: [], // Bu hamlede açılan kartlar (en fazla 2)
  matched: [], // Eşleşen çiftler
  moves: 0,
  previousBest: 0,
};

function reducer(state, action) {
  switch (action.type) {
    case "start":
      return {
        ...INITIAL_STATE,
        phase: "playing",
        deck: action.deck,
        previousBest: action.previousBest,
      };
    case "openFirst":
      return { ...state, open: [action.card] };
    case "match":
      return {
        ...state,
        open: [],
        moves: state.moves + 1,
        matched: [...state.matched, action.card.pair],
      };
    case "mismatch":
      return { ...state, open: [...state.open, action.card], moves: state.moves + 1 };
    case "closeCards":
      return { ...state, open: [] };
    case "over":
      return { ...state, phase: "over" };
    case "menu":
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default function MemoryMatchGame() {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const { phase, deck, open, matched, moves } = state;
  const { soundOn, toggleSound, playSound } = useSound();

  const settings = useStoredJSON(settingsKey(GAME_ID), NO_SETTINGS);
  const level = LEVELS.find(({ key }) => key === settings.level) ?? LEVELS[0];
  const best = useRecords(GAME_ID)[level.key] || 0;

  const isComplete = deck.length > 0 && matched.length * 2 === deck.length;
  const extraMoves = Math.max(0, moves - level.pairs);
  const score = Math.max(
    level.pairs * MIN_PAIR_POINTS,
    level.pairs * level.points - extraMoves * MOVE_PENALTY
  );
  const isNewRecord = phase === "over" && score > state.previousBest;

  // Eşleşmeyen iki kartı kısa süre gösterip kapat
  useEffect(() => {
    if (open.length < 2) return undefined;
    const timer = setTimeout(() => dispatch({ type: "closeCards" }), MISMATCH_MS);
    return () => clearTimeout(timer);
  }, [open]);

  // Son eşleşme görülsün diye sonuç ekranına kısa gecikmeyle geç
  useEffect(() => {
    if (phase !== "playing" || !isComplete) return undefined;
    const timer = setTimeout(() => dispatch({ type: "over" }), 900);
    return () => clearTimeout(timer);
  }, [phase, isComplete]);

  useEffect(() => {
    if (phase === "over") saveRecord(GAME_ID, level.key, score);
  }, [phase, level.key, score]);

  const start = () => dispatch({ type: "start", deck: createDeck(level), previousBest: best });

  const openCard = (card) => {
    const [first] = open;
    if (open.length === 2 || first?.id === card.id || matched.includes(card.pair)) return;

    if (!first) {
      playSound("tick");
      dispatch({ type: "openFirst", card });
    } else if (first.pair === card.pair) {
      playSound(matched.length + 1 === level.pairs ? "streak" : "correct");
      dispatch({ type: "match", card });
    } else {
      playSound("wrong");
      dispatch({ type: "mismatch", card });
    }
  };

  if (phase === "menu") {
    return (
      <GameShell tone="purple" symbols={["?", "="]}>
        <section className={gameStyles.card} aria-labelledby="game-title">
          <GameHead
            titleId="game-title"
            icon="🃏"
            title="Hafıza Eşleştirme"
            float
            action={<SoundButton soundOn={soundOn} onToggle={toggleSound} />}
          >
            İşlem kartını sonucuyla eşleştir, kartların yerini aklında tut
          </GameHead>
          <LevelPicker
            levels={LEVELS}
            selected={level.key}
            onSelect={(key) => writeJSON(settingsKey(GAME_ID), { level: key })}
          />
          <StartRow best={best} onStart={start} />
          <HowTo items={HOW_TO} />
        </section>
      </GameShell>
    );
  }

  if (phase === "over") {
    return (
      <GameShell tone="purple" symbols={["?", "="]}>
        <section className={gameStyles.card} aria-labelledby="result-title">
          {isNewRecord && <Confetti />}
          <GameHead
            titleId="result-title"
            icon="🏆"
            title={isNewRecord ? "Yeni Rekor!" : "Hepsini Buldun!"}
            trophy
          >
            {level.label} · {level.range}
          </GameHead>
          <ResultScore score={score} />
          <ResultGrid
            items={[
              { label: "Hamle", value: moves },
              { label: "Çift", value: level.pairs },
              { label: "İsabet", value: `%${Math.round((level.pairs / moves) * 100)}` },
              { label: "Rekor", value: Math.max(best, score) },
            ]}
          />
          <ResultActions onReplay={start} onMenu={() => dispatch({ type: "menu" })} />
        </section>
      </GameShell>
    );
  }

  const openIds = open.map(({ id }) => id);

  return (
    <GameShell tone="purple" symbols={["?", "="]}>
      <section className={gameStyles.card} aria-label="Hafıza Eşleştirme">
        <Hud
          items={[
            { label: "Hamle", value: moves },
            { label: "Bulunan", value: `${matched.length} / ${level.pairs}` },
          ]}
        />
        <div className={styles.board}>
          {deck.map((card, i) => {
            const isMatched = matched.includes(card.pair);
            const isOpen = isMatched || openIds.includes(card.id);
            const isWrong = open.length === 2 && openIds.includes(card.id);
            return (
              <button
                key={card.id}
                type="button"
                className={`${styles.tile} ${isOpen ? styles.open : ""} ${
                  isMatched ? styles.matched : ""
                } ${isWrong ? styles.wrong : ""}`}
                onClick={() => openCard(card)}
                aria-label={isOpen ? card.text : `${i + 1}. kart, kapalı`}
                aria-disabled={isOpen}
              >
                <span className={styles.inner} aria-hidden="true">
                  <span className={styles.back}>?</span>
                  <span className={styles.front}>{isOpen ? card.text : ""}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div className={gameStyles.gameFooter}>
          <button type="button" className={gameStyles.ghostBtn} onClick={start}>
            ↻ Yeniden Başlat
          </button>
          <SoundButton soundOn={soundOn} onToggle={toggleSound} className={gameStyles.ghostBtn} />
          <button
            type="button"
            className={`${gameStyles.ghostBtn} ${gameStyles.ghostDanger}`}
            onClick={() => dispatch({ type: "menu" })}
          >
            ✕ Çık
          </button>
        </div>
      </section>
    </GameShell>
  );
}

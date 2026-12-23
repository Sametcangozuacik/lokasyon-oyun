"use client";

import { useEffect, useReducer, useRef } from "react";
import {
  Confetti,
  GameHead,
  GameShell,
  HowTo,
  Keypad,
  LevelPicker,
  ResultActions,
  ResultGrid,
  ResultScore,
  SoundButton,
  StartRow,
} from "@/components/game/GameParts";
import gameStyles from "@/components/game/game.module.scss";
import { randomInt } from "@/lib/random";
import { saveRecord, settingsKey, useRecords } from "@/lib/records";
import { useSound } from "@/lib/sound";
import { useStoredJSON, writeJSON } from "@/lib/storage";
import { useTouchDevice } from "@/lib/useTouchDevice";
import styles from "./number-guess.module.scss";

const GAME_ID = "sayi-tahmini";
const NO_SETTINGS = {};

const LEVELS = [
  { key: "kolay", label: "Kolay", range: "1 – 50", max: 50, attempts: 7, points: 10 },
  { key: "orta", label: "Orta", range: "1 – 100", max: 100, attempts: 8, points: 15 },
  { key: "zor", label: "Zor", range: "1 – 500", max: 500, attempts: 10, points: 20 },
];

const HOW_TO = [
  "Tahminini yaz ve Enter’a ya da Tahmin Et’e bas.",
  "Ok işareti gizli sayının daha büyük mü, daha küçük mü olduğunu söyler.",
  "Çubuk, gizli sayının hâlâ bulunabileceği aralığı gösterir.",
  "Ne kadar az tahminde bulursan o kadar çok puan alırsın.",
];

const INITIAL_STATE = {
  phase: "menu", // menu | playing | over
  secret: null,
  low: 1,
  high: 0,
  guesses: [],
  input: "",
  error: "",
  previousBest: 0,
};

function reducer(state, action) {
  switch (action.type) {
    case "start":
      return {
        ...INITIAL_STATE,
        phase: "playing",
        secret: action.secret,
        high: action.max,
        previousBest: action.previousBest,
      };
    case "input":
      return { ...state, input: action.value, error: "" };
    case "reject":
      return { ...state, input: "", error: action.error };
    case "guess":
      return {
        ...state,
        input: "",
        error: "",
        phase: action.isLast ? "over" : "playing",
        guesses: [...state.guesses, action.guess],
        low: action.guess < state.secret ? Math.max(state.low, action.guess + 1) : state.low,
        high: action.guess > state.secret ? Math.min(state.high, action.guess - 1) : state.high,
      };
    case "menu":
      return INITIAL_STATE;
    default:
      return state;
  }
}

/** Tahminin gizli sayıya yakınlığı */
function warmth(guess, secret, max) {
  const distance = Math.abs(guess - secret) / max;
  if (distance <= 0.04) return "Çok sıcak 🔥";
  if (distance <= 0.12) return "Sıcak ☀️";
  if (distance <= 0.3) return "Ilık 🌤️";
  return "Soğuk ❄️";
}

export default function NumberGuessGame() {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const { phase, secret, low, high, guesses, input, error } = state;
  const { soundOn, toggleSound, playSound } = useSound();
  const isTouch = useTouchDevice();
  const inputRef = useRef(null);

  const settings = useStoredJSON(settingsKey(GAME_ID), NO_SETTINGS);
  const level = LEVELS.find(({ key }) => key === settings.level) ?? LEVELS[0];
  const best = useRecords(GAME_ID)[level.key] || 0;

  const lastGuess = guesses.at(-1);
  const isWon = lastGuess !== undefined && lastGuess === secret;
  const attemptsLeft = level.attempts - guesses.length;
  const score = isWon ? (attemptsLeft + 1) * level.points : 0;
  const isNewRecord = phase === "over" && score > state.previousBest;

  useEffect(() => {
    if (phase === "playing") inputRef.current?.focus();
  }, [phase, guesses.length]);

  useEffect(() => {
    if (phase === "over") saveRecord(GAME_ID, level.key, score);
  }, [phase, level.key, score]);

  const start = () =>
    dispatch({
      type: "start",
      secret: randomInt(1, level.max),
      max: level.max,
      previousBest: best,
    });

  const changeInput = (rawValue) =>
    dispatch({
      type: "input",
      value: rawValue.replace(/\D/g, "").slice(0, String(level.max).length),
    });

  const submit = (value) => {
    if (value === "") return;
    const guess = Number(value);

    if (guess < 1 || guess > level.max) {
      dispatch({ type: "reject", error: `1 ile ${level.max} arasında bir sayı yaz.` });
      return;
    }
    if (guesses.includes(guess)) {
      dispatch({ type: "reject", error: `${guess} sayısını zaten denedin.` });
      return;
    }

    const isCorrect = guess === secret;
    const isLast = isCorrect || attemptsLeft === 1;
    if (isCorrect) playSound("streak");
    else playSound(isLast ? "over" : "wrong");
    dispatch({ type: "guess", guess, isLast });
  };

  if (phase === "menu") {
    return (
      <GameShell tone="blue" symbols={["?"]}>
        <section className={gameStyles.card} aria-labelledby="game-title">
          <GameHead
            titleId="game-title"
            icon="🎯"
            title="Sayı Tahmini"
            float
            action={<SoundButton soundOn={soundOn} onToggle={toggleSound} />}
          >
            Gizli sayıyı <strong>{level.attempts} hakta</strong> bul, ipuçlarını iyi kullan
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
      <GameShell tone="blue" symbols={["?"]}>
        <section className={gameStyles.card} aria-labelledby="result-title">
          {isNewRecord && <Confetti />}
          <GameHead
            titleId="result-title"
            icon={isWon ? "🏆" : "🎯"}
            title={isNewRecord ? "Yeni Rekor!" : isWon ? "Bildin!" : "Hakkın Bitti"}
            trophy={isWon}
          >
            Gizli sayı: <strong>{secret}</strong>
          </GameHead>
          <ResultScore score={score} />
          <ResultGrid
            items={[
              { label: "Tahmin", value: guesses.length },
              { label: "Kalan Hak", value: attemptsLeft },
              { label: "Aralık", value: level.range },
              { label: "Rekor", value: Math.max(best, score) },
            ]}
          />
          <ResultActions onReplay={start} onMenu={() => dispatch({ type: "menu" })} />
        </section>
      </GameShell>
    );
  }

  const isHigher = lastGuess < secret;

  return (
    <GameShell tone="blue" symbols={["?"]}>
      <section className={gameStyles.card} aria-label="Sayı Tahmini">
        <div className={styles.attempts}>
          <span>
            Kalan hak: <strong>{attemptsLeft}</strong>
          </span>
          <span className={styles.attemptDots} aria-hidden="true">
            {Array.from({ length: level.attempts }, (_, i) => (
              <i key={i} className={i < attemptsLeft ? styles.attemptOn : ""} />
            ))}
          </span>
        </div>

        <form
          className={gameStyles.questionBox}
          onSubmit={(event) => {
            event.preventDefault();
            submit(input);
          }}
        >
          <div className={styles.hint} aria-live="polite">
            {lastGuess === undefined ? (
              <p className={styles.hintText}>Aklımdan bir sayı tuttum</p>
            ) : (
              <>
                <p key={guesses.length} className={styles.hintText}>
                  {isHigher ? "↑ Daha büyük" : "↓ Daha küçük"}
                </p>
                <p className={styles.hintMeta}>
                  {lastGuess} · {warmth(lastGuess, secret, level.max)}
                </p>
              </>
            )}
          </div>

          <div className={styles.range}>
            <div className={styles.rangeTrack}>
              <div
                className={styles.rangeFill}
                style={{
                  left: `${((low - 1) / level.max) * 100}%`,
                  width: `${((high - low + 1) / level.max) * 100}%`,
                }}
              />
            </div>
            <p className={styles.rangeLabel}>
              <strong>{low}</strong> ile <strong>{high}</strong> arasında
            </p>
          </div>

          <div className={styles.guessRow}>
            <input
              ref={inputRef}
              className={gameStyles.answerInput}
              type="text"
              inputMode={isTouch ? "none" : "numeric"}
              autoComplete="off"
              aria-label="Tahminin"
              placeholder="?"
              value={input}
              onChange={(event) => changeInput(event.target.value)}
            />
            <button type="submit" className={gameStyles.primaryBtn} disabled={input === ""}>
              Tahmin Et
            </button>
          </div>
          <p className={styles.error} role="alert">
            {error}
          </p>
        </form>

        {guesses.length > 0 && (
          <ol className={styles.history} aria-label="Önceki tahminler">
            {guesses.map((guess) => (
              <li key={guess}>
                {guess}{" "}
                <span aria-label={guess < secret ? "daha büyük" : "daha küçük"}>
                  {guess < secret ? "↑" : "↓"}
                </span>
              </li>
            ))}
          </ol>
        )}

        <Keypad value={input} onChange={changeInput} onEnter={submit} />

        <div className={gameStyles.gameFooter}>
          <SoundButton
            soundOn={soundOn}
            onToggle={toggleSound}
            className={gameStyles.ghostBtn}
          />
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

"use client";

import { useEffect, useRef } from "react";
import { clockLabel, durationLabel } from "@/lib/format";
import { recordSlot, settingsKey, useRecords } from "@/lib/records";
import { useSound } from "@/lib/sound";
import { useStoredJSON, writeJSON } from "@/lib/storage";
import { useTouchDevice } from "@/lib/useTouchDevice";
import DurationPicker, { clampDuration, DEFAULT_DURATION } from "./DurationPicker";
import {
  ChoiceButtons,
  Confetti,
  GameHead,
  GameShell,
  HowTo,
  Hud,
  Keypad,
  LevelPicker,
  ResultActions,
  ResultGrid,
  ResultScore,
  SoundButton,
  StartRow,
  TimeBar,
} from "./GameParts";
import { getMultiplier, useMathRace } from "./useMathRace";
import styles from "./game.module.scss";

const NO_SETTINGS = {};
const OPERATOR = /^[+−×÷?]$/;

/** "12 + 4 × 3" metnini parçalar; işlem işaretleri renklendirilir. */
function Expression({ text, showEquals }) {
  const tokens = text.split(" ");
  return (
    <span className={`${styles.expression} ${tokens.length > 3 ? styles.expressionLong : ""}`}>
      {tokens.map((token, i) => (
        <span key={i} className={OPERATOR.test(token) ? styles.operator : ""}>
          {token}
        </span>
      ))}
      {showEquals && <span className={styles.equals}>=</span>}
    </span>
  );
}

/** Adımları tek tek gösterir, hepsi bitince sonucu sorar. */
function StepReveal({ steps, revealed }) {
  const isDone = revealed >= steps.length;
  return (
    <span className={styles.stepReveal}>
      <span key={revealed} className={styles.stepValue}>
        {isDone ? "Sonuç?" : steps[revealed]}
      </span>
      <span className={styles.stepDots} aria-hidden="true">
        {steps.map((_, i) => (
          <i key={i} className={i <= revealed ? styles.dotOn : ""} />
        ))}
      </span>
    </span>
  );
}

/**
 * Süreli matematik oyunu ekranı.
 *
 * game = {
 *   id, title, icon, tone, symbols, lead, howTo,
 *   points,                          // doğru cevap başına temel puan
 *   levelLegend, levels,             // [{ key, label, range | short, clock?, stepMs? }]
 *   createQuestion(level, correct),  // → { text, answer, steps? }
 *   showEquals,                      // sorunun sonuna "=" konur (varsayılan: true)
 *   choices,                         // yazmak yerine seçilen cevaplar:
 *                                    // [{ value, label, shortcut, shortcutLabel, tone? }]
 * }
 */
export default function MathRace({ game }) {
  const { soundOn, toggleSound, playSound } = useSound();
  const isTouch = useTouchDevice();
  const inputRef = useRef(null);
  const { choices, showEquals = true } = game;
  const answerLabel = (value) =>
    choices?.find((choice) => String(choice.value) === String(value))?.label ?? value;

  const settings = useStoredJSON(settingsKey(game.id), NO_SETTINGS);
  const level = game.levels.find(({ key }) => key === settings.level) ?? game.levels[0];
  const duration = level.clock
    ? null
    : clampDuration(Number(settings.duration) || DEFAULT_DURATION);
  const slot = recordSlot(level.key, duration);
  const best = useRecords(game.id)[slot] || 0;

  const race = useMathRace({ game, level, duration, slot, best, playSound });
  const { phase, question, questionId, stats, feedback, timeLeft, mistakes } = race;

  const saveSettings = (changes) =>
    writeJSON(settingsKey(game.id), { level: level.key, duration, ...changes });

  useEffect(() => {
    if (phase === "playing") inputRef.current?.focus();
  }, [phase, questionId]);

  const levelSummary = duration ? `${level.label} · ${durationLabel(duration)}` : level.label;

  if (phase === "menu") {
    return (
      <GameShell tone={game.tone} symbols={game.symbols}>
        <section className={styles.card} aria-labelledby="game-title">
          <GameHead
            titleId="game-title"
            icon={game.icon}
            title={game.title}
            float
            action={<SoundButton soundOn={soundOn} onToggle={toggleSound} />}
          >
            {game.lead}
          </GameHead>
          <LevelPicker
            legend={game.levelLegend}
            levels={game.levels}
            selected={level.key}
            onSelect={(key) => saveSettings({ level: key })}
          />
          {duration && (
            <DurationPicker
              duration={duration}
              onChange={(value) => saveSettings({ duration: value })}
            />
          )}
          <StartRow best={best} onStart={race.start} />
          <HowTo items={game.howTo} />
        </section>
      </GameShell>
    );
  }

  if (phase === "countdown") {
    return (
      <GameShell tone={game.tone} symbols={game.symbols}>
        <section className={`${styles.card} ${styles.countdownCard}`}>
          <p className={styles.countdownHint}>Hazır ol!</p>
          <span
            key={race.countdown}
            className={`${styles.countdownNumber} ${race.countdown > 0 ? "" : styles.countdownGo}`}
            aria-live="assertive"
          >
            {race.countdown > 0 ? race.countdown : "Başla!"}
          </span>
          <p className={styles.countdownMeta}>{levelSummary}</p>
        </section>
      </GameShell>
    );
  }

  if (phase === "over") {
    const answered = stats.correct + stats.wrong;
    const accuracy = answered > 0 ? Math.round((stats.correct / answered) * 100) : 0;
    const perMinute = (stats.correct / race.playedSeconds) * 60;

    return (
      <GameShell tone={game.tone} symbols={game.symbols}>
        <section className={styles.card} aria-labelledby="result-title">
          {race.isNewRecord && <Confetti />}
          <GameHead
            titleId="result-title"
            icon={race.isNewRecord ? "🏆" : "⏱"}
            title={race.isNewRecord ? "Yeni Rekor!" : "Süre Doldu!"}
            trophy={race.isNewRecord}
          >
            {levelSummary}
          </GameHead>
          <ResultScore score={stats.score} />
          <ResultGrid
            items={[
              { label: "Doğru", value: stats.correct },
              { label: "Yanlış", value: stats.wrong },
              { label: "İsabet", value: `%${accuracy}` },
              { label: "En Uzun Seri", value: stats.bestStreak },
            ]}
          />
          <p className={styles.bestLine}>
            {level.clock && (
              <>
                <strong>{durationLabel(Math.round(race.playedSeconds))}</strong> dayandın ·{" "}
              </>
            )}
            Dakikada{" "}
            <strong>
              {perMinute.toLocaleString("tr-TR", {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}
            </strong>{" "}
            doğru · Rekorun: <strong>{Math.max(best, stats.score)}</strong>
          </p>
          {mistakes.length > 0 && (
            <details className={styles.howTo}>
              <summary>Hata İncelemesi ({mistakes.length} soru)</summary>
              <ul>
                {mistakes.map((mistake, i) => (
                  <li key={i}>
                    {mistake.text} {showEquals ? "=" : "→"}{" "}
                    <strong>{answerLabel(mistake.answer)}</strong> (Senin cevabın:{" "}
                    {answerLabel(mistake.userAnswer)})
                  </li>
                ))}
              </ul>
            </details>
          )}
          <ResultActions onReplay={race.start} onMenu={race.exit} />
        </section>
      </GameShell>
    );
  }

  const isPaused = phase === "paused";
  const isWrong = feedback === "wrong";
  const multiplier = getMultiplier(stats.streak);
  const timeWarning = timeLeft <= Math.min(10, race.maxSeconds * 0.2);

  const boxClass = [
    styles.questionBox,
    race.isHot && styles.hotBox,
    feedback === "correct" && styles.flashCorrect,
    isWrong && styles.shakeWrong,
    isPaused && styles.isPaused,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <GameShell tone={game.tone} symbols={game.symbols}>
      <section className={styles.card} aria-label={game.title}>
        <Hud
          items={[
            { label: "Puan", value: stats.score },
            {
              label: multiplier > 1 ? `Seri (x${multiplier})` : "Seri",
              value: stats.streak > 0 ? `🔥 ${stats.streak}` : "0",
              state: stats.streak >= 3 ? "hot" : undefined,
            },
            {
              label: "Süre",
              value: clockLabel(timeLeft),
              state: timeWarning ? "warning" : undefined,
            },
          ]}
        />
        <TimeBar timeLeft={timeLeft} maxSeconds={race.maxSeconds} warning={timeWarning} />

        <div className={styles.stage}>
          <form
            className={boxClass}
            aria-hidden={isPaused}
            onSubmit={(event) => {
              event.preventDefault();
              race.submit(race.input);
            }}
          >
            <p key={questionId} className={styles.question} aria-live="polite">
              {question.steps ? (
                <StepReveal steps={question.steps} revealed={race.revealed} />
              ) : (
                <Expression text={question.text} showEquals={showEquals} />
              )}
            </p>
            {choices ? (
              <ChoiceButtons
                choices={choices}
                onChoose={race.submit}
                disabled={!race.canAnswer}
              />
            ) : (
              <input
                ref={inputRef}
                className={styles.answerInput}
                type="text"
                inputMode={isTouch ? "none" : "numeric"}
                autoComplete="off"
                aria-label="Cevabın"
                placeholder="?"
                value={race.input}
                onChange={(event) => race.changeInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Tab" || event.shiftKey) return;
                  event.preventDefault();
                  race.skip();
                }}
                readOnly={!race.canAnswer}
                disabled={isPaused}
              />
            )}
            <p className={styles.feedbackText} aria-live="assertive">
              {isWrong && (
                <>
                  Doğru cevap: <strong>{answerLabel(question.answer)}</strong>
                </>
              )}
              {feedback === "correct" && "Doğru! ✓"}
            </p>
          </form>

          {race.popup && (
            <div className={styles.popupLayer} aria-hidden="true">
              <span key={race.popup.id} className={styles.popup}>
                {race.popup.text}
              </span>
            </div>
          )}
          {race.toast && (
            <div key={race.toast.id} className={styles.toast} role="status">
              {race.toast.text}
            </div>
          )}
        </div>

        {!choices && (
          <Keypad
            value={race.input}
            onChange={race.changeInput}
            onEnter={race.submit}
            disabled={!race.canAnswer}
          />
        )}

        {isPaused && (
          <div className={styles.pauseOverlay} role="dialog" aria-label="Oyun duraklatıldı">
            <span className={styles.pauseIcon} aria-hidden="true">
              ❚❚
            </span>
            <p className={styles.pauseTitle}>Duraklatıldı</p>
            <p className={styles.pauseMeta}>Kalan süre: {durationLabel(Math.ceil(timeLeft))}</p>
            <div className={styles.actions}>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={race.resume}
                autoFocus
              >
                ▶ Devam Et
              </button>
              <button type="button" className={styles.secondaryBtn} onClick={race.start}>
                ↻ Yeniden Başlat
              </button>
              <button type="button" className={styles.secondaryBtn} onClick={race.exit}>
                ✕ Çık
              </button>
            </div>
          </div>
        )}

        <div className={styles.gameFooter}>
          <button type="button" className={styles.ghostBtn} onClick={race.pause}>
            ❚❚ Duraklat
          </button>
          <button
            type="button"
            className={styles.ghostBtn}
            onClick={race.skip}
            disabled={isWrong}
            title={choices ? "Soruyu Pas Geç" : "Soruyu Pas Geç (Tab)"}
          >
            ⏭ Pas Geç
          </button>
          <SoundButton soundOn={soundOn} onToggle={toggleSound} className={styles.ghostBtn} />
          <button
            type="button"
            className={`${styles.ghostBtn} ${styles.ghostDanger}`}
            onClick={race.exit}
          >
            ✕ Çık
          </button>
        </div>
      </section>
    </GameShell>
  );
}

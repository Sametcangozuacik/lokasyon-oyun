import { useEffect, useEffectEvent } from "react";
import Link from "next/link";
import { clockLabel } from "@/lib/format";
import styles from "./game.module.scss";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "delete", "0", "enter"];
const KEY_FACES = {
  delete: { face: "⌫", label: "Sil", className: styles.keyDel },
  enter: { face: "✓", label: "Onayla", className: styles.keyOk },
};

const CONFETTI = Array.from({ length: 36 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  animationDelay: `${((i * 13) % 20) / 20}s`,
  animationDuration: `${1.8 + ((i * 7) % 10) / 10}s`,
  background: `hsl(${(i * 47) % 360} 85% 58%)`,
}));

/** Oyunların ortak sayfa zemini. `tone`: green | blue | orange | purple | rose */
export function GameShell({ tone, symbols, children }) {
  return (
    <div className={`${styles.page} ${styles[tone]}`}>
      <div className={styles.bgDecor} aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i}>{symbols[i % symbols.length]}</span>
        ))}
      </div>
      <div className={styles.shell}>{children}</div>
    </div>
  );
}

export function GameHead({ titleId, icon, title, trophy = false, float = false, action, children }) {
  return (
    <div className={styles.menuHead}>
      <span
        className={`${styles.symbolBadge} ${float ? styles.badgeFloat : ""} ${
          trophy ? styles.badgeTrophy : ""
        }`}
        aria-hidden="true"
      >
        {icon}
      </span>
      <div className={styles.menuHeadText}>
        <h1 id={titleId} className={styles.title}>
          {title}
        </h1>
        <p className={styles.lead}>{children}</p>
      </div>
      {action}
    </div>
  );
}

export function SoundButton({ soundOn, onToggle, className = styles.soundToggle }) {
  return (
    <button
      type="button"
      className={className}
      onClick={onToggle}
      aria-label={soundOn ? "Sesi Kapat" : "Sesi Aç"}
    >
      {soundOn ? "🔊" : "🔇"}
    </button>
  );
}

/** Üç zorluk seviyesi kart olarak, daha uzun listeler (ör. tablolar) çip olarak gösterilir. */
export function LevelPicker({ legend = "Zorluk", levels, selected, onSelect }) {
  const asCards = levels.length <= 3;

  return (
    <fieldset className={`${styles.group} ${styles.stagger}`} style={{ "--i": 1 }}>
      <legend className={styles.groupLegend}>{legend}</legend>
      <div className={asCards ? styles.levelGrid : styles.chipRow}>
        {levels.map((level, i) => {
          const isSelected = level.key === selected;
          return (
            <button
              key={level.key}
              type="button"
              className={`${asCards ? styles.levelBtn : styles.chip} ${
                isSelected ? styles.selected : ""
              }`}
              onClick={() => onSelect(level.key)}
              aria-pressed={isSelected}
              aria-label={asCards ? undefined : level.label}
            >
              {asCards ? (
                <>
                  <span className={styles.levelDots} aria-hidden="true">
                    {levels.map((_, dot) => (
                      <i key={dot} className={dot <= i ? styles.dotOn : ""} />
                    ))}
                  </span>
                  <span className={styles.levelName}>{level.label}</span>
                  <span className={styles.levelRange}>{level.range}</span>
                </>
              ) : (
                level.short
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function StartRow({ best, onStart }) {
  return (
    <div className={`${styles.startRow} ${styles.stagger}`} style={{ "--i": 3 }}>
      <div className={styles.bestPill}>
        <span aria-hidden="true">🏆</span>
        <span>
          Rekor: <strong>{best || "—"}</strong>
        </span>
      </div>
      <button
        type="button"
        className={`${styles.primaryBtn} ${styles.startBtn}`}
        onClick={onStart}
      >
        Oyunu Başlat{" "}
        <span className={styles.btnArrow} aria-hidden="true">
          →
        </span>
      </button>
    </div>
  );
}

export function HowTo({ items }) {
  return (
    <details className={`${styles.howTo} ${styles.stagger}`} style={{ "--i": 4 }}>
      <summary>Nasıl oynanır?</summary>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </details>
  );
}

/** Seçenekli cevaplar. Her seçenek klavyeden `shortcut` tuşuyla da verilebilir. */
export function ChoiceButtons({ choices, onChoose, disabled }) {
  const handleKey = useEffectEvent((event) => {
    const choice = choices.find(({ shortcut }) => shortcut === event.key);
    if (!choice || disabled || event.repeat) return;
    event.preventDefault();
    onChoose(choice.value);
  });

  useEffect(() => {
    const onKeyDown = (event) => handleKey(event);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className={styles.choiceRow}>
      {choices.map((choice) => (
        <button
          key={choice.value}
          type="button"
          className={`${styles.choice} ${styles[choice.tone] ?? ""}`}
          onClick={() => onChoose(choice.value)}
          disabled={disabled}
        >
          {choice.label}
          <kbd aria-hidden="true">{choice.shortcutLabel}</kbd>
        </button>
      ))}
    </div>
  );
}

/** Üstteki bilgi kutuları: [{ label, value, state? }] — state: hot | warning */
export function Hud({ items }) {
  const stateClass = { hot: styles.statHot, warning: styles.statWarning };
  return (
    <div className={styles.hud}>
      {items.map(({ label, value, state }) => (
        <div key={label} className={`${styles.stat} ${stateClass[state] ?? ""}`}>
          <span className={styles.statLabel}>{label}</span>
          <span key={value} className={`${styles.statValue} ${state ? "" : styles.bump}`}>
            {value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function TimeBar({ timeLeft, maxSeconds, warning }) {
  return (
    <div
      className={`${styles.timeBar} ${warning ? styles.timeBarWarning : ""}`}
      role="progressbar"
      aria-label="Kalan süre"
      aria-valuemin={0}
      aria-valuemax={maxSeconds}
      aria-valuenow={Math.ceil(timeLeft)}
      aria-valuetext={clockLabel(timeLeft)}
    >
      <div
        className={styles.timeFill}
        style={{ width: `${Math.min(100, (timeLeft / maxSeconds) * 100)}%` }}
      />
    </div>
  );
}

/** Yalnızca dokunmatik cihazlarda görünen tuş takımı */
export function Keypad({ value, onChange, onEnter, disabled }) {
  const press = (key) => {
    if (key === "enter") onEnter(value);
    else if (key === "delete") onChange(value.slice(0, -1));
    else onChange(value + key);
  };

  return (
    <div className={styles.keypad} role="group" aria-label="Sayı tuşları">
      {KEYS.map((key) => {
        const special = KEY_FACES[key];
        return (
          <button
            key={key}
            type="button"
            className={`${styles.key} ${special?.className ?? ""}`}
            onClick={() => press(key)}
            disabled={disabled}
            aria-label={special?.label}
          >
            {special?.face ?? key}
          </button>
        );
      })}
    </div>
  );
}

export function Confetti() {
  return (
    <div className={styles.confetti} aria-hidden="true">
      {CONFETTI.map((style, i) => (
        <span key={i} style={style} />
      ))}
    </div>
  );
}

export function ResultScore({ score }) {
  return (
    <div className={styles.finalScore}>
      <span className={styles.finalScoreValue}>{score}</span>
      <span className={styles.finalScoreLabel}>puan</span>
    </div>
  );
}

export function ResultGrid({ items }) {
  return (
    <div className={styles.resultGrid}>
      {items.map(({ label, value }, i) => (
        <div
          key={label}
          className={styles.resultItem}
          style={{ animationDelay: `${0.15 + i * 0.08}s` }}
        >
          <span className={styles.resultValue}>{value}</span>
          <span className={styles.resultLabel}>{label}</span>
        </div>
      ))}
    </div>
  );
}

export function ResultActions({ onReplay, onMenu }) {
  return (
    <>
      <div className={styles.actions}>
        <button type="button" className={styles.primaryBtn} onClick={onReplay} autoFocus>
          ↻ Tekrar Oyna
        </button>
        <button type="button" className={styles.secondaryBtn} onClick={onMenu}>
          ⚙ Ayarları Değiştir
        </button>
      </div>
      <Link href="/" className={styles.backLink}>
        ← Ana sayfaya dön
      </Link>
    </>
  );
}

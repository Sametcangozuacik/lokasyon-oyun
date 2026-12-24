"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./mini-quiz.module.scss";

const QUESTIONS = [
  { text: "7 × 8", answer: 56, choices: [54, 56, 64] },
  { text: "48 + 37", answer: 85, choices: [85, 75, 95] },
  { text: "96 ÷ 8", answer: 12, choices: [14, 16, 12] },
  { text: "73 − 28", answer: 45, choices: [55, 45, 35] },
  { text: "6 + 4 × 5", answer: 26, choices: [26, 50, 34] },
];
const NEXT_DELAY = 1000;

/** Tanıtım alanındaki beş soruluk deneme. Puan kaydedilmez. */
export default function MiniQuiz() {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [correct, setCorrect] = useState(0);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const question = QUESTIONS[index];
  const isDone = !question;
  const isRight = picked === question?.answer;

  const pick = (choice) => {
    if (picked !== null) return;
    setPicked(choice);
    if (choice === question.answer) setCorrect((count) => count + 1);
    timer.current = setTimeout(() => {
      setPicked(null);
      setIndex((i) => i + 1);
    }, NEXT_DELAY);
  };

  const restart = () => {
    setIndex(0);
    setCorrect(0);
  };

  const choiceClass = (choice) => {
    if (picked === null) return styles.choice;
    if (choice === question.answer) return `${styles.choice} ${styles.right}`;
    return `${styles.choice} ${choice === picked ? styles.wrong : styles.faded}`;
  };

  return (
    <section className={styles.quiz} aria-labelledby="quiz-title">
      <div className={styles.top}>
        <h2 id="quiz-title">{isDone ? "Isınma bitti!" : "Isınma turu"}</h2>
        <span className={styles.dots} role="img" aria-label={`5 sorudan ${index} tanesi bitti`}>
          {QUESTIONS.map(({ text }, i) => (
            <i key={text} className={i < index ? styles.dotDone : i === index ? styles.dotNow : ""} />
          ))}
        </span>
      </div>

      {isDone ? (
        <div className={styles.result}>
          <p className={styles.score} role="status">
            {QUESTIONS.length} soruda <strong>{correct}</strong> doğru
          </p>
          <p className={styles.feedback}>Şimdi aynı hızı süreye karşı dene.</p>
          <div className={styles.resultActions}>
            <Link href="/time-attack" className={styles.go}>
              Zamana Karşı Oyna
            </Link>
            <button type="button" className={styles.again} onClick={restart}>
              Tekrar dene
            </button>
          </div>
        </div>
      ) : (
        <>
          <p key={index} className={styles.question}>
            {question.text} <span>=</span>{" "}
            <b className={picked === null ? "" : styles.filled}>
              {picked === null ? "?" : question.answer}
            </b>
          </p>
          <div className={styles.choices}>
            {question.choices.map((choice) => (
              <button
                key={choice}
                type="button"
                className={choiceClass(choice)}
                onClick={() => pick(choice)}
                aria-disabled={picked !== null}
              >
                {choice}
              </button>
            ))}
          </div>
          <p className={styles.feedback} aria-live="polite">
            {picked === null
              ? "Doğru cevaba dokun"
              : isRight
                ? "Doğru! ✓"
                : `Doğru cevap: ${question.answer}`}
          </p>
        </>
      )}
    </section>
  );
}

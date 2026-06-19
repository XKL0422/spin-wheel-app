"use client";
import { useState, useEffect, useCallback } from "react";

const WORD_LIST = [
  "APPLE","BRAIN","CRANE","DRAFT","EARTH","FLAME","GRACE","HEART","INPUT","JOKER",
  "KNIFE","LIGHT","MONTH","NIGHT","OLIVE","PIANO","QUEEN","RIVER","STONE","THINK",
  "ULTRA","VIVID","WATCH","XENON","YACHT","ZEBRA","ANGEL","BLEND","CHESS","DRIVE",
  "EAGLE","FROST","GRIND","HONEY","INDEX","JEWEL","KARMA","LEMON","MANGO","NOVEL",
  "OCEAN","PLANT","QUEST","RADAR","SHELF","TIGER","UNITY","VAPOR","WHEAT","YIELD",
  "ABUSE","ALIGN","ALLOW","AMONG","ANGRY","ANKLE","ARMED","BASIC","BEACH","BIRTH",
  "BLACK","BLADE","BLANK","BLAST","BLAZE","BLEED","BLEND","BLESS","BLIND","BLOCK",
  "BLOOD","BLOOM","BLOWN","BOARD","BOOST","BOUND","BRAIN","BRAND","BRAVE","BREAK",
  "BREED","BRICK","BRIEF","BRING","BROAD","BROKE","BROWN","BUILD","BUILT","BURST",
  "CARRY","CATCH","CAUSE","CHAIN","CHAIR","CHALK","CHAMP","CHAOS","CHARM","CHART",
  "CHEAP","CHECK","CHEEK","CHEER","CHILD","CHILL","CHOSE","CIVIL","CLAIM","CLASS",
  "CLEAN","CLEAR","CLERK","CLICK","CLIFF","CLIMB","CLING","CLOCK","CLONE","CLOSE",
  "CLOUD","COACH","COAST","COLOR","COMMA","CORAL","COUNT","COURT","COVER","CRAFT",
  "CRASH","CREAM","CREEK","CREPT","CROSS","CROWD","CROWN","CRUSH","CRUST","DAILY",
];

const KEYBOARD_ROWS = [
  ["Q","W","E","R","T","Y","U","I","O","P"],
  ["A","S","D","F","G","H","J","K","L"],
  ["ENTER","Z","X","C","V","B","N","M","⌫"],
];

const MAX_GUESSES = 5;
const WORD_LENGTH = 5;

function getTileState(guess, answer, index) {
  const letter = guess[index];
  if (!letter) return "empty";
  if (letter === answer[index]) return "correct";
  if (answer.includes(letter)) return "present";
  return "absent";
}

function getLetterStates(guesses, answer) {
  const states = {};
  guesses.forEach((guess) => {
    for (let i = 0; i < guess.length; i++) {
      const letter = guess[i];
      const cur = states[letter];
      const next = getTileState(guess, answer, i);
      if (cur === "correct") continue;
      if (next === "correct") { states[letter] = "correct"; continue; }
      if (cur === "present") continue;
      states[letter] = next;
    }
  });
  return states;
}

export default function WordleGame() {
  const [answer, setAnswer] = useState(() => WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)]);
  const [guesses, setGuesses] = useState([]);
  const [current, setCurrent] = useState("");
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [shake, setShake] = useState(false);
  const [revealed, setRevealed] = useState([]);
  const [message, setMessage] = useState("");

  const letterStates = getLetterStates(guesses, answer);

  const showMessage = (msg, duration = 1800) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), duration);
  };

  const submitGuess = useCallback(() => {
    if (current.length < WORD_LENGTH) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      showMessage("請輸入 5 個字母");
      return;
    }


    const newGuesses = [...guesses, current];
    setGuesses(newGuesses);
    setCurrent("");

    // reveal animation per tile
    const rowIndex = newGuesses.length - 1;
    for (let i = 0; i < WORD_LENGTH; i++) {
      setTimeout(() => {
        setRevealed((prev) => [...prev, `${rowIndex}-${i}`]);
      }, i * 120);
    }

    setTimeout(() => {
      if (current === answer) {
        setWon(true);
        setGameOver(true);
        const msgs = ["完美！", "太厲害了！", "猜對了！🎉", "答對！"];
        showMessage(msgs[Math.floor(Math.random() * msgs.length)], 3000);
      } else if (newGuesses.length >= MAX_GUESSES) {
        setGameOver(true);
        showMessage(`答案是 ${answer}`, 5000);
      }
    }, WORD_LENGTH * 120 + 200);
  }, [current, guesses, answer]);

  const handleKey = useCallback((key) => {
    if (gameOver) return;
    if (key === "ENTER") { submitGuess(); return; }
    if (key === "⌫" || key === "BACKSPACE") {
      setCurrent((p) => p.slice(0, -1));
      return;
    }
    if (/^[A-Z]$/.test(key) && current.length < WORD_LENGTH) {
      setCurrent((p) => p + key);
    }
  }, [gameOver, current, submitGuess]);

  useEffect(() => {
    const handler = (e) => handleKey(e.key.toUpperCase());
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleKey]);

  function resetGame() {
    setAnswer(WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)]);
    setGuesses([]);
    setCurrent("");
    setGameOver(false);
    setWon(false);
    setRevealed([]);
    setMessage("");
  }

  // Build grid rows
  const rows = [];
  for (let r = 0; r < MAX_GUESSES; r++) {
    const guess = guesses[r] || "";
    const isActive = r === guesses.length && !gameOver;
    const displayWord = isActive ? current : guess;
    rows.push({ guess, displayWord, isActive, isDone: r < guesses.length });
  }

  return (
    <div style={s.root}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Inter:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #121213; }

        .tile {
          width: 56px; height: 56px;
          border: 2px solid #3A3A3C;
          display: flex; align-items: center; justify-content: center;
          font-family: 'Space Mono', monospace;
          font-size: 22px; font-weight: 700;
          color: #fff;
          background: #121213;
          transition: border-color 0.1s;
          user-select: none;
          position: relative;
        }
        .tile.filled { border-color: #787C7E; }
        .tile.flip {
          animation: flip 0.5s ease forwards;
        }
        .tile.correct { background: #6AAA64; border-color: #6AAA64; color: #fff; }
        .tile.present { background: #C9B458; border-color: #C9B458; color: #fff; }
        .tile.absent  { background: #787C7E; border-color: #787C7E; color: #fff; }

        @keyframes flip {
          0%   { transform: rotateX(0deg); }
          50%  { transform: rotateX(-90deg); }
          100% { transform: rotateX(0deg); }
        }

        .row-shake { animation: shake 0.4s ease; }
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          20%     { transform: translateX(-6px); }
          40%     { transform: translateX(6px); }
          60%     { transform: translateX(-4px); }
          80%     { transform: translateX(4px); }
        }

        .key {
          height: 56px;
          min-width: 36px;
          padding: 0 6px;
          border: none; border-radius: 4px;
          background: #818384;
          font-family: 'Space Mono', monospace;
          font-size: 13px; font-weight: 700;
          color: #fff;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.2s, color 0.2s;
          user-select: none;
        }
        .key.wide { min-width: 58px; font-size: 11px; }
        .key.correct { background: #6AAA64; color: #fff; }
        .key.present { background: #C9B458; color: #fff; }
        .key.absent  { background: #787C7E; color: #fff; }
        .key:active  { filter: brightness(0.9); }
      `}</style>

      {/* Header */}
      <header style={s.header}>
        <div style={s.headerInner}>
          <span style={s.logo}>WORDLE</span>
          <span style={s.logoSub}>猜猜看這個英文單字</span>
        </div>
        <div style={s.divider} />
      </header>

      {/* Toast */}
      {message && (
        <div style={s.toast}>{message}</div>
      )}

      {/* Grid */}
      <div style={s.grid}>
        {rows.map((row, r) => (
          <div
            key={r}
            className={row.isActive && shake ? "row-shake" : ""}
            style={s.row}
          >
            {Array.from({ length: WORD_LENGTH }).map((_, c) => {
              const letter = row.displayWord[c] || "";
              const isRevealed = revealed.includes(`${r}-${c}`);
              let tileClass = "tile";
              if (row.isDone && isRevealed) {
                tileClass += " flip " + getTileState(row.guess, answer, c);
              } else if (letter) {
                tileClass += " filled";
              }
              const delay = row.isDone ? `${c * 120}ms` : "0ms";
              return (
                <div
                  key={c}
                  className={tileClass}
                  style={{ animationDelay: delay }}
                >
                  {letter}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Stats bar */}
      <div style={s.statsBar}>
        <span style={s.statItem}>第 <strong>{Math.min(guesses.length + (gameOver ? 0 : 1), MAX_GUESSES)}</strong> / {MAX_GUESSES} 次</span>
        {gameOver && !won && (
          <span style={{ ...s.statItem, color: "#787C7E" }}>
            答案：<strong style={{ fontFamily: "'Space Mono', monospace", color: "#1A1A1A" }}>{answer}</strong>
          </span>
        )}
      </div>

      {/* Keyboard */}
      <div style={s.keyboard}>
        {KEYBOARD_ROWS.map((row, ri) => (
          <div key={ri} style={s.keyRow}>
            {row.map((key) => {
              const state = letterStates[key] || "";
              return (
                <button
                  key={key}
                  className={`key${key.length > 1 ? " wide" : ""}${state ? " " + state : ""}`}
                  onClick={() => handleKey(key)}
                >
                  {key}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* New game */}
      {gameOver && (
        <button style={s.newGameBtn} onClick={resetGame}>
          再玩一次
        </button>
      )}

      {/* Legend */}
      <div style={s.legend}>
        {[
          { color: "#6AAA64", label: "字母正確、位置正確" },
          { color: "#C9B458", label: "字母正確、位置錯誤" },
          { color: "#787C7E", label: "字母不存在" },
        ].map(({ color, label }) => (
          <div key={label} style={s.legendItem}>
            <span style={{ ...s.legendDot, background: color }} />
            <span style={s.legendText}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const s = {
  root: {
    minHeight: "100vh",

    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    fontFamily: "'Inter', sans-serif",
    paddingBottom: 48,
  },
  header: {
    width: "100%",
    maxWidth: 500,
    padding: "24px 0 0",
  },
  headerInner: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 4,
    paddingBottom: 16,
  },
  logo: {
    fontFamily: "'Space Mono', monospace",
    fontSize: 28,
    fontWeight: 700,
    letterSpacing: 6,
    color: "#fff",
  },
  logoSub: {
    fontSize: 12,
    color: "#999",
    letterSpacing: 2,
    fontWeight: 500,
  },
  divider: {
    width: "100%",
    height: 1,
    background: "#2A2A2C",
  },
  toast: {
    position: "fixed",
    top: 80,
    left: "50%",
    transform: "translateX(-50%)",
    background: "#1A1A1A",
    color: "#fff",
    padding: "10px 20px",
    borderRadius: 4,
    fontSize: 14,
    fontWeight: 600,
    zIndex: 100,
    pointerEvents: "none",
    fontFamily: "'Inter', sans-serif",
    letterSpacing: 0.5,
  },
  grid: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    margin: "28px 0 16px",
  },
  row: {
    display: "flex",
    gap: 6,
  },
  statsBar: {
    display: "flex",
    gap: 24,
    marginBottom: 20,
    minHeight: 24,
    alignItems: "center",
  },
  statItem: {
    fontSize: 13,
    color: "#999",
    fontWeight: 500,
  },
  keyboard: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    marginBottom: 20,
  },
  keyRow: {
    display: "flex",
    gap: 5,
    justifyContent: "center",
  },
  newGameBtn: {
    marginBottom: 24,
    padding: "12px 32px",
    background: "#1A1A1A",
    color: "#fff",
    border: "none",
    borderRadius: 4,
    fontSize: 14,
    fontWeight: 600,
    fontFamily: "'Inter', sans-serif",
    cursor: "pointer",
    letterSpacing: 1,
  },
  legend: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    padding: "16px 20px",
    background: "#1E1E1F",
    border: "1px solid #3A3A3C",
    borderRadius: 4,
    maxWidth: 280,
    width: "100%",
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  legendDot: {
    width: 16,
    height: 16,
    borderRadius: 2,
    flexShrink: 0,
  },
  legendText: {
    fontSize: 12,
    color: "#aaa",
    fontWeight: 500,
  },
};

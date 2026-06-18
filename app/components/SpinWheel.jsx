"use client";
import { useState, useRef, useEffect } from "react";

const COLORS = [
  "#FF6B6B", "#FF9F43", "#FFEAA7", "#55EFC4",
  "#74B9FF", "#A29BFE", "#FD79A8", "#00CEC9",
  "#6C5CE7", "#E17055", "#00B894", "#FDCB6E",
];

const DEFAULT_ITEMS = ["獎項一", "獎項二", "獎項三", "獎項四", "獎項五", "獎項六"];

function SpinWheel() {
  const [items, setItems] = useState(DEFAULT_ITEMS);
  const [inputName, setInputName] = useState("");
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingValue, setEditingValue] = useState("");
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState("items"); // "items" | "history"
  const canvasRef = useRef(null);
  const currentRotationRef = useRef(0);
  const animFrameRef = useRef(null);
  const spinCountRef = useRef(0);

  const validItems = items.filter((i) => i.trim() !== "");

  useEffect(() => {
    drawWheel(currentRotationRef.current);
  }, [items]);

  function drawWheel(rot) {
    const canvas = canvasRef.current;
    if (!canvas || validItems.length === 0) return;
    const ctx = canvas.getContext("2d");
    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 8;
    const arc = (2 * Math.PI) / validItems.length;

    ctx.clearRect(0, 0, size, size);

    // Shadow
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    ctx.fillStyle = "#1a1a2e";
    ctx.fill();
    ctx.restore();

    validItems.forEach((item, i) => {
      const startAngle = rot + i * arc;
      const endAngle = startAngle + arc;

      // Segment
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = COLORS[i % COLORS.length];
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.15)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Text
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(startAngle + arc / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = "#fff";
      ctx.font = `bold ${Math.min(16, 220 / validItems.length)}px 'Segoe UI', sans-serif`;
      ctx.shadowColor = "rgba(0,0,0,0.6)";
      ctx.shadowBlur = 4;
      const maxLen = 8;
      const label = item.length > maxLen ? item.slice(0, maxLen) + "…" : item;
      ctx.fillText(label, radius - 14, 5);
      ctx.restore();
    });

    // Center circle
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, 2 * Math.PI);
    const grad = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, 22);
    grad.addColorStop(0, "#fff");
    grad.addColorStop(1, "#ccc");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.2)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function spin() {
    if (spinning || validItems.length < 2) return;
    setSpinning(true);
    setShowResult(false);
    setResult(null);

    const extraSpins = 8 + Math.random() * 6;
    const targetIndex = Math.floor(Math.random() * validItems.length);
    const arc = (2 * Math.PI) / validItems.length;
    // Point the top (12 o'clock) to targetIndex center
    // Canvas draws from 3 o'clock, pointer is at top (−π/2)
    const targetAngle =
      2 * Math.PI * extraSpins +
      (2 * Math.PI - (targetIndex * arc + arc / 2)) -
      Math.PI / 2;

    const startRot = currentRotationRef.current;
    const totalDelta = targetAngle - (startRot % (2 * Math.PI));
    const duration = 5000;
    const start = performance.now();

    function easeOut(t) {
      return 1 - Math.pow(1 - t, 4);
    }

    function animate(now) {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      const eased = easeOut(t);
      const currentRot = startRot + totalDelta * eased;
      currentRotationRef.current = currentRot;
      drawWheel(currentRot);

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        spinCountRef.current += 1;
        const winner = validItems[targetIndex];
        const now = new Date();
        const timeStr = now.toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        const dateStr = now.toLocaleDateString("zh-TW", { month: "2-digit", day: "2-digit" });
        setHistory((prev) => [
          { id: spinCountRef.current, name: winner, time: timeStr, date: dateStr, color: COLORS[targetIndex % COLORS.length] },
          ...prev,
        ]);
        setSpinning(false);
        setResult(winner);
        setShowResult(true);
      }
    }

    animFrameRef.current = requestAnimationFrame(animate);
  }

  function addItem() {
    const name = inputName.trim();
    if (!name) return;
    setItems((prev) => [...prev, name]);
    setInputName("");
  }

  function removeItem(index) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  function startEdit(index) {
    setEditingIndex(index);
    setEditingValue(items[index]);
  }

  function saveEdit(index) {
    if (editingValue.trim()) {
      setItems((prev) => prev.map((v, i) => (i === index ? editingValue.trim() : v)));
    }
    setEditingIndex(null);
  }

  return (
    <div style={styles.root}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@700;800;900&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; background: #0d0d1a; }
        input:focus { outline: none; border-color: #a29bfe !important; }
        button:hover { filter: brightness(1.15); }
        .item-row:hover { background: rgba(255,255,255,0.06) !important; }
        .spin-btn:hover { transform: scale(1.04); box-shadow: 0 8px 40px rgba(162,155,254,0.6) !important; }
        .spin-btn:active { transform: scale(0.97); }
        @keyframes popIn {
          0% { transform: translate(-50%,-50%) scale(0.5); opacity:0; }
          70% { transform: translate(-50%,-50%) scale(1.08); opacity:1; }
          100% { transform: translate(-50%,-50%) scale(1); opacity:1; }
        }
        @keyframes shimmer {
          0%,100% { opacity:1; } 50% { opacity:0.7; }
        }
      `}</style>

      <h1 style={styles.title}>🎡 輪盤抽獎</h1>
      <p style={styles.subtitle}>自訂名稱，轉動決定命運</p>

      <div style={styles.layout}>
        {/* Wheel */}
        <div style={styles.wheelWrap}>
          {/* Pointer */}
          <div style={styles.pointer}>▼</div>
          <canvas
            ref={canvasRef}
            width={360}
            height={360}
            style={styles.canvas}
          />
          <button
            className="spin-btn"
            style={{ ...styles.spinBtn, opacity: spinning || validItems.length < 2 ? 0.5 : 1 }}
            onClick={spin}
            disabled={spinning || validItems.length < 2}
          >
            {spinning ? "轉動中…" : "開始抽獎！"}
          </button>
          {validItems.length < 2 && (
            <p style={{ color: "#fd79a8", fontSize: 13, marginTop: 8 }}>
              請至少新增 2 個項目
            </p>
          )}
        </div>

        {/* Panel */}
        <div style={styles.panel}>
          {/* Tabs */}
          <div style={styles.tabRow}>
            <button
              style={{ ...styles.tab, ...(activeTab === "items" ? styles.tabActive : {}) }}
              onClick={() => setActiveTab("items")}
            >
              📋 項目清單
              <span style={styles.tabBadge}>{validItems.length}</span>
            </button>
            <button
              style={{ ...styles.tab, ...(activeTab === "history" ? styles.tabActive : {}) }}
              onClick={() => setActiveTab("history")}
            >
              🕐 抽獎紀錄
              {history.length > 0 && (
                <span style={{ ...styles.tabBadge, background: "#fd79a8" }}>{history.length}</span>
              )}
            </button>
          </div>

          {/* 項目清單 Tab */}
          {activeTab === "items" && (
            <>
              <div style={styles.addRow}>
                <input
                  style={styles.input}
                  placeholder="輸入項目名稱…"
                  value={inputName}
                  onChange={(e) => setInputName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addItem()}
                  maxLength={20}
                />
                <button style={styles.addBtn} onClick={addItem}>＋ 新增</button>
              </div>
              <div style={styles.list}>
                {items.map((item, i) => (
                  <div key={i} className="item-row" style={styles.itemRow}>
                    <span style={{ ...styles.colorDot, background: COLORS[i % COLORS.length] }} />
                    {editingIndex === i ? (
                      <input
                        style={{ ...styles.input, flex: 1, padding: "4px 8px", fontSize: 14 }}
                        value={editingValue}
                        autoFocus
                        onChange={(e) => setEditingValue(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && saveEdit(i)}
                        onBlur={() => saveEdit(i)}
                        maxLength={20}
                      />
                    ) : (
                      <span style={styles.itemName} onDoubleClick={() => startEdit(i)} title="雙擊編輯">
                        {item}
                      </span>
                    )}
                    <button style={styles.editBtn} onClick={() => startEdit(i)}>✏️</button>
                    <button style={styles.delBtn} onClick={() => removeItem(i)}>✕</button>
                  </div>
                ))}
                {items.length === 0 && (
                  <p style={{ color: "#636e72", textAlign: "center", padding: "20px 0" }}>
                    還沒有項目，快來新增吧！
                  </p>
                )}
              </div>
            </>
          )}

          {/* 抽獎紀錄 Tab */}
          {activeTab === "history" && (
            <div>
              {history.length > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span style={{ fontSize: 12, color: "#636e72" }}>共 {history.length} 次</span>
                  <button
                    style={styles.clearBtn}
                    onClick={() => setHistory([])}
                  >
                    清除全部
                  </button>
                </div>
              )}
              <div style={styles.list}>
                {history.map((h, i) => (
                  <div key={h.id} style={styles.historyRow}>
                    <div style={{ ...styles.historyRank, background: i === 0 ? "linear-gradient(135deg,#fdcb6e,#e17055)" : "rgba(255,255,255,0.08)" }}>
                      {i === 0 ? "🥇" : `#${h.id}`}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ ...styles.colorDot, background: h.color, flexShrink: 0 }} />
                        <span style={styles.historyName}>{h.name}</span>
                      </div>
                      <span style={styles.historyTime}>{h.date} {h.time}</span>
                    </div>
                  </div>
                ))}
                {history.length === 0 && (
                  <div style={{ textAlign: "center", padding: "32px 0" }}>
                    <div style={{ fontSize: 36, marginBottom: 8 }}>🎡</div>
                    <p style={{ color: "#636e72", fontSize: 13 }}>還沒有抽獎紀錄<br />快來轉動輪盤吧！</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Result Modal */}
      {showResult && (
        <div style={styles.overlay} onClick={() => setShowResult(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalEmoji}>🎉</div>
            <div style={styles.modalLabel}>恭喜抽中</div>
            <div style={styles.modalResult}>{result}</div>
            <button style={styles.closeBtn} onClick={() => setShowResult(false)}>
              再抽一次
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0d0d1a 0%, #1a1a3e 100%)",
    color: "#fff",
    fontFamily: "'Nunito', 'Segoe UI', sans-serif",
    padding: "32px 16px 60px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  title: {
    fontSize: 40,
    fontWeight: 900,
    margin: "0 0 6px",
    background: "linear-gradient(90deg, #a29bfe, #fd79a8, #fdcb6e)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    letterSpacing: "-1px",
  },
  subtitle: {
    color: "#a29bfe",
    margin: "0 0 36px",
    fontSize: 15,
    fontWeight: 700,
    letterSpacing: 1,
  },
  layout: {
    display: "flex",
    gap: 40,
    alignItems: "flex-start",
    flexWrap: "wrap",
    justifyContent: "center",
    width: "100%",
    maxWidth: 860,
  },
  wheelWrap: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    position: "relative",
  },
  pointer: {
    fontSize: 28,
    color: "#fff",
    position: "relative",
    zIndex: 10,
    filter: "drop-shadow(0 2px 8px rgba(253,121,168,0.8))",
    marginBottom: -6,
    lineHeight: 1,
  },
  canvas: {
    borderRadius: "50%",
    boxShadow: "0 0 60px rgba(162,155,254,0.3), 0 20px 60px rgba(0,0,0,0.5)",
    display: "block",
  },
  spinBtn: {
    marginTop: 28,
    padding: "14px 44px",
    fontSize: 18,
    fontWeight: 900,
    fontFamily: "'Nunito', sans-serif",
    background: "linear-gradient(135deg, #a29bfe, #6c5ce7)",
    color: "#fff",
    border: "none",
    borderRadius: 50,
    cursor: "pointer",
    boxShadow: "0 4px 24px rgba(162,155,254,0.4)",
    transition: "all 0.2s",
    letterSpacing: 1,
  },
  panel: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 20,
    padding: "24px 20px",
    width: 300,
    backdropFilter: "blur(12px)",
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: 800,
    margin: "0 0 16px",
    color: "#a29bfe",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  tabRow: {
    display: "flex",
    gap: 6,
    marginBottom: 16,
    background: "rgba(255,255,255,0.04)",
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    padding: "8px 10px",
    fontSize: 13,
    fontWeight: 800,
    fontFamily: "'Nunito', sans-serif",
    border: "none",
    borderRadius: 9,
    background: "transparent",
    color: "#636e72",
    cursor: "pointer",
    transition: "all 0.18s",
  },
  tabActive: {
    background: "rgba(162,155,254,0.18)",
    color: "#a29bfe",
  },
  tabBadge: {
    background: "#a29bfe",
    color: "#0d0d1a",
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 900,
    padding: "1px 6px",
    minWidth: 18,
    textAlign: "center",
  },
  historyRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "9px 10px",
    borderRadius: 10,
    background: "rgba(255,255,255,0.03)",
    marginBottom: 6,
    border: "1px solid rgba(255,255,255,0.06)",
  },
  historyRank: {
    width: 34,
    height: 34,
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 13,
    fontWeight: 900,
    color: "#fff",
    flexShrink: 0,
  },
  historyName: {
    fontSize: 14,
    fontWeight: 800,
    color: "#dfe6e9",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  historyTime: {
    fontSize: 11,
    color: "#636e72",
    marginTop: 2,
    display: "block",
  },
  clearBtn: {
    background: "rgba(253,121,168,0.15)",
    border: "1px solid rgba(253,121,168,0.3)",
    color: "#fd79a8",
    borderRadius: 8,
    padding: "4px 10px",
    fontSize: 12,
    fontWeight: 800,
    cursor: "pointer",
    fontFamily: "'Nunito', sans-serif",
  },
  addRow: {
    display: "flex",
    gap: 8,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    background: "rgba(255,255,255,0.07)",
    border: "1.5px solid rgba(255,255,255,0.15)",
    borderRadius: 10,
    color: "#fff",
    padding: "9px 12px",
    fontSize: 15,
    fontFamily: "'Nunito', sans-serif",
    transition: "border-color 0.2s",
  },
  addBtn: {
    background: "linear-gradient(135deg, #55efc4, #00b894)",
    color: "#0d0d1a",
    border: "none",
    borderRadius: 10,
    padding: "9px 14px",
    fontWeight: 900,
    fontSize: 14,
    cursor: "pointer",
    fontFamily: "'Nunito', sans-serif",
    whiteSpace: "nowrap",
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    maxHeight: 340,
    overflowY: "auto",
  },
  itemRow: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "8px 10px",
    borderRadius: 10,
    transition: "background 0.15s",
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: "50%",
    flexShrink: 0,
  },
  itemName: {
    flex: 1,
    fontSize: 14,
    fontWeight: 700,
    color: "#dfe6e9",
    cursor: "pointer",
    userSelect: "none",
  },
  editBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: 13,
    padding: "2px 4px",
    opacity: 0.6,
  },
  delBtn: {
    background: "none",
    border: "none",
    color: "#fd79a8",
    cursor: "pointer",
    fontSize: 15,
    fontWeight: 900,
    padding: "2px 4px",
    lineHeight: 1,
    opacity: 0.7,
  },
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.75)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
    backdropFilter: "blur(6px)",
  },
  modal: {
    background: "linear-gradient(135deg, #1e1e4e, #2d1b5e)",
    border: "2px solid rgba(162,155,254,0.4)",
    borderRadius: 28,
    padding: "48px 52px",
    textAlign: "center",
    boxShadow: "0 30px 80px rgba(0,0,0,0.6), 0 0 60px rgba(162,155,254,0.2)",
    animation: "popIn 0.45s cubic-bezier(0.175,0.885,0.32,1.275) forwards",
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%,-50%)",
    minWidth: 280,
  },
  modalEmoji: {
    fontSize: 56,
    animation: "shimmer 1.5s ease-in-out infinite",
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: 700,
    color: "#a29bfe",
    letterSpacing: 3,
    textTransform: "uppercase",
    marginTop: 12,
  },
  modalResult: {
    fontSize: 38,
    fontWeight: 900,
    margin: "12px 0 28px",
    background: "linear-gradient(90deg, #fdcb6e, #fd79a8)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    letterSpacing: "-1px",
  },
  closeBtn: {
    background: "linear-gradient(135deg, #a29bfe, #6c5ce7)",
    color: "#fff",
    border: "none",
    borderRadius: 50,
    padding: "12px 32px",
    fontSize: 16,
    fontWeight: 900,
    cursor: "pointer",
    fontFamily: "'Nunito', sans-serif",
    boxShadow: "0 4px 20px rgba(162,155,254,0.4)",
  },
};

export default SpinWheel;

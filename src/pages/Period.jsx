import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../components/BottomNav";
import heartImg from "../assets/icons/heart.png";

const STORAGE_KEY = "bloombuddy_period_v1";
const HISTORY_KEY = "bloombuddy_cycles_v1";

function formatDate(date) {
  if (!date) return "";
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export default function Period() {
  const navigate = useNavigate();

  const [startDate, setStartDate] = useState("");
  const [flowType, setFlowType] = useState("medium");
  const [saved, setSaved] = useState(false);
  const [history, setHistory] = useState([]);
  const [nextPeriodDate, setNextPeriodDate] = useState(null);
  const [ovulationWindow, setOvulationWindow] = useState(null);
  const [irregularMessage, setIrregularMessage] = useState("");
  const [summary, setSummary] = useState(null);

  const flows = [
    { id: "light", label: "Light", emoji: "🌸" },
    { id: "medium", label: "Medium", emoji: "🌷" },
    { id: "heavy", label: "Heavy", emoji: "🌹" },
  ];

  const computeInsights = (cycles) => {
    if (!Array.isArray(cycles) || cycles.length === 0) {
      setNextPeriodDate(null);
      setOvulationWindow(null);
      setIrregularMessage("");
      setSummary(null);
      return;
    }

    const msPerDay = 1000 * 60 * 60 * 24;
    const sorted = [...cycles]
      .filter((c) => c && c.startDate)
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
    if (sorted.length === 0) {
      setNextPeriodDate(null);
      setOvulationWindow(null);
      setIrregularMessage("");
      setSummary(null);
      return;
    }

    const lengths = [];
    for (let i = 1; i < sorted.length; i += 1) {
      const prev = new Date(sorted[i - 1].startDate);
      const cur = new Date(sorted[i].startDate);
      const diff = Math.round((cur - prev) / msPerDay);
      if (diff > 15 && diff < 60) lengths.push(diff);
    }

    const avgLength = lengths.length
      ? Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length)
      : 28;

    const lastStart = new Date(sorted[sorted.length - 1].startDate);
    if (Number.isNaN(lastStart.getTime())) {
      setNextPeriodDate(null);
      setOvulationWindow(null);
      setIrregularMessage("");
      setSummary(null);
    } else {
      const next = new Date(lastStart.getTime() + avgLength * msPerDay);
      setNextPeriodDate(next);

      const mid = new Date(next.getTime() - 14 * msPerDay);
      const windowStart = new Date(mid.getTime() - 1 * msPerDay);
      const windowEnd = new Date(mid.getTime() + 1 * msPerDay);
      setOvulationWindow({ start: windowStart, end: windowEnd });

      if (lengths.length >= 3) {
        const minLen = Math.min(...lengths);
        const maxLen = Math.max(...lengths);
        if (maxLen - minLen >= 7) {
          setIrregularMessage(
            "Your cycle lengths move around a bit. BloomBuddy is only for gentle tracking, not medical advice 💗."
          );
        } else {
          setIrregularMessage("");
        }
      } else {
        setIrregularMessage("");
      }

      setSummary({
        totalLogged: sorted.length,
        approxLength: avgLength,
      });
    }
  };

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.startDate) setStartDate(parsed.startDate);
      if (parsed.flowType) setFlowType(parsed.flowType);
      setSaved(false);
    } catch (e) {
      console.error("Failed to load period data", e);
    }

    try {
      const rawHistory = window.localStorage.getItem(HISTORY_KEY);
      if (rawHistory) {
        const parsedHistory = JSON.parse(rawHistory);
        if (Array.isArray(parsedHistory)) {
          setHistory(parsedHistory);
          computeInsights(parsedHistory);
        }
      }
    } catch (e) {
      setHistory([]);
    }
  }, []);

  function handleSave() {
    if (!startDate || !flowType) {
      setSaved(false);
      return;
    }

    const payload = { startDate, flowType };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      console.error("Failed to save period data", e);
    }

    try {
      const rawHistory = window.localStorage.getItem(HISTORY_KEY);
      let list = rawHistory ? JSON.parse(rawHistory) : [];
      if (!Array.isArray(list)) list = [];

      if (list.length > 0 && list[list.length - 1].startDate === startDate) {
        list[list.length - 1] = { ...list[list.length - 1], flowType };
      } else {
        list.push({ startDate, flowType });
      }

      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
      setHistory(list);
      computeInsights(list);
    } catch (e) {
      // ignore history errors
    }

    setSaved(true);
  }

  return (
    <div className="period-page">
      <div className="period-inner">
        <header className="period-header">
          <button
            type="button"
            aria-label="Back to home"
            className="period-back-btn"
            onClick={() => navigate("/home")}
          >
            {"\u2190"}
          </button>

          <div className="period-title-wrap">
            <span className="period-drop">🩸</span>
            <h1 className="period-title">Period Tracking</h1>
          </div>

          <img src={heartImg} alt="Heart" className="period-heart" />
        </header>

        <section className="period-main-card">
          <div className="period-field-section">
            <p className="period-field-label">Period Start Date</p>
            <div className="period-date-field">
              <span className="period-date-icon">📅</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setSaved(false);
                }}
                className="period-date-input"
              />
            </div>
          </div>

          <div className="period-field-section">
            <p className="period-field-label">Flow Type</p>
            <div className="period-flow-row">
              {flows.map((flow) => (
                <button
                  key={flow.id}
                  type="button"
                  className={
                    flowType === flow.id
                      ? "period-flow-pill period-flow-pill-selected"
                      : "period-flow-pill"
                  }
                  onClick={() => {
                    setFlowType(flow.id);
                    setSaved(false);
                  }}
                >
                  <span className="period-flow-emoji">{flow.emoji}</span>
                  <span className="period-flow-label">{flow.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="period-save-btn"
            onClick={handleSave}
          >
            <span className="period-save-heart">💗</span>
            <span>Save</span>
          </button>
        </section>

        {saved && (
          <section className="period-saved-card">
            <span className="period-saved-icon">💗</span>
            <span className="period-saved-text">
              Saved gently <span className="period-saved-flower">🌷</span>
            </span>
          </section>
        )}

        <section className="period-insights-card">
          <p className="period-insights-title">Gentle insights</p>
          <p className="period-insights-line">
            {nextPeriodDate
              ? `Next period (soft guess): ${formatDate(nextPeriodDate)}`
              : "Save a period start to see gentle predictions 💕"}
          </p>
          {/* Ovulation window is calculated but hidden for now at user request */}
          {summary && (
            <p className="period-insights-line">
              {`You’ve logged ${summary.totalLogged} cycle${summary.totalLogged === 1 ? "" : "s"}. Your cycle is usually around ${summary.approxLength} days.`}
            </p>
          )}
          {irregularMessage && (
            <p className="period-insights-note">{irregularMessage}</p>
          )}
        </section>

        {history && history.length > 0 && (
          <section className="period-history-card">
            <p className="period-history-title">Recent periods</p>
            <ul className="period-history-list">
              {[...history]
                .filter((c) => c && c.startDate)
                .sort(
                  (a, b) => new Date(b.startDate) - new Date(a.startDate)
                )
                .slice(0, 4)
                .map((cycle, idx) => {
                  const d = new Date(cycle.startDate);
                  const label = Number.isNaN(d.getTime())
                    ? "Saved entry"
                    : formatDate(d);
                  return (
                    <li key={`${cycle.startDate}-${idx}`}>
                      <span className="period-history-date">{label}</span>
                      <span className="period-history-flow">{cycle.flowType}</span>
                    </li>
                  );
                })}
            </ul>
          </section>
        )}

        <section className="period-support-card">
          <div className="period-support-text">
            <p>You're doing great.</p>
            <p>Here's a hug from me! 🧸</p>
          </div>
          <div className="period-support-deco">
            <span className="period-support-heart">💗</span>
            <span className="period-support-flowers">🌼 🌸</span>
          </div>
        </section>

        <BottomNav />
      </div>
    </div>
  );
}

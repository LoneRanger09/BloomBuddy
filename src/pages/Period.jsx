import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../components/BottomNav";
import heartImg from "../assets/icons/heart.png";
import { checkAndUnlockBadge } from "../utils/gamification";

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
  const [painLevel, setPainLevel] = useState(null);
  const [saved, setSaved] = useState(false);
  const [history, setHistory] = useState([]);
  const [nextPeriodDate, setNextPeriodDate] = useState(null);
  const [ovulationWindow, setOvulationWindow] = useState(null);
  const [irregularMessage, setIrregularMessage] = useState("");
  const [summary, setSummary] = useState(null);

  const PAIN_TIPS = {
    mild: [
      "Try some deep, slow breathing (4 counts in, 4 out) 🌬️",
      "Hydrate yourself with water 💧",
      "Maybe a gentle stretch for your back? 🧘‍♀️"
    ],
    medium: [
      "Hot water bottle or heating pad is your friend 🔥",
      "Gentle stretches only—don't push it",
      "Sip some warm tea or water 🍵",
    ],
    severe: [
      "Lie down and close your eyes. Rest is essential 🛌",
      "Focus on your breathing. In... and out...",
      "Please don't do chores right now. Just rest.",
      "“Rest is okay.” You are doing enough just by being here 💜"
    ]
  };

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
    if (!startDate) {
      setSaved(false);
      return;
    }

    const payload = { startDate };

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
        // Just updating the latest entry for consistency if user re-saves same day
        // Keep existing props if any
        list[list.length - 1] = { ...list[list.length - 1] };
      } else {
        list.push({ startDate });
      }

      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
      setHistory(list);
      computeInsights(list);

      // Check Gamification
      const b = checkAndUnlockBadge("cycle_logged");
      if (b) {
        alert(`New Badge Unlocked: ${b.emoji} ${b.title}\n${b.desc}`);
      }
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

          <button
            type="button"
            className="period-save-btn"
            onClick={handleSave}
          >
            <span className="period-save-heart">💗</span>
            <span>Save</span>
          </button>
        </section>

        <section className="period-main-card">
          <div className="period-field-section">
            <p className="period-field-label">Pain Helper</p>
            <p className="period-field-subtext" style={{fontSize: '14px', color:'#6b6b6b', marginBottom:'12px'}}>
              How is your pain feeling right now?
            </p>
            <div className="period-flow-row">
              <button
                 type="button"
                 className={`period-flow-pill ${painLevel==='mild'?'period-flow-pill-selected':''}`}
                 onClick={()=>setPainLevel('mild')}
              >
                <span className="period-flow-emoji">😐</span>
                Mild
              </button>
              <button
                 type="button"
                 className={`period-flow-pill ${painLevel==='medium'?'period-flow-pill-selected':''}`}
                 onClick={()=>{
                   setPainLevel('medium');
                   const b = checkAndUnlockBadge("pain_helper");
                   if (b) alert(`New Badge Unlocked: ${b.emoji} ${b.title}\n${b.desc}`);
                 }}
              >
                <span className="period-flow-emoji">😣</span>
                Medium
              </button>
              <button
                 type="button"
                 className={`period-flow-pill ${painLevel==='severe'?'period-flow-pill-selected':''}`}
                 onClick={()=>{
                   setPainLevel('severe');
                   const b = checkAndUnlockBadge("pain_helper");
                   if (b) alert(`New Badge Unlocked: ${b.emoji} ${b.title}\n${b.desc}`);
                 }}
              >
                <span className="period-flow-emoji">😭</span>
                Severe
              </button>
            </div>

            {painLevel && (
               <div className="pain-tips-box" style={{marginTop:'16px', padding:'16px', backgroundColor:'rgba(255, 255, 255, 0.6)', borderRadius:'12px', border: '1px dashed #d85c75'}}>
                  <p style={{fontWeight:'bold', marginBottom:'8px', color:'#d85c75'}}>
                    {painLevel === 'mild' && "Gentle Care Tips 🌸"}
                    {painLevel === 'medium' && "Comfort Suggestions 🧣"}
                    {painLevel === 'severe' && "Urgent Comfort Needed 💜"}
                  </p>
                  <ul style={{textAlign:'left', paddingLeft:'20px', margin:0, fontSize:'14px', lineHeight:'1.5', color:'#444'}}>
                    {PAIN_TIPS[painLevel].map((tip, i) => (
                      <li key={i} style={{marginBottom:'4px'}}>{tip}</li>
                    ))}
                  </ul>
                  {painLevel === 'severe' && (
                     <div style={{marginTop:'12px', fontSize:'13px', fontStyle:'italic', color:'#6b6b6b'}}>
                        "Rest is okay. You are not being lazy, you are healing." 💗
                     </div>
                  )}
                  <div style={{marginTop:'12px'}}>
                     <button 
                       onClick={() => navigate('/mood')}
                       style={{background:'none', border:'none', color:'#d85c75', textDecoration:'underline', fontSize:'13px', cursor:'pointer'}}
                     >
                       Go to Comfort Zone for breathing & music &rarr;
                     </button>
                  </div>
               </div>
            )}
          </div>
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

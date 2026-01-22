import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../components/BottomNav";
import { checkAndUnlockBadge, getGamificationData, BADGES } from "../utils/gamification";

const LAST_MOOD_KEY = "bloombuddy_last_mood_v1";
const MOOD_HISTORY_KEY = "bloombuddy_moods_v1";
const PERIOD_STORAGE_KEY = "bloombuddy_period_v1";
const CYCLES_KEY = "bloombuddy_cycles_v1";

const MOOD_AFFIRMATIONS = {
  sad: "It’s okay to feel this way. Let it out, then let it go 💙",
  angry: "Take a deep breath. You are safe, and this feeling will pass ❤️",
  tired: "Rest is not lazy. It’s necessary. Be gentle with yourself 💜",
  calm: "Enjoy this peace. You deserve this moment of softness 🌸",
};

const DAILY_KIND_TIPS = [
  "Take it easy today 💗",
  "Tiny breaks still count as self‑care 🌸",
  "Drink some water and unclench your shoulders 💧",
  "You don't have to finish everything at once 💕",
  "Slow days are allowed. You're still enough 💜",
  "Step outside for a few breaths of fresh air 🌿",
  "Stretch your body for a moment. It deserves kindness 🦋",
];

const PERIOD_DAY_MESSAGES = [
  "Ooh, you’re having your period today. Your body is working hard—go gently and surround yourself with softness and kindness 💗",
  "Hi soft soul, it’s a period day. Warm drinks, cozy clothes, and zero pressure are more than enough today 💕",
  "Period days can feel heavy. You’re still brave and worthy of every bit of comfort and rest 💜",
  "Your body is doing so much right now. It’s okay to slow down and treat yourself with extra tenderness today 🌸",
];

function Home() {
  const navigate = useNavigate();
  const [selectedMood, setSelectedMood] = useState(null);
  const [affirmation, setAffirmation] = useState("");
  const [cycleDay, setCycleDay] = useState(null);
  const [dailyTip, setDailyTip] = useState("Take it easy today 💗");
  const [periodMessage, setPeriodMessage] = useState("");
  const [moodSummary, setMoodSummary] = useState("");
  const [reminderText, setReminderText] = useState("");
  const [newBadge, setNewBadge] = useState(null);
  const [viewBadge, setViewBadge] = useState(null);
  const [myBadges, setMyBadges] = useState([]);
  const [streak, setStreak] = useState(0);

  const moods = [
    { id: "sad", emoji: "😭", color: "#E3F2FD", label: "Sad" },
    { id: "angry", emoji: "😡", color: "#FFCDD2", label: "Angry" },
    { id: "tired", emoji: "😴", color: "#E1BEE7", label: "Tired" },
    { id: "calm", emoji: "🌸", color: "#C8E6C9", label: "Calm" },
  ];

  useEffect(() => {
    const data = getGamificationData();
    setMyBadges(data.badges || []);
    setStreak(data.streaks?.mood || 0);
  }, []);

  // Auto-dismiss new badge alert after 4 seconds
  useEffect(() => {
    if (newBadge) {
      const timer = setTimeout(() => {
        setNewBadge(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [newBadge]);

  useEffect(() => {
    if (!selectedMood) return;

    const b = checkAndUnlockBadge("mood", { moodId: selectedMood });
    if (b) setNewBadge(b);
    
    // refresh
    const data = getGamificationData();
    setMyBadges(data.badges || []);
    setStreak(data.streaks?.mood || 0);

    const timer = setTimeout(() => {
      navigate("/mood");
    }, 2000); // give a bit more time to see Badge alert if any

    return () => clearTimeout(timer);
  }, [selectedMood, navigate]);

  // Random gentle daily tip on load
  useEffect(() => {
    const index = Math.floor(Math.random() * DAILY_KIND_TIPS.length);
    setDailyTip(DAILY_KIND_TIPS[index]);
  }, []);

  // Load last saved mood to show a gentle daily affirmation
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LAST_MOOD_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.id) return;

      const savedAt = parsed.date ? new Date(parsed.date) : null;
      const today = new Date();
      if (savedAt && today.toDateString() !== savedAt.toDateString()) {
        return; // only show for today
      }

      const msg = MOOD_AFFIRMATIONS[parsed.id];
      if (msg) setAffirmation(msg);
    } catch (e) {
      // ignore
    }
  }, []);

  // Mood history for the last 7 days to create a gentle summary
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(MOOD_HISTORY_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) return;

      const today = new Date();
      const msPerDay = 1000 * 60 * 60 * 24;
      const recent = parsed.filter((item) => {
        if (!item || !item.id || !item.date) return false;
        const d = new Date(item.date);
        if (Number.isNaN(d.getTime())) return false;
        const diff = (today - d) / msPerDay;
        return diff >= 0 && diff <= 7;
      });
      if (recent.length === 0) return;

      const counts = { sad: 0, angry: 0, tired: 0, calm: 0 };
      recent.forEach((r) => {
        if (counts[r.id] != null) counts[r.id] += 1;
      });

      let topMood = null;
      let topCount = 0;
      Object.entries(counts).forEach(([id, count]) => {
        if (count > topCount) {
          topCount = count;
          topMood = id;
        }
      });

      if (!topMood || topCount === 0) return;

      let summary;
      if (topMood === "calm") {
        summary = "Many calm, gentle days this week 🌸";
      } else if (topMood === "sad") {
        summary = "It's been a tough week. I'm sending you extra hugs 💙";
      } else if (topMood === "angry") {
        summary = "Feelings were big this week. I hope you found some release ❤️";
      } else if (topMood === "tired") {
        summary = "You've been tired lately. Please prioritize your rest 💜";
      }

      if (summary) setMoodSummary(summary);
    } catch (e) {
      // ignore
    }
  }, []);

  // Load period info to compute cycle day and a phase-based tip
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PERIOD_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.startDate) return;

      const start = new Date(parsed.startDate);
      if (Number.isNaN(start.getTime())) return;

      const today = new Date();
      const msPerDay = 1000 * 60 * 60 * 24;
      const diffDays = Math.floor((today - start) / msPerDay);
      if (diffDays < 0) return;

      const dayNumber = diffDays + 1;
      const dayInCycle = ((dayNumber - 1) % 28) + 1;
      setCycleDay(dayInCycle);
      let tip;
      let periodMsg = "";
      if (dayInCycle <= 5) {
        tip = "Period days: warm drinks, soft clothes, and extra rest 💗";

        if (PERIOD_DAY_MESSAGES.length > 0) {
          const index = Math.floor(Math.random() * PERIOD_DAY_MESSAGES.length);
          periodMsg = PERIOD_DAY_MESSAGES[index];
        }
      } else if (dayInCycle <= 13) {
        tip = "Rising-energy days: plan something gentle that makes you smile 🌸";
      } else if (dayInCycle <= 16) {
        tip = "Social, glowy days are okay too—share your light 🌷";
      } else {
        tip = "Cozy pre-period days: slow down and be extra kind to yourself 💜";
      }
      setDailyTip(tip);
      setPeriodMessage(periodMsg);
    } catch (e) {
      // ignore
    }
  }, []);

  // Gentle predictive reminder near estimated next period based on cycle history
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CYCLES_KEY);
      if (!raw) return;
      const cycles = JSON.parse(raw);
      if (!Array.isArray(cycles) || cycles.length === 0) return;

      const msPerDay = 1000 * 60 * 60 * 24;
      const sorted = [...cycles]
        .filter((c) => c && c.startDate)
        .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
      if (sorted.length === 0) return;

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
      if (Number.isNaN(lastStart.getTime())) return;

      const next = new Date(lastStart.getTime() + avgLength * msPerDay);
      const today = new Date();
      const daysUntil = Math.round((next - today) / msPerDay);

      if (daysUntil >= 0 && daysUntil <= 2) {
        const day = String(next.getDate()).padStart(2, "0");
        const month = String(next.getMonth() + 1).padStart(2, "0");
        const year = next.getFullYear();
        const label = `${day}/${month}/${year}`;
        setReminderText(
          `Your next period may be around ${label}. It’s okay to plan extra rest 💗`
        );
      }
    } catch (e) {
      // ignore
    }
  }, []);

  return (
    <div className="home-page">
      <div className="home-inner">
        {/* Greeting + cycle info */}
        <header className="home-header">
          <p className="home-greeting">Hi! Me 🐱</p>

          <div
            className="cycle-card"
            onClick={() => navigate("/period")}
            style={{ cursor: "pointer" }}
          >
            <div>
              <p className="cycle-title">
                {cycleDay ? `Cycle - Day ${cycleDay}` : "Cycle"}
              </p>
              <p className="cycle-subtitle">
                {cycleDay
                  ? periodMessage || "You’re doing great 💕"
                  : "Tap to start tracking your cycle 💕"}
              </p>
            </div>
            <span className="cycle-icon">📅</span>
          </div>
        </header>

        {/* Mood section */}
        <section className="mood-card">
          <p className="mood-title">How are you feeling today?</p>

          <div className="mood-row">
            {moods.map((mood) => (
              <button
                key={mood.id}
                type="button"
                onClick={() => {
                  setSelectedMood(mood.id);
                  const msg = MOOD_AFFIRMATIONS[mood.id];
                  if (msg) setAffirmation(msg);
                  try {
                    const payload = {
                      id: mood.id,
                      date: new Date().toISOString(),
                    };
                    window.localStorage.setItem(
                      LAST_MOOD_KEY,
                      JSON.stringify(payload)
                    );

                    // append to simple mood history for gentle summaries
                    const rawHistory = window.localStorage.getItem(
                      MOOD_HISTORY_KEY
                    );
                    const existing = rawHistory ? JSON.parse(rawHistory) : [];
                    const nextHistory = Array.isArray(existing)
                      ? [...existing, payload]
                      : [payload];
                    window.localStorage.setItem(
                      MOOD_HISTORY_KEY,
                      JSON.stringify(nextHistory)
                    );
                  } catch (e) {
                    // ignore
                  }
                }}
                className={
                  selectedMood === mood.id
                    ? "mood-emoji mood-emoji-selected"
                    : "mood-emoji"
                }
                style={{
                  backgroundColor: selectedMood === mood.id ? mood.color : "transparent",
                  border: selectedMood === mood.id ? `2px solid ${mood.color}` : "1px dashed #eee"
                }}
                aria-label={mood.id}
              >
                {mood.emoji}
                <span style={{display: 'block', fontSize: '10px', marginTop: '4px', color: '#555'}}>{mood.label}</span>
              </button>
            ))}
          </div>

          <p className="mood-tip">
            {affirmation || "Tip: Be kind to yourself today 💗"}
          </p>
          {selectedMood && (
            <p className="mood-thanks">Thanks for sharing 💕</p>
          )}
          {moodSummary && (
            <p className="mood-history-note">{moodSummary}</p>
          )}
        </section>

        {/* Journal & Notes */}
        <section className="journal-row">
          <div className="journal-card">
            <div className="journal-header">
              <span className="journal-lock">🔒</span>
              <p className="journal-title">Journal &amp; Notes</p>
            </div>
            <p className="journal-text">Grateful for today! 🦋</p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/comfort")}
            className="journal-write-btn"
          >
            Write &gt;
          </button>
        </section>

        {/* Daily tip */}
        <section className="daily-card">
          <p className="daily-title">Daily Tip</p>
          <p className="daily-text">{dailyTip}</p>
        </section>

        {reminderText && (
          <section className="daily-card">
            <p className="daily-title">Gentle Reminder</p>
            <p className="daily-text">{reminderText}</p>
          </section>
        )}

        {/* Gamification / Profile Section */}
        <section className="daily-card" style={{marginTop:'16px'}}>
           <p className="daily-title">Your Growth 🌱</p>
           <p className="daily-text" style={{fontSize:'13px', color:'#666'}}>
             Daily Mood Streak: <span style={{fontWeight:'bold', color:'#FF7043'}}>{streak} Days 🔥</span>
           </p>
           <p style={{fontSize:'11px', color:'#888', fontStyle:'italic', marginTop:'4px', marginBottom:'12px'}}>
             Log your mood every day to keep the streak going!
           </p>
           
           <div style={{display:'flex', gap:'8px', marginTop:'12px', flexWrap:'wrap'}}>
             {myBadges.length === 0 && <span style={{fontSize:'12px', color:'#999'}}>Badges will appear here as you grow...</span>}
             {myBadges.map(badgeId => {
                 const b = BADGES.find(x => x.id === badgeId);
                 if (!b) return null;
                 return (
                   <div 
                     key={badgeId} 
                     title={b.desc} 
                     onClick={() => setViewBadge(b)}
                     style={{
                       width:'40px', height:'40px', backgroundColor:'#fff', borderRadius:'50%', 
                       display:'flex', alignItems:'center', justifyContent:'center', fontSize:'20px',
                       boxShadow:'0 2px 4px rgba(0,0,0,0.1)', cursor: 'pointer', transition: 'transform 0.1s'
                     }}
                     onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.9)'}
                     onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
                   >
                     {b.emoji}
                   </div>
                 )
             })}
           </div>
        </section>

        {/* View Badge Details Modal */}
        {viewBadge && (
          <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 999
          }} onClick={() => setViewBadge(null)}>
             <div style={{
               backgroundColor: '#fff', padding: '24px', borderRadius: '16px', textAlign: 'center',
               width: '80%', maxWidth: '300px', animation: 'popIn 0.2s ease-out', position: 'relative'
             }} onClick={e => e.stopPropagation()}>
                <button 
                  onClick={() => setViewBadge(null)}
                  style={{
                    position: 'absolute', top: '10px', right: '10px', background: 'none', border: 'none', 
                    fontSize: '20px', color: '#999', cursor: 'pointer'
                  }}
                >
                  ✕
                </button>
                <div style={{fontSize: '48px', marginBottom: '8px'}}>{viewBadge.emoji}</div>
                <h3 style={{margin: '0 0 8px 0', color: '#333'}}>{viewBadge.title}</h3>
                <p style={{margin: '0 0 16px 0', fontSize: '14px', color: '#666'}}>{viewBadge.desc}</p>
             </div>
          </div>
        )}

        {newBadge && (
          <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 999
          }}>
             <div style={{
               backgroundColor: '#fff', padding: '24px', borderRadius: '16px', textAlign: 'center',
               width: '80%', maxWidth: '300px', animation: 'popIn 0.3s ease-out'
             }}>
                <div style={{fontSize: '48px', marginBottom: '8px'}}>{newBadge.emoji}</div>
                <h3 style={{margin: '0 0 8px 0', color: '#333'}}>New Badge!</h3>
                <p style={{margin: '0 0 16px 0', fontSize: '18px', fontWeight: 'bold', color: '#d85c75'}}>{newBadge.title}</p>
                <p style={{margin: '0 0 16px 0', fontSize: '14px', color: '#666'}}>{newBadge.desc}</p>
                <button 
                  onClick={() => setNewBadge(null)}
                  style={{
                    backgroundColor: '#d85c75', color: '#fff', border: 'none', 
                    padding: '8px 24px', borderRadius: '24px', fontSize: '14px', fontWeight: 'bold'
                  }}
                >
                  Yay!
                </button>
             </div>
          </div>
        )}

        <BottomNav />
      </div>
    </div>
  );
}

export default Home;

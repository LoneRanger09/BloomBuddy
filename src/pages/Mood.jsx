import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../components/BottomNav";
import moonImg from "../assets/icons/moon.png";

const LAST_MOOD_KEY = "bloombuddy_last_mood_v1";

const MOOD_COMFORT_MESSAGES = {
  happy: "You chose happy earlier—let's keep that soft glow going 💛",
  meh: "You marked a meh mood. Slow, cozy moments are enough today 💗",
  crampy: "Cramps are rough. You're still brave for being here today 💜",
  calm: "Calm is a gift. Breathe in this gentle moment 🌸",
};

export default function Mood() {
  const navigate = useNavigate();

  const [breathingStep, setBreathingStep] = useState(0);
  const [breathingActive, setBreathingActive] = useState(false);
  const [hugMessage, setHugMessage] = useState("");
    const [comfortMessage, setComfortMessage] = useState("");

  const breathingScript = ["Breathe in…", "Hold…", "Breathe out…"];

  useEffect(() => {
    if (!breathingActive) return;

    let step = 0;
    setBreathingStep(0);

    const interval = setInterval(() => {
      step += 1;
      if (step >= breathingScript.length * 4) {
        clearInterval(interval);
        setBreathingActive(false);
        setBreathingStep(0);
        return;
      }
      setBreathingStep(step % breathingScript.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [breathingActive]);

  // Load last mood to tailor the comfort message
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LAST_MOOD_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.id) return;

      const msg = MOOD_COMFORT_MESSAGES[parsed.id];
      if (msg) setComfortMessage(msg);
    } catch (e) {
      // ignore
    }
  }, []);

  function startBreathing() {
    setBreathingActive(true);
  }

  function handleHug() {
    setHugMessage(
      "It’s okay to rest today. You’re doing your best 💗"
    );
    setTimeout(() => setHugMessage(""), 10000);
  }

  const breathingLabel = breathingActive
    ? breathingScript[breathingStep]
    : "Breathe in…";

  const breathingPhaseClass = !breathingActive
    ? ""
    : breathingStep === 0
    ? "comfort-breath-in"
    : breathingStep === 1
    ? "comfort-breath-hold"
    : "comfort-breath-out";

  return (
    <div className="comfort-page">
      <div className="comfort-inner">
        <header className="comfort-header">
          <div className="comfort-title-wrap">
            <span className="comfort-flower">🌸</span>
            <h1 className="comfort-title">Comfort Zone</h1>
          </div>
          <img src={moonImg} alt="Moon" className="comfort-moon" />
        </header>

        <p className="comfort-subtext">
          You’re in a safe space.
          <br />
          Take a deep breath and relax 💜
        </p>

        {comfortMessage && (
          <p className="comfort-subtext comfort-subtext-soft">{comfortMessage}</p>
        )}

        <section className="comfort-card">
          <div className="comfort-card-header">
            <span className="comfort-card-icon">🌷</span>
            <p className="comfort-card-title">1-Minute Breathing</p>
          </div>
          <button
            type="button"
            className={`comfort-breath-btn ${breathingPhaseClass}`}
            onClick={startBreathing}
          >
            {breathingLabel}
          </button>
        </section>

        <section className="comfort-card">
          <div className="comfort-card-header">
            <span className="comfort-card-icon">🎵</span>
            <p className="comfort-card-title">Soft Playlists</p>
          </div>
          <ul className="comfort-playlist-list">
            <li>
              <a
                href="https://open.spotify.com/playlist/37i9dQZF1DX3PIPIT6lEg5"
                target="_blank"
                rel="noreferrer"
                className="comfort-playlist-link"
              >
                Calm &amp; Cozy (Spotify)
              </a>
            </li>
            <li>
              <a
                href="https://www.youtube.com/watch?v=1ZYbU82GVz4"
                target="_blank"
                rel="noreferrer"
                className="comfort-playlist-link"
              >
                Gentle Sleep (YouTube)
              </a>
            </li>
          </ul>
        </section>

        <button
          type="button"
          className="comfort-main-hug-btn"
          onClick={handleHug}
        >
          <span className="comfort-hug-heart">💗</span>
          <span>Get a Hug</span>
        </button>

        <section className="comfort-bottom-card">
          <div className="comfort-bottom-text">
            <p>You’re doing your best.</p>
            <p>Here’s a warm hug from me 💗</p>
          </div>
          <button
            type="button"
            className="comfort-secondary-hug-btn"
            onClick={handleHug}
          >
            <span className="comfort-hug-heart">💗</span>
            <span>Get a Hug</span>
          </button>
        </section>

        {hugMessage && <p className="comfort-hug-message">{hugMessage}</p>}

        <BottomNav />
      </div>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../components/BottomNav";
import TeddyHug from "../components/TeddyHug";
import moonImg from "../assets/icons/moon.png";
import { getRandomHugMessage } from "../utils/hugs";
import { checkAndUnlockBadge } from "../utils/gamification";

const LAST_MOOD_KEY = "bloombuddy_last_mood_v1";

const MOOD_COMFORT_MESSAGES = {
  sad: "I'm sorry you're feeling sad. Let's wrap you in a soft mental blanket 💙",
  angry: "Anger is valid. Breathe it out, or let it be. You are safe ❤️",
  tired: "You've been doing so much. It's time to rest and recharge 💜",
  calm: "Calm is a gift. Breathe in this gentle moment 🌸",
};

// Mood-based soft music suggestions
const MOOD_PLAYLISTS = {
  sad: [
    {
      id: "gentle-focus",
      label: "Gentle Background Focus (Spotify)",
      url: "https://open.spotify.com/playlist/37i9dQZF1DX3PIPIT6lEg5",
    },
    {
      id: "gentle-sleep",
      label: "Gentle Sleep (YouTube)",
      url: "https://www.youtube.com/watch?v=1ZYbU82GVz4",
    },
  ],
  angry: [
    {
      id: "calm-cozy",
      label: "Deep Calm & Release (Spotify)",
      url: "https://open.spotify.com/playlist/37i9dQZF1DX3PIPIT6lEg5",
    },
    {
      id: "rain-sounds",
      label: "Rain Sounds for Peace (YouTube)",
      url: "https://www.youtube.com/watch?v=mPZkdNFkNps",
    },
  ],
  tired: [
    {
      id: "crampy-sleep",
      label: "Extra-Soft Sleep Sounds (YouTube)",
      url: "https://www.youtube.com/watch?v=1ZYbU82GVz4",
    },
    {
      id: "period-comfort",
      label: "Rest & Recovery (Spotify)",
      url: "https://open.spotify.com/playlist/37i9dQZF1DWZUTt0fNaCPB",
    },
  ],
  calm: [
    {
      id: "calm-cozy",
      label: "Calm & Cozy (Spotify)",
      url: "https://open.spotify.com/playlist/37i9dQZF1DX3PIPIT6lEg5",
    },
    {
      id: "peaceful-piano",
      label: "Peaceful Piano (Spotify)",
      url: "https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO",
    },
  ],
};

export default function Mood() {
  const navigate = useNavigate();

  const [breathingStep, setBreathingStep] = useState(0);
  const [breathingActive, setBreathingActive] = useState(false);
  const [hugMessage, setHugMessage] = useState("");
  const [comfortMessage, setComfortMessage] = useState("");
  const [showTeddy, setShowTeddy] = useState(false);
  const [recommendedPlaylists, setRecommendedPlaylists] = useState([]);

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
        
        const b = checkAndUnlockBadge("breathing");
        if (b) alert(`New Badge Unlocked: ${b.emoji} ${b.title}\n${b.desc}`);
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

      // Suggest soft playlists based on mood
      const moodPlaylists = MOOD_PLAYLISTS[parsed.id];
      if (moodPlaylists && moodPlaylists.length > 0) {
        setRecommendedPlaylists(moodPlaylists);
      } else {
        setRecommendedPlaylists([]);
      }
    } catch (e) {
      // ignore
    }
  }, []);

  function startBreathing() {
    setBreathingActive(true);
    const b = checkAndUnlockBadge("breathing");
    if (b) alert(`New Badge Unlocked: ${b.emoji} ${b.title}\n${b.desc}`);
  }

  function handleHug() {
    setHugMessage(getRandomHugMessage());
    setShowTeddy(true);
    setTimeout(() => {
      setHugMessage("");
      setShowTeddy(false);
    }, 6000);

    const b = checkAndUnlockBadge("hug");
    if (b) alert(`New Badge Unlocked: ${b.emoji} ${b.title}\n${b.desc}`);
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
          {recommendedPlaylists.length > 0 && (
            <p className="comfort-subtext comfort-subtext-soft">
              Based on how you&apos;re feeling, these might feel nice:
            </p>
          )}
          <ul className="comfort-playlist-list">
            {(recommendedPlaylists.length > 0
              ? recommendedPlaylists
              : [
                  {
                    id: "default-calm-cozy",
                    label: "Calm & Cozy (Spotify)",
                    url: "https://open.spotify.com/playlist/37i9dQZF1DX3PIPIT6lEg5",
                  },
                  {
                    id: "default-gentle-sleep",
                    label: "Gentle Sleep (YouTube)",
                    url: "https://www.youtube.com/watch?v=1ZYbU82GVz4",
                  },
                ]
            ).map((playlist) => (
              <li key={playlist.id}>
                <a
                  href={playlist.url}
                  target="_blank"
                  rel="noreferrer"
                  className="comfort-playlist-link"
                >
                  {playlist.label}
                </a>
              </li>
            ))}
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

        <TeddyHug
          visible={showTeddy}
          onClose={() => setShowTeddy(false)}
          message={hugMessage}
        />

        <BottomNav />
      </div>
    </div>
  );
}

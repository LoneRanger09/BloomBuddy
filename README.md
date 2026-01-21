# BloomBuddy — Your gentle cycle & mood buddy

BloomBuddy is a small, privacy‑first React app that helps teens gently track periods, moods, and journal entries. Everything stays on the device — no accounts, no cloud.

---

## ✨ Features

- **Welcome screen** – soft introduction to BloomBuddy.
- **Home page**
	- Quick mood check with emojis.
	- Daily affirmation based on your chosen mood.
	- Simple cycle card showing current cycle day (if tracking is set up).
	- Gentle daily tip based on where you are in your cycle.
	- Optional soft reminder when the next period might be close.
- **Period Tracking**
	- Save period start date and flow (light/medium/heavy).
	- Simple history of recent periods.
	- Soft “next period (guess)” date (non‑medical, just a helper).
- **Mood / Comfort Zone**
	- 1‑minute breathing helper with a subtle animation.
	- Mood‑based comfort message using your latest mood from Home.
	- Links to calming playlists.
- **Journal**
	- Write entries with a title and content.
	- See a list of your notes by title.
	- Edit and delete past entries.
	- Lock individual entries with a PIN (set in Privacy) so they can only be edited or unlocked with that PIN.
- **Privacy**
	- Set an app‑level PIN.
	- Delete all BloomBuddy data stored on this device.
	- See a list of saved journals with per‑entry download and delete actions.

---

## 🧱 Tech Stack

- **Frontend framework:** React 18
- **Routing:** React Router DOM
- **Build tool / dev server:** Vite
- **Styling:**
	- Custom CSS with a soft, pastel theme.
	- Tailwind CSS tooling is configured (via PostCSS) but the current UI mostly uses handcrafted CSS classes.
- **State & storage:**
	- React hooks (`useState`, `useEffect`).
	- Browser `localStorage` for all app data (cycles, moods, journals, settings).

Key files:

- `src/main.jsx` – entry point that mounts the React app.
- `src/App.jsx` – top‑level router and page wiring.
- `src/pages/*.jsx` – main screens (Welcome, Home, Period, Mood, Comfort/Journal, Privacy).
- `src/utils/storage.js` – small helper for loading/saving structured data.
- `src/styles.css` – global styles and custom layout components.

---

## ▶️ Getting Started (Windows)

### 1. Install Node.js

Make sure you have a recent Node.js version installed (18+ works well).

### 2. Install dependencies

```powershell
npm install
```

### 3. Run the dev server

```powershell
npm run dev
```

Then open the URL shown in the terminal (usually `http://localhost:5173`).

### 4. Build for production

```powershell
npm run build
```

To preview the production build locally:

```powershell
npm run preview
```

---

## 🔐 Data & Privacy

- All data is stored in the browser’s `localStorage` only.
- There is **no login**, **no server**, and **no cloud sync**.
- If you clear your browser storage or uninstall a wrapped APK later, your data will be removed from that device.

Main storage keys used:

- `bloombuddy_period_v1` – latest period tracking values for the Period page.
- `bloombuddy_cycles_v1` – simple history of period starts for gentle cycle insights.
- `bloombuddy_last_mood_v1` – the last mood chosen on the Home page.
- `bloombuddy_moods_v1` – small mood history for weekly summaries.
- `bloombuddy_journal_last` – last journal entry text.
- `bloombuddy_journals_v1` – full list of journal entries (title, text, timestamps, lock flag).
- `bloombuddy_pin_v1` – app PIN used for Privacy and locked journals.

You can wipe everything any time from the **Privacy** page using “Delete My Data”.

---

## 🧭 How to Use the App

1. **Start at Welcome** – tap “Let’s start” to go to Home.
2. **Log your mood** on Home – pick an emoji; this saves your mood and shows a kind affirmation.
3. **Track your period** on the Period page – set your period start date and flow, then Save.
4. **Write in your journal** on the Journal page – add a title + note, tap Save. Use the list to edit, delete, lock, or unlock entries.
5. **Relax in Comfort Zone** – use breathing help or playlists when you need a calm moment.
6. **Control your privacy** on the Privacy page – set a PIN, manage data, and optionally download or delete journal files.

---

## 📱 Future Ideas

- Wrap the app as a mobile app (Android) using Capacitor.
- Optional, respectful AI helpers for soft mood summaries and cycle insights (non‑diagnostic).

---

## 🧠 AI Configuration

BloomBuddy supports both cloud-based AI (Google Gemini) and self-hosted AI (e.g., Ollama).

### Option 1: Google Gemini (Cloud)
1. Get an API key from [Google AI Studio](https://aistudio.google.com/).
2. Create/Edit `.env` file in the root directory.
3. Add:
   ```env
   VITE_AI_PROVIDER=gemini
   VITE_BLOOM_AI_KEY=your_gemini_key_here
   ```

### Option 2: Self-Hosted (Ollama)
1. Download and install [Ollama](https://ollama.com/).
2. Run a model in your terminal: `ollama run llama3` (or `mistral`, `gemma`).
3. Update `.env`:
   ```env
   VITE_AI_PROVIDER=ollama
   VITE_BLOOM_AI_ENDPOINT=http://localhost:11434/v1
   VITE_BLOOM_AI_MODEL=llama3
   # No key needed for local Ollama
   ```

If you’d like, I can next add a short “For parents/guardians” note explaining that BloomBuddy is not a medical tool and is designed only for gentle tracking and reassurance.

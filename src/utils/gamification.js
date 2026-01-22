
const GAMIFICATION_KEY = "bloombuddy_gamification_v1";

export const BADGES = [
  { id: "first_mood", emoji: "🌱", title: "First Sprout", desc: "You tracked your first mood!" },
  { id: "mood_steak_3", emoji: "🔥", title: "On a Roll", desc: "Tracked mood 3 days in a row!" },
  { id: "mood_streak_7", emoji: "🌈", title: "Rainbow Week", desc: "Tracked mood for a whole week!" },
  { id: "journal_1", emoji: "📝", title: "Dear Diary", desc: "Wrote your first journal entry." },
  { id: "breathing_master", emoji: "🧘‍♀️", title: "Zen Master", desc: "Completed your first breathing exercise." },
  { id: "pms_survivor", emoji: "💪", title: "PMS Warrior", desc: "You survived another cycle! You're strong." },
  { id: "self_care_star", emoji: "⭐", title: "Self-Care Star", desc: "Used the Pain Helper or Breathing tool." },
  // Teen Engagement Badges
  { id: "midnight_muse", emoji: "🌙", title: "Midnight Muse", desc: "Late night thoughts? You journaled after 10 PM. 🌃" },
  { id: "sunshine_soul", emoji: "☀️", title: "Sunshine Soul", desc: "Up early! Logged a mood before 9 AM. 🌅" },
  { id: "bff_energy", emoji: "👯‍♀️", title: "Bestie Vibes", desc: "You've chatted with Bloom AI 5 times! 💬" },
  { id: "cozy_vibes", emoji: "🧸", title: "Cozy Collector", desc: "You received 3 virtual hugs. Warm & fuzzies! 🤗" },
  { id: "sticker_queen", emoji: "✨", title: "Sticker Styles", desc: "Added some flair to your journal! 🎨" },
  { id: "gratitude_guru", emoji: "🙏", title: "Gratitude Guru", desc: "You wrote about what you're grateful for! 💕" },
  { id: "emotion_explorer", emoji: "🧭", title: "Emotion Explorer", desc: "You've felt it all—Sad, Angry, Tired, and Calm. 🌈" },
  { id: "breath_fresh_air", emoji: "🌬️", title: "Breath of Air", desc: "Took 3 moments to just breathe. 💙" },
  { id: "weekend_warrior", emoji: "🎉", title: "Weekend Warrior", desc: "Self-care doesn't take a break on weekends! 📅" },
];

export function getGamificationData() {
  try {
    const raw = window.localStorage.getItem(GAMIFICATION_KEY);
    const data = raw ? JSON.parse(raw) : {};
    
    // Ensure structure exists (migration)
    if (!data.badges) data.badges = [];
    if (!data.streaks) data.streaks = { mood: 0, lastMoodDate: null };
    if (!data.stats) data.stats = { aiChats: 0, hugs: 0, breathingSessions: 0, moodsLogged: [] };
    
    // Patch for existing data without new fields
    if (typeof data.stats.breathingSessions === 'undefined') data.stats.breathingSessions = 0;
    if (!Array.isArray(data.stats.moodsLogged)) data.stats.moodsLogged = [];
    
    return data;
  } catch (e) {
    return { 
      badges: [], 
      streaks: { mood: 0, lastMoodDate: null },
      stats: { aiChats: 0, hugs: 0, breathingSessions: 0, moodsLogged: [] }
    };
  }
}

export function saveGamificationData(data) {
  try {
    window.localStorage.setItem(GAMIFICATION_KEY, JSON.stringify(data));
  } catch (e) {
    // ignore
  }
}

export function checkAndUnlockBadge(actionType, context = {}) {
  const data = getGamificationData();
  const alreadyHas = (id) => data.badges.includes(id);
  let newBadge = null;

  const now = new Date();
  const todayStr = now.toDateString();
  const hour = now.getHours();

  if (actionType === "mood") {
    // Check first mood
    if (!alreadyHas("first_mood")) {
      data.badges.push("first_mood");
      newBadge = BADGES.find(b => b.id === "first_mood");
    }

    // Sunshine Soul: Morning mood
    if (hour < 9 && !alreadyHas("sunshine_soul")) {
       data.badges.push("sunshine_soul");
       newBadge = BADGES.find(b => b.id === "sunshine_soul");
    }

    // Weekend Warrior
    const day = now.getDay(); // 0 is Sun, 6 is Sat
    if ((day === 0 || day === 6) && !alreadyHas("weekend_warrior")) {
       data.badges.push("weekend_warrior");
       newBadge = BADGES.find(b => b.id === "weekend_warrior");
    }

    // Emotion Explorer (track unique mood types)
    if (context.moodId) {
        if (!data.stats.moodsLogged.includes(context.moodId)) {
            data.stats.moodsLogged.push(context.moodId);
        }
        // Need Sad, Angry, Tired, Calm (ids: sad, angry, tired, calm)
        if (data.stats.moodsLogged.length >= 4 && !alreadyHas("emotion_explorer")) {
            // slightly loose check for ">=4" assuming 4 main moods
            data.badges.push("emotion_explorer");
            newBadge = BADGES.find(b => b.id === "emotion_explorer");
        }
    }

    // Check streaks
    if (data.streaks.lastMoodDate !== todayStr) {
      // Check if consecutive
      const lastDate = data.streaks.lastMoodDate ? new Date(data.streaks.lastMoodDate) : null;
      // 86400000 ms = 24 hours
      if (lastDate) {
         const diffTime = Math.abs(now - lastDate);
         const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
         if (diffDays <= 2) { // 1 day difference (allow some buffer)
             data.streaks.mood += 1;
         } else {
             data.streaks.mood = 1; // reset
         }
      } else {
          data.streaks.mood = 1;
      }
      data.streaks.lastMoodDate = todayStr;
    }

    if (data.streaks.mood >= 3 && !alreadyHas("mood_steak_3")) {
        data.badges.push("mood_steak_3");
        newBadge = BADGES.find(b => b.id === "mood_steak_3");
    }
    if (data.streaks.mood >= 7 && !alreadyHas("mood_streak_7")) {
        data.badges.push("mood_streak_7");
        newBadge = BADGES.find(b => b.id === "mood_streak_7");
    }
  }

  if (actionType === "journal") {
    if (!alreadyHas("journal_1")) {
      data.badges.push("journal_1");
      newBadge = BADGES.find(b => b.id === "journal_1");
    }
    
    // Midnight Muse
    if (hour >= 22 && !alreadyHas("midnight_muse")) {
       data.badges.push("midnight_muse");
       newBadge = BADGES.find(b => b.id === "midnight_muse");
    }

    // Sticker Queen (check context)
    if (context.hasSticker && !alreadyHas("sticker_queen")) {
        data.badges.push("sticker_queen");
        newBadge = BADGES.find(b => b.id === "sticker_queen");
    }

    // Gratitude Guru
    if (context.text) {
        const lower = context.text.toLowerCase();
        if ((lower.includes("grateful") || lower.includes("thank")) && !alreadyHas("gratitude_guru")) {
             data.badges.push("gratitude_guru");
             newBadge = BADGES.find(b => b.id === "gratitude_guru");
        }
    }
  }

  if (actionType === "breathing") {
    data.stats.breathingSessions = (data.stats.breathingSessions || 0) + 1;

    if (!alreadyHas("breathing_master")) {
      data.badges.push("breathing_master");
      newBadge = BADGES.find(b => b.id === "breathing_master");
    }
    
    // Breath of Fresh Air (3 sessions)
    if (data.stats.breathingSessions >= 3 && !alreadyHas("breath_fresh_air")) {
        data.badges.push("breath_fresh_air");
        newBadge = BADGES.find(b => b.id === "breath_fresh_air");
    }

    if (!alreadyHas("self_care_star")) {
        data.badges.push("self_care_star");
        newBadge = BADGES.find(b => b.id === "self_care_star");
    }
  }

  if (actionType === "pain_helper") {
      if (!alreadyHas("self_care_star")) {
          data.badges.push("self_care_star");
          newBadge = BADGES.find(b => b.id === "self_care_star");
      }
  }

  if (actionType === "cycle_logged") {
      if (!alreadyHas("pms_survivor")) {
          data.badges.push("pms_survivor");
          newBadge = BADGES.find(b => b.id === "pms_survivor");
      }
  }

  if (actionType === "chat") {
      data.stats.aiChats = (data.stats.aiChats || 0) + 1;
      if (data.stats.aiChats >= 5 && !alreadyHas("bff_energy")) {
          data.badges.push("bff_energy");
          newBadge = BADGES.find(b => b.id === "bff_energy");
      }
  }

  if (actionType === "hug") {
      data.stats.hugs = (data.stats.hugs || 0) + 1;
      if (data.stats.hugs >= 3 && !alreadyHas("cozy_vibes")) {
          data.badges.push("cozy_vibes");
          newBadge = BADGES.find(b => b.id === "cozy_vibes");
      }
  }

  saveGamificationData(data);
  return newBadge; // returns the badge object if unlocked, else null
}

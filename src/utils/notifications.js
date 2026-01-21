import { LocalNotifications } from '@capacitor/local-notifications';

// Gentle, teen-friendly notification texts
export const NOTIFICATION_MESSAGES = {
  hydration: [
    "Hey, take a tiny sip of water 💧",
    "Soft reminder: drink some water today 💙",
    "Your body deserves a little hydration break 💧",
  ],
  breathing: [
    "Take a deep breath, you're doing okay 💗",
    "One slow inhale, one exhale. You've got this 🌸",
    "Pause for 1 minute of calm breathing 🌙",
  ],
  journal: [
    "Want to write something in your journal today? 📓",
    "A few soft words in your journal might feel nice 💕",
    "Your thoughts matter. Journal check-in? 📔",
  ],
  generalCare: [
    "Be gentle with yourself today 💗",
    "You don't have to be perfect to be loved 💜",
  ],
};

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export async function requestNotificationPermissions() {
  try {
    const permissions = await LocalNotifications.checkPermissions();
    if (permissions.display === 'granted') return true;

    const res = await LocalNotifications.requestPermissions();
    return res.display === 'granted';
  } catch (e) {
    // If anything fails, just don't crash the app
    return false;
  }
}

let nextId = 1;

function getNextId() {
  return nextId++;
}

// Schedule a simple local notification after a delay in minutes
export async function scheduleHydrationReminder(minutesFromNow = 60) {
  const allowed = await requestNotificationPermissions();
  if (!allowed) return;

  const when = new Date(Date.now() + minutesFromNow * 60 * 1000);

  await LocalNotifications.schedule({
    notifications: [
      {
        id: getNextId(),
        title: 'BloomBuddy',
        body: pickRandom(NOTIFICATION_MESSAGES.hydration),
        schedule: { at: when },
        smallIcon: 'ic_stat_icon',
        sound: 'notification',
      },
    ],
  });
}

export async function scheduleBreathingReminder(minutesFromNow = 120) {
  const allowed = await requestNotificationPermissions();
  if (!allowed) return;

  const when = new Date(Date.now() + minutesFromNow * 60 * 1000);

  await LocalNotifications.schedule({
    notifications: [
      {
        id: getNextId(),
        title: 'BloomBuddy',
        body: pickRandom(NOTIFICATION_MESSAGES.breathing),
        schedule: { at: when },
        smallIcon: 'ic_stat_icon',
        sound: 'notification',
      },
    ],
  });
}

export async function scheduleJournalReminder(tomorrowHour = 20) {
  const allowed = await requestNotificationPermissions();
  if (!allowed) return;

  const now = new Date();
  const when = new Date(now);
  when.setDate(now.getDate() + 1);
  when.setHours(tomorrowHour, 0, 0, 0);

  await LocalNotifications.schedule({
    notifications: [
      {
        id: getNextId(),
        title: 'BloomBuddy',
        body: pickRandom(NOTIFICATION_MESSAGES.journal),
        schedule: { at: when },
        smallIcon: 'ic_stat_icon',
        sound: 'notification',
      },
    ],
  });
}

// Period reminder: you can call this with a Date that represents
// the expected next period start, or a simple daysFromNow value.
export async function schedulePeriodReminderForDate(nextPeriodDate) {
  const allowed = await requestNotificationPermissions();
  if (!allowed) return;

  const at = nextPeriodDate instanceof Date
    ? nextPeriodDate
    : new Date(nextPeriodDate);

  if (Number.isNaN(at.getTime())) return;

  await LocalNotifications.schedule({
    notifications: [
      {
        id: getNextId(),
        title: 'BloomBuddy',
        body: 'Your period might start soon. Be gentle with yourself 🌸',
        schedule: { at },
        smallIcon: 'ic_stat_icon',
        sound: 'notification',
      },
    ],
  });
}

export async function schedulePeriodReminderDaysFromNow(daysFromNow = 2) {
  const target = new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);
  return schedulePeriodReminderForDate(target);
}

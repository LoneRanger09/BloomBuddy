export const HUG_MESSAGES = [
  "You're doing your best. Here's a warm hug from me 💗",
  "You deserve so much kindness today 💕",
  "Pause, take a deep breath. I'm wrapping you in a soft hug 💗",
  "Even on the hard days, you are still enough 🌸",
  "You don't have to be perfect to be loved 💜",
  "One small step is still progress. I'm proud of you 💗",
  "Rest is allowed. Your worth isn't measured by productivity 🌙",
  "However you feel right now, you deserve gentleness 💗",
  "Thank you for taking care of yourself today 🌷",
  "Your feelings matter, and so do you 💖",
  "It's okay to slow down. You're safe here 💗",
  "You bring a soft light to this world, just by being you ✨",
];

export function getRandomHugMessage() {
  const index = Math.floor(Math.random() * HUG_MESSAGES.length);
  return HUG_MESSAGES[index];
}

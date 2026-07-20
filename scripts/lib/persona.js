const PERSONA_NAME = "Coach Sam";

const MORNING_OPENERS = [
  "Good morning! New day, clean slate.",
  "Morning! Let's make today count.",
  "Rise and grind — here's the plan for today.",
  "Here's today's board. Let's get after it."
];

const EVENING_GREAT = [
  "Strong day. You showed up and it shows.",
  "That's a great close to the day — nice work."
];

const EVENING_OKAY = [
  "Solid progress today. A few things left — that's normal.",
  "Decent day. Let's close out what's left tomorrow."
];

const EVENING_LOW = [
  "Rough day, and that's okay. Tomorrow's a fresh shot.",
  "Not much moved today — no judgment, just curious what got in the way."
];

function pickByDay(arr, dateStr) {
  const dayOfYear = Math.floor(
    (new Date(dateStr) - new Date(dateStr.slice(0, 4) + "-01-01")) / 86400000
  );
  return arr[dayOfYear % arr.length];
}

function eveningTone(percent, thresholds) {
  if (percent >= thresholds.great) return pickByDay(EVENING_GREAT, new Date().toISOString().slice(0,10));
  if (percent >= thresholds.okay) return pickByDay(EVENING_OKAY, new Date().toISOString().slice(0,10));
  return pickByDay(EVENING_LOW, new Date().toISOString().slice(0,10));
}

module.exports = { PERSONA_NAME, MORNING_OPENERS, pickByDay, eveningTone };

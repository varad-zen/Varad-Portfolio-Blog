// Journey Day & Week counter anchored to Day 1 (today: 2026-12-22 IST)
// Automatically increments every calendar day in Asia/Kolkata timezone.

const JOURNEY_START_ISO = "2026-12-22";

function getTodayDateStringInIST(): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(new Date()); // YYYY-MM-DD
}

export interface JourneyStats {
  day: number;
  week: number;
  dayPadded: string;
  weekPadded: string;
  startDate: string;
}

export function getJourneyStats(): JourneyStats {
  const todayStr = getTodayDateStringInIST();
  const startMs = Date.parse(`${JOURNEY_START_ISO}T00:00:00Z`);
  const todayMs = Date.parse(`${todayStr}T00:00:00Z`);

  const diffDays = Math.floor((todayMs - startMs) / (1000 * 60 * 60 * 24));
  const day = Math.max(1, diffDays + 1);
  const week = Math.floor((day - 1) / 7) + 1;

  return {
    day,
    week,
    dayPadded: String(day).padStart(2, "0"),
    weekPadded: String(week).padStart(2, "0"),
    startDate: JOURNEY_START_ISO,
  };
}

import type {
  Project,
  TimesheetEntry,
  User,
  WeekSummary,
  WorkType,
} from "./types";

export const users: User[] = [
  {
    id: "u1",
    email: "saksham@example.com",
    password: "qwerty",
    name: "Saksham",
  },
];

export const projects: Project[] = [
  { id: "p1", name: "Homepage Development" },
  { id: "p2", name: "Mobile App" },
  { id: "p3", name: "API Platform" },
  { id: "p4", name: "Design System" },
  { id: "p5", name: "Internal Tools" },
];

export const workTypes: WorkType[] = [
  "Bug fixes",
  "Feature development",
  "Code review",
  "Research",
  "Meetings",
];

function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

function toISO(d: Date): string {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

function addDays(d: Date, days: number): Date {
  const r = new Date(d);
  r.setUTCDate(r.getUTCDate() + days);
  return r;
}

// Mondays for 2026 (52 weeks starting from the first Monday of the year)
function generateWeeks(): WeekSummary[] {
  const result: WeekSummary[] = [];
  // Jan 1, 2026 is a Monday
  let cursor = new Date(Date.UTC(2026, 0, 1));
  for (let i = 1; i <= 52; i++) {
    const start = cursor;
    const end = addDays(cursor, 4); // Mon-Fri
    // Deterministic status mix so pagination shows variety
    const mod = i % 7;
    let status: WeekSummary["status"];
    let totalHours: number;
    if (mod === 0 || mod === 3) {
      status = "incomplete";
      totalHours = 24;
    } else if (mod === 5) {
      status = "missing";
      totalHours = 0;
    } else {
      status = "completed";
      totalHours = 40;
    }
    result.push({
      id: `w${i}`,
      weekNumber: i,
      startDate: toISO(start),
      endDate: toISO(end),
      status,
      totalHours,
    });
    cursor = addDays(cursor, 7);
  }
  return result;
}

function generateEntriesForWeek(week: WeekSummary): TimesheetEntry[] {
  if (week.status === "missing") return [];
  const entries: TimesheetEntry[] = [];
  const start = new Date(week.startDate + "T00:00:00Z");
  const daysToFill = week.status === "completed" ? 5 : 3;
  let entryCounter = 0;
  for (let d = 0; d < daysToFill; d++) {
    const date = toISO(addDays(start, d));
    const tasksPerDay = week.status === "completed" ? 2 : 2;
    for (let t = 0; t < tasksPerDay; t++) {
      entryCounter++;
      const project = projects[(d + t) % projects.length];
      entries.push({
        id: `${week.id}-e${entryCounter}`,
        weekId: week.id,
        date,
        projectId: project.id,
        projectName: project.name,
        workType: workTypes[(d + t) % workTypes.length],
        description: "Homepage Development",
        hours: 4,
      });
    }
  }
  return entries;
}

const initialWeeks = generateWeeks();
const initialEntries: TimesheetEntry[] = initialWeeks.flatMap(
  generateEntriesForWeek,
);

export const weeksStore: WeekSummary[] = initialWeeks;
export const entriesStore: TimesheetEntry[] = initialEntries;

import { entriesStore, projects, weeksStore } from "./mock-data";
import type { EntryStatus, TimesheetEntry, WeekDetail, WeekSummary } from "./types";

const WEEKLY_TARGET_HOURS = 40;

function recomputeWeekStatus(weekId: string) {
  const week = weeksStore.find((w) => w.id === weekId);
  if (!week) return;
  const total = entriesStore
    .filter((e) => e.weekId === weekId)
    .reduce((sum, e) => sum + e.hours, 0);
  week.totalHours = total;
  let status: EntryStatus;
  if (total === 0) status = "missing";
  else if (total >= WEEKLY_TARGET_HOURS) status = "completed";
  else status = "incomplete";
  week.status = status;
}

export function listWeeks(opts: {
  status?: EntryStatus;
  start?: string;
  end?: string;
  page: number;
  pageSize: number;
}): { weeks: WeekSummary[]; total: number } {
  let filtered = weeksStore.slice();
  if (opts.status) filtered = filtered.filter((w) => w.status === opts.status);
  if (opts.start) filtered = filtered.filter((w) => w.endDate >= opts.start!);
  if (opts.end) filtered = filtered.filter((w) => w.startDate <= opts.end!);
  const total = filtered.length;
  const startIdx = (opts.page - 1) * opts.pageSize;
  return { weeks: filtered.slice(startIdx, startIdx + opts.pageSize), total };
}

export function getWeek(id: string): WeekDetail | null {
  const week = weeksStore.find((w) => w.id === id);
  if (!week) return null;
  const entries = entriesStore
    .filter((e) => e.weekId === id)
    .sort((a, b) => a.date.localeCompare(b.date));
  return { ...week, entries };
}

export function createEntry(input: {
  weekId: string;
  date: string;
  projectId: string;
  workType: TimesheetEntry["workType"];
  description: string;
  hours: number;
}): TimesheetEntry | null {
  const week = weeksStore.find((w) => w.id === input.weekId);
  if (!week) return null;
  const project = projects.find((p) => p.id === input.projectId);
  if (!project) return null;
  const entry: TimesheetEntry = {
    id: `${input.weekId}-e${Date.now()}`,
    weekId: input.weekId,
    date: input.date,
    projectId: project.id,
    projectName: project.name,
    workType: input.workType,
    description: input.description,
    hours: input.hours,
  };
  entriesStore.push(entry);
  recomputeWeekStatus(input.weekId);
  return entry;
}

export function updateEntry(
  entryId: string,
  patch: Partial<Pick<TimesheetEntry, "projectId" | "workType" | "description" | "hours" | "date">>,
): TimesheetEntry | null {
  const entry = entriesStore.find((e) => e.id === entryId);
  if (!entry) return null;
  if (patch.projectId) {
    const project = projects.find((p) => p.id === patch.projectId);
    if (project) {
      entry.projectId = project.id;
      entry.projectName = project.name;
    }
  }
  if (patch.workType !== undefined) entry.workType = patch.workType;
  if (patch.description !== undefined) entry.description = patch.description;
  if (patch.hours !== undefined) entry.hours = patch.hours;
  if (patch.date !== undefined) entry.date = patch.date;
  recomputeWeekStatus(entry.weekId);
  return entry;
}

export function deleteEntry(entryId: string): boolean {
  const idx = entriesStore.findIndex((e) => e.id === entryId);
  if (idx === -1) return false;
  const [removed] = entriesStore.splice(idx, 1);
  recomputeWeekStatus(removed.weekId);
  return true;
}

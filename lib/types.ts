export type User = {
  id: string;
  email: string;
  password: string;
  name: string;
};

export type EntryStatus = "completed" | "incomplete" | "missing";

export type Project = {
  id: string;
  name: string;
};

export type WorkType = "Bug fixes" | "Feature development" | "Code review" | "Research" | "Meetings";

export type TimesheetEntry = {
  id: string;
  weekId: string;
  date: string;
  projectId: string;
  projectName: string;
  workType: WorkType;
  description: string;
  hours: number;
};

export type WeekSummary = {
  id: string;
  weekNumber: number;
  startDate: string;
  endDate: string;
  status: EntryStatus;
  totalHours: number;
};

export type WeekDetail = WeekSummary & {
  entries: TimesheetEntry[];
};

export type Session = {
  userId: string;
  email: string;
  name: string;
};

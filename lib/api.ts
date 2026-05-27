import type { EntryInput } from "./validation";
import type { Project, TimesheetEntry, WeekDetail, WeekSummary, WorkType } from "./types";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(body.error || `Request failed (${res.status})`, res.status, body.fields);
  }
  return res.json() as Promise<T>;
}

export class ApiError extends Error {
  status: number;
  fields?: Record<string, string>;
  constructor(message: string, status: number, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export type ListWeeksParams = {
  page: number;
  pageSize: number;
  status?: string;
  start?: string;
  end?: string;
};

export type ListWeeksResponse = {
  weeks: WeekSummary[];
  total: number;
  page: number;
  pageSize: number;
};

export function listTimesheets(params: ListWeeksParams): Promise<ListWeeksResponse> {
  const query = new URLSearchParams({
    page: String(params.page),
    pageSize: String(params.pageSize),
  });
  if (params.status) query.set("status", params.status);
  if (params.start) query.set("start", params.start);
  if (params.end) query.set("end", params.end);
  return request(`/api/timesheets?${query}`);
}

export function getTimesheet(id: string): Promise<{ week: WeekDetail }> {
  return request(`/api/timesheets/${id}`);
}

export function getProjects(): Promise<{ projects: Project[]; workTypes: WorkType[] }> {
  return request("/api/projects");
}

export function createTimesheetEntry(
  weekId: string,
  input: EntryInput & { date: string },
): Promise<{ entry: TimesheetEntry }> {
  return request(`/api/timesheets/${weekId}/entries`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateTimesheetEntry(
  weekId: string,
  entryId: string,
  input: EntryInput,
): Promise<{ entry: TimesheetEntry }> {
  return request(`/api/timesheets/${weekId}/entries/${entryId}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteTimesheetEntry(weekId: string, entryId: string): Promise<{ ok: true }> {
  return request(`/api/timesheets/${weekId}/entries/${entryId}`, {
    method: "DELETE",
  });
}

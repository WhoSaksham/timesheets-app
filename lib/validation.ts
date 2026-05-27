import type { WorkType } from "@/lib/types";

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLogin(input: { email: unknown; password: unknown }): ValidationResult<{
  email: string;
  password: string;
}> {
  const errors: Record<string, string> = {};
  const email = String(input.email ?? "").trim();
  const password = String(input.password ?? "");
  if (!email) errors.email = "Email is required";
  else if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email";
  if (!password) errors.password = "Password is required";
  else if (password.length < 4) errors.password = "Password is too short";
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { email, password } };
}

export type EntryInput = {
  projectId: string;
  workType: WorkType;
  description: string;
  hours: number;
};

export function validateEntry(
  input: { projectId: unknown; workType: unknown; description: unknown; hours: unknown },
  allowedWorkTypes: readonly string[],
): ValidationResult<EntryInput> {
  const errors: Record<string, string> = {};
  const projectId = String(input.projectId ?? "").trim();
  const workType = String(input.workType ?? "").trim();
  const description = String(input.description ?? "").trim();
  const hoursNum = Number(input.hours);

  if (!projectId) errors.projectId = "Select a project";
  if (!workType) errors.workType = "Select a type of work";
  else if (!allowedWorkTypes.includes(workType)) errors.workType = "Invalid type of work";
  if (!description) errors.description = "Task description is required";
  else if (description.length > 500) errors.description = "Keep description under 500 characters";
  if (!Number.isFinite(hoursNum)) errors.hours = "Hours is required";
  else if (hoursNum < 1) errors.hours = "Hours must be at least 1";
  else if (hoursNum > 24) errors.hours = "Hours cannot exceed 24";

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { projectId, workType: workType as WorkType, description, hours: hoursNum } };
}

"use client";

import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api";
import { validateEntry } from "@/lib/validation";
import type { EntryInput } from "@/lib/validation";
import type { Project, TimesheetEntry, WorkType } from "@/lib/types";

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: EntryInput) => Promise<void>;
  projects: Project[];
  workTypes: WorkType[];
  initial?: TimesheetEntry | null;
};

export default function EntryModal({
  open,
  onClose,
  onSubmit,
  projects,
  workTypes,
  initial,
}: Props) {
  const [projectId, setProjectId] = useState("");
  const [workType, setWorkType] = useState<WorkType>("Bug fixes");
  const [description, setDescription] = useState("");
  const [hours, setHours] = useState(4);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setFormError(null);
    if (initial) {
      setProjectId(initial.projectId);
      setWorkType(initial.workType);
      setDescription(initial.description);
      setHours(initial.hours);
    } else {
      setProjectId(projects[0]?.id ?? "");
      setWorkType((workTypes[0] as WorkType) ?? "Bug fixes");
      setDescription("");
      setHours(4);
    }
  }, [open, initial, projects, workTypes]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const v = validateEntry({ projectId, workType, description, hours }, workTypes);
    if (!v.ok) {
      setErrors(v.errors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await onSubmit(v.value);
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        setErrors(err.fields);
        setFormError(err.message);
      } else {
        setFormError((err as Error).message ?? "Something went wrong");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={initial ? "Edit entry" : "Add new entry"}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 px-2 sm:px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-md rounded-t-lg sm:rounded-lg bg-white shadow-xl max-h-[95vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 sticky top-0 bg-white">
          <h2 className="text-base font-semibold">{initial ? "Edit Entry" : "Add New Entry"}</h2>
          <button onClick={onClose} aria-label="Close" className="text-gray-400 hover:text-black">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M5 5l10 10M15 5L5 15"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} noValidate className="px-5 py-5 space-y-4">
          <SelectField
            id="projectId"
            label="Select Project *"
            value={projectId}
            onChange={setProjectId}
            error={errors.projectId}
            options={projects.map((p) => ({ value: p.id, label: p.name }))}
          />
          <SelectField
            id="workType"
            label="Type of Work *"
            value={workType}
            onChange={(v) => setWorkType(v as WorkType)}
            error={errors.workType}
            options={workTypes.map((w) => ({ value: w, label: w }))}
          />
          <div>
            <label htmlFor="description" className="block text-sm font-medium mb-1.5">
              Task description *
            </label>
            <textarea
              id="description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write text here ..."
              aria-invalid={!!errors.description}
              aria-describedby={errors.description ? "description-error" : "description-hint"}
              className={`w-full rounded-md border px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 ${
                errors.description
                  ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                  : "border-gray-300 focus:border-primary focus:ring-primary"
              }`}
            />
            {errors.description ? (
              <p id="description-error" className="mt-1 text-xs text-red-600">
                {errors.description}
              </p>
            ) : (
              <p id="description-hint" className="text-xs text-gray-400 mt-1">
                A note for extra info
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Hours *</label>
            <div className="flex items-center">
              <button
                type="button"
                aria-label="Decrease hours"
                onClick={() => setHours((h) => Math.max(1, h - 1))}
                className="h-9 w-9 rounded-l-md border border-gray-300 bg-white text-lg leading-none"
              >
                −
              </button>
              <input
                type="number"
                min={1}
                max={24}
                value={hours}
                aria-label="Hours"
                aria-invalid={!!errors.hours}
                onChange={(e) => setHours(parseInt(e.target.value || "0", 10))}
                className="h-9 w-16 border-y border-gray-300 text-center text-sm"
              />
              <button
                type="button"
                aria-label="Increase hours"
                onClick={() => setHours((h) => Math.min(24, h + 1))}
                className="h-9 w-9 rounded-r-md border border-gray-300 bg-white text-lg leading-none"
              >
                +
              </button>
            </div>
            {errors.hours && <p className="mt-1 text-xs text-red-600">{errors.hours}</p>}
          </div>
          {formError && (
            <p role="alert" className="text-sm text-red-600">
              {formError}
            </p>
          )}
          <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-md border border-gray-300 bg-white py-2.5 text-sm font-medium hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-md bg-primary py-2.5 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-60"
            >
              {submitting ? "Saving…" : initial ? "Save changes" : "Add entry"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  error,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium mb-1.5">
        {label}
      </label>
      <select
        id={id}
        value={value}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-md border px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 ${
          error
            ? "border-red-400 focus:border-red-500 focus:ring-red-500"
            : "border-gray-300 focus:border-primary focus:ring-primary"
        }`}
      >
        {!value && <option value="">Select…</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

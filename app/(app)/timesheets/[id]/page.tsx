"use client";

import { use, useEffect, useRef, useState } from "react";
import EntryModal from "@/components/EntryModal";
import { formatDayLabel, formatWeekRange } from "@/lib/format";
import type {
  Project,
  TimesheetEntry,
  WeekDetail,
  WorkType,
} from "@/lib/types";
import EntryRow from "@/components/EntryRow";

const TARGET_HOURS = 40;

function eachWeekDay(startISO: string): string[] {
  const [y, m, d] = startISO.split("-").map(Number);
  const base = new Date(Date.UTC(y, m - 1, d));
  return Array.from({ length: 5 }, (_, i) => {
    const dt = new Date(base);
    dt.setUTCDate(dt.getUTCDate() + i);
    const yy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(dt.getUTCDate()).padStart(2, "0");
    return `${yy}-${mm}-${dd}`;
  });
}

export default function WeekPage({ params }: PageProps<"/timesheets/[id]">) {
  const { id } = use(params);
  const [week, setWeek] = useState<WeekDetail | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [workTypes, setWorkTypes] = useState<WorkType[]>([]);
  const [modalState, setModalState] = useState<{
    open: boolean;
    date: string;
    entry: TimesheetEntry | null;
  }>({ open: false, date: "", entry: null });

  async function loadWeek() {
    const res = await fetch(`/api/timesheets/${id}`);
    if (!res.ok) return;
    const data = await res.json();
    setWeek(data.week);
  }

  useEffect(() => {
    loadWeek();
    fetch("/api/projects")
      .then((r) => r.json())
      .then((d) => {
        setProjects(d.projects);
        setWorkTypes(d.workTypes);
      });
  }, [id]);

  async function submitEntry(input: {
    projectId: string;
    workType: WorkType;
    description: string;
    hours: number;
  }) {
    if (modalState.entry) {
      const res = await fetch(
        `/api/timesheets/${id}/entries/${modalState.entry.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        },
      );
      if (!res.ok) throw new Error("Failed to update");
    } else {
      const res = await fetch(`/api/timesheets/${id}/entries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, date: modalState.date }),
      });
      if (!res.ok) throw new Error("Failed to add");
    }
    await loadWeek();
  }

  async function removeEntry(entry: TimesheetEntry) {
    if (!confirm("Delete this entry?")) return;
    const res = await fetch(`/api/timesheets/${id}/entries/${entry.id}`, {
      method: "DELETE",
    });
    if (res.ok) await loadWeek();
  }

  if (!week) {
    return <div className="text-gray-400">Loading…</div>;
  }

  const days = eachWeekDay(week.startDate);
  const progress = Math.min(
    100,
    Math.round((week.totalHours / TARGET_HOURS) * 100),
  );

  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200 p-8">
        <div className="flex items-start justify-between gap-6 mb-8">
          <div>
            <h1 className="text-xl font-semibold">
              This week&rsquo;s timesheet
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {formatWeekRange(week.startDate, week.endDate)}
            </p>
          </div>
          <div className="w-56">
            <div className="flex items-baseline justify-between mb-1">
              <span className="text-sm font-medium">
                {week.totalHours}/{TARGET_HOURS} hrs
              </span>
              <span className="text-xs text-gray-500">{progress}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
              <div
                className="h-full bg-orange-400 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {days.map((date) => {
            const dayEntries = week.entries.filter((e) => e.date === date);
            return (
              <div key={date} className="grid grid-cols-12 gap-4">
                <div className="col-span-2 pt-2 font-medium">
                  {formatDayLabel(date)}
                </div>
                <div className="col-span-10 space-y-2">
                  {dayEntries.map((entry) => (
                    <EntryRow
                      key={entry.id}
                      entry={entry}
                      onEdit={() => setModalState({ open: true, date, entry })}
                      onDelete={() => removeEntry(entry)}
                    />
                  ))}
                  <button
                    onClick={() =>
                      setModalState({ open: true, date, entry: null })
                    }
                    className="w-full rounded-md border border-dashed border-gray-300 px-4 py-2.5 text-sm text-primary hover:bg-blue-50/40 hover:border-primary/40"
                  >
                    + Add new task
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <EntryModal
        open={modalState.open}
        onClose={() => setModalState({ open: false, date: "", entry: null })}
        onSubmit={submitEntry}
        projects={projects}
        workTypes={workTypes}
        initial={modalState.entry}
      />
    </>
  );
}

"use client";

import Link from "next/link";
import StatusBadge from "./StatusBadge";
import { formatWeekRange } from "@/lib/format";
import type { EntryStatus, WeekSummary } from "@/lib/types";

const ACTION_BY_STATUS: Record<EntryStatus, string> = {
  completed: "View",
  incomplete: "Update",
  missing: "Create",
};

export default function TimesheetsTable({
  weeks,
  loading,
}: {
  weeks: WeekSummary[];
  loading: boolean;
}) {
  if (loading) {
    return (
      <div className="border border-gray-200 rounded-md py-10 text-center text-gray-400 text-sm">
        Loading…
      </div>
    );
  }
  if (weeks.length === 0) {
    return (
      <div className="border border-gray-200 rounded-md py-10 text-center text-gray-400 text-sm">
        No timesheets match your filters.
      </div>
    );
  }
  return (
    <>
      <div className="hidden sm:block overflow-x-auto border border-gray-200 rounded-md">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="text-left font-medium px-4 py-3 w-24">WEEK #</th>
              <th className="text-left font-medium px-4 py-3">DATE</th>
              <th className="text-left font-medium px-4 py-3 w-40">STATUS</th>
              <th className="text-right font-medium px-4 py-3 w-32">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((w) => (
              <tr
                key={w.id}
                className="border-t border-gray-100 hover:bg-gray-50"
              >
                <td className="px-4 py-3">{w.weekNumber}</td>
                <td className="px-4 py-3">
                  {formatWeekRange(w.startDate, w.endDate)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={w.status} />
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/timesheets/${w.id}`}
                    className="text-primary font-medium hover:underline"
                  >
                    {ACTION_BY_STATUS[w.status]}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="sm:hidden divide-y divide-gray-200 border border-gray-200 rounded-md">
        {weeks.map((w) => (
          <li
            key={w.id}
            className="px-4 py-3 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="text-xs text-gray-500">Week {w.weekNumber}</div>
              <div className="text-sm truncate">
                {formatWeekRange(w.startDate, w.endDate)}
              </div>
              <div className="mt-1">
                <StatusBadge status={w.status} />
              </div>
            </div>
            <Link
              href={`/timesheets/${w.id}`}
              className="text-primary text-sm font-medium hover:underline whitespace-nowrap"
            >
              {ACTION_BY_STATUS[w.status]}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

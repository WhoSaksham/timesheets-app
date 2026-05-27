"use client";

import { useEffect, useState } from "react";
import Pagination from "@/components/Pagination";
import TimesheetsTable from "@/components/TimesheetsTable";
import { listTimesheets, type ListWeeksResponse } from "@/lib/api";
import type { EntryStatus } from "@/lib/types";

const PAGE_SIZES = [5, 10, 20];

export default function TimesheetsPage() {
  const [data, setData] = useState<ListWeeksResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [status, setStatus] = useState<EntryStatus | "">("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  useEffect(() => {
    const getData = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await listTimesheets({
          page,
          pageSize,
          status: status || undefined,
          start: start || undefined,
          end: end || undefined,
        });
        setData(res);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    };

    getData();
  }, [page, pageSize, status, start, end]);

  const totalPages = data
    ? Math.max(1, Math.ceil(data.total / data.pageSize))
    : 1;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
      <h1 className="text-xl font-semibold mb-6">Your Timesheets</h1>
      <div className="flex flex-wrap gap-2 sm:gap-3 mb-5">
        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="date"
            value={start}
            onChange={(e) => {
              setStart(e.target.value);
              setPage(1);
            }}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
            aria-label="Start date"
          />
          <span className="text-sm text-gray-400">to</span>
          <input
            type="date"
            value={end}
            onChange={(e) => {
              setEnd(e.target.value);
              setPage(1);
            }}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
            aria-label="End date"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as EntryStatus | "");
            setPage(1);
          }}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm bg-white"
          aria-label="Status filter"
        >
          <option value="">Status</option>
          <option value="completed">Completed</option>
          <option value="incomplete">Incomplete</option>
          <option value="missing">Missing</option>
        </select>
        {(status || start || end) && (
          <button
            onClick={() => {
              setStatus("");
              setStart("");
              setEnd("");
              setPage(1);
            }}
            className="text-sm text-gray-500 hover:text-black px-2"
          >
            Clear
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600 mb-3">
          {error}
        </p>
      )}

      <TimesheetsTable weeks={data?.weeks ?? []} loading={loading} />

      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-4">
        <select
          value={pageSize}
          onChange={(e) => {
            setPageSize(parseInt(e.target.value, 10));
            setPage(1);
          }}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm bg-white self-start"
        >
          {PAGE_SIZES.map((n) => (
            <option key={n} value={n}>
              {n} per page
            </option>
          ))}
        </select>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>
    </div>
  );
}

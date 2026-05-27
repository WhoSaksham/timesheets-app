"use client";

import { useEffect, useRef, useState } from "react";
import type { TimesheetEntry } from "@/lib/types";

export default function EntryRow({
  entry,
  onEdit,
  onDelete,
}: {
  entry: TimesheetEntry;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="flex items-center gap-2 sm:gap-3 rounded-md border border-gray-200 bg-white px-3 sm:px-4 py-2.5">
      <div className="flex-1 truncate text-sm">{entry.description}</div>
      <div className="text-xs text-gray-500 whitespace-nowrap">
        {entry.hours} hrs
      </div>
      <span className="hidden sm:inline-block text-xs font-medium text-primary bg-blue-50 rounded px-2 py-0.5 whitespace-nowrap max-w-[10rem] truncate">
        {entry.projectName}
      </span>
      <div ref={ref} className="relative">
        <button
          aria-label="Entry actions"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
          className="text-gray-400 hover:text-black px-1"
        >
          •••
        </button>
        {menuOpen && (
          <div
            role="menu"
            className="absolute right-0 top-7 z-10 w-28 rounded-md border border-gray-200 bg-white shadow-md py-1"
          >
            <button
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onEdit();
              }}
              className="block w-full px-3 py-1.5 text-left text-sm hover:bg-gray-50"
            >
              Edit
            </button>
            <button
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onDelete();
              }}
              className="block w-full px-3 py-1.5 text-left text-sm text-red-600 hover:bg-red-50"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

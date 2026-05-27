import type { EntryStatus } from "@/lib/types";

const STYLES: Record<EntryStatus, string> = {
  completed: "bg-green-100 text-green-700",
  incomplete: "bg-yellow-100 text-yellow-800",
  missing: "bg-pink-100 text-pink-700",
};

export default function StatusBadge({ status }: { status: EntryStatus }) {
  return (
    <span
      className={`inline-block rounded px-2 py-0.5 text-xs font-medium uppercase ${STYLES[status]}`}
    >
      {status}
    </span>
  );
}

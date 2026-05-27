import type { NextRequest } from "next/server";
import { auth } from "@/auth";
import { listWeeks } from "@/lib/store";
import type { EntryStatus } from "@/lib/types";

const VALID_STATUSES: EntryStatus[] = ["completed", "incomplete", "missing"];

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status");
  const status =
    statusParam && VALID_STATUSES.includes(statusParam as EntryStatus)
      ? (statusParam as EntryStatus)
      : undefined;
  const start = searchParams.get("start") || undefined;
  const end = searchParams.get("end") || undefined;
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get("pageSize") || "5", 10)));
  const { weeks, total } = listWeeks({ status, start, end, page, pageSize });
  return Response.json({ weeks, total, page, pageSize });
}

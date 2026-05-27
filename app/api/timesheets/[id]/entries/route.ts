import type { NextRequest } from "next/server";
import { auth } from "@/auth";
import { workTypes } from "@/lib/mock-data";
import { createEntry } from "@/lib/store";
import { validateEntry } from "@/lib/validation";
import type { WorkType } from "@/lib/types";

export async function POST(
  request: NextRequest,
  ctx: RouteContext<"/api/timesheets/[id]/entries">,
) {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const body = await request.json().catch(() => null);
  if (!body) return Response.json({ error: "Invalid request" }, { status: 400 });
  const validated = validateEntry(body, workTypes);
  if (!validated.ok) {
    return Response.json({ error: "Validation failed", fields: validated.errors }, { status: 400 });
  }
  const date = String(body.date ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return Response.json({ error: "Invalid date" }, { status: 400 });
  }
  const entry = createEntry({
    weekId: id,
    date,
    projectId: validated.value.projectId,
    workType: validated.value.workType as WorkType,
    description: validated.value.description,
    hours: validated.value.hours,
  });
  if (!entry) return Response.json({ error: "Week or project not found" }, { status: 404 });
  return Response.json({ entry }, { status: 201 });
}

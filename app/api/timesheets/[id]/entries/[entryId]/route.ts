import type { NextRequest } from "next/server";
import { auth } from "@/auth";
import { workTypes } from "@/lib/mock-data";
import { deleteEntry, updateEntry } from "@/lib/store";
import { validateEntry } from "@/lib/validation";
import type { WorkType } from "@/lib/types";

export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/timesheets/[id]/entries/[entryId]">,
) {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { entryId } = await ctx.params;
  const body = await request.json().catch(() => null);
  if (!body) return Response.json({ error: "Invalid request" }, { status: 400 });
  const validated = validateEntry(body, workTypes);
  if (!validated.ok) {
    return Response.json({ error: "Validation failed", fields: validated.errors }, { status: 400 });
  }
  const entry = updateEntry(entryId, {
    projectId: validated.value.projectId,
    workType: validated.value.workType as WorkType,
    description: validated.value.description,
    hours: validated.value.hours,
  });
  if (!entry) return Response.json({ error: "Entry not found" }, { status: 404 });
  return Response.json({ entry });
}

export async function DELETE(
  _req: NextRequest,
  ctx: RouteContext<"/api/timesheets/[id]/entries/[entryId]">,
) {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { entryId } = await ctx.params;
  const ok = deleteEntry(entryId);
  if (!ok) return Response.json({ error: "Entry not found" }, { status: 404 });
  return Response.json({ ok: true });
}

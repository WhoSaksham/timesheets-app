import type { NextRequest } from "next/server";
import { auth } from "@/auth";
import { getWeek } from "@/lib/store";

export async function GET(_req: NextRequest, ctx: RouteContext<"/api/timesheets/[id]">) {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const week = getWeek(id);
  if (!week) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ week });
}

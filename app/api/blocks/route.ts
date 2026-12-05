import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { blocks } from "@/db/schema";
import { randomId } from "@/server/password";
import { requireRole } from "@/server/session";

/** Liga ou desliga um bloqueio. O barbeiro só mexe na própria agenda. */
export async function POST(request: Request) {
  const { session, response } = await requireRole(request, ["barber", "admin"]);
  if (!session) return response;

  const payload = (await request.json()) as { barberId?: string; date?: string; time?: string };
  const barberId = session.role === "barber" ? session.barberId ?? "" : payload.barberId ?? "";
  const { date = "", time = "" } = payload;

  if (!barberId || !date || !time) {
    return Response.json({ error: "Informe o barbeiro, a data e o horário." }, { status: 400 });
  }

  const db = getDb();
  const existing = await db
    .select()
    .from(blocks)
    .where(and(eq(blocks.barberId, barberId), eq(blocks.date, date), eq(blocks.time, time)))
    .limit(1);

  if (existing.length > 0) {
    await db.delete(blocks).where(eq(blocks.id, existing[0].id));
    return Response.json({ blocked: false });
  }

  await db.insert(blocks).values({ id: randomId("blk"), barberId, date, time });
  return Response.json({ blocked: true });
}

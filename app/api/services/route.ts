import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { services } from "@/db/schema";
import { randomId } from "@/server/password";
import { requireRole } from "@/server/session";

export async function POST(request: Request) {
  const { session, response } = await requireRole(request, ["admin"]);
  if (!session) return response;

  const payload = (await request.json()) as { name?: string; price?: number; duration?: number };
  const name = payload.name?.trim() ?? "";
  const price = Number(payload.price);
  const duration = Number(payload.duration);

  if (!name || !Number.isFinite(price) || price < 0 || !Number.isFinite(duration) || duration <= 0) {
    return Response.json({ error: "Informe nome, preço e duração válidos." }, { status: 400 });
  }

  const db = getDb();
  const [created] = await db
    .insert(services)
    .values({ id: randomId("srv"), name, description: "Novo serviço", price, duration, active: true })
    .returning();

  return Response.json({ service: created }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { session, response } = await requireRole(request, ["admin"]);
  if (!session) return response;

  const payload = (await request.json()) as { id?: string; active?: boolean; price?: number };
  if (!payload.id) return Response.json({ error: "Informe o serviço." }, { status: 400 });

  const changes: Record<string, unknown> = {};
  if (typeof payload.active === "boolean") changes.active = payload.active;
  if (Number.isFinite(Number(payload.price))) changes.price = Number(payload.price);
  if (Object.keys(changes).length === 0) return Response.json({ ok: true });

  const db = getDb();
  await db.update(services).set(changes).where(eq(services.id, payload.id));
  return Response.json({ ok: true });
}

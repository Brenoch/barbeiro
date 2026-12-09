import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { subscribers } from "@/db/schema";
import { randomId } from "@/server/password";
import { requireRole } from "@/server/session";
import { getSettings } from "@/server/store";
import { chargeSubscriberThisMonth } from "@/server/subscriptions";

/**
 * Cliente do plano mensal fixo. Quem cadastra é a equipe (barbeiro ou
 * proprietário) na hora, digitando nome e telefone — não precisa de nenhum
 * agendamento antes.
 */
export async function POST(request: Request) {
  const { session, response } = await requireRole(request, ["barber", "admin"]);
  if (!session) return response;

  const payload = (await request.json()) as { name?: string; phone?: string };
  const name = payload.name?.trim() ?? "";
  const phone = payload.phone?.trim() ?? "";

  if (name.length < 2) {
    return Response.json({ error: "Informe o nome do cliente." }, { status: 400 });
  }

  const db = getDb();
  const [created] = await db
    .insert(subscribers)
    .values({ id: randomId("sub"), name, phone, active: true })
    .returning();

  return Response.json({ subscriber: created }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { session, response } = await requireRole(request, ["barber", "admin"]);
  if (!session) return response;

  const payload = (await request.json()) as { id?: string; active?: boolean; markPaid?: boolean };
  if (!payload.id) return Response.json({ error: "Informe o cliente." }, { status: 400 });

  // Registro manual: o barbeiro recebeu em mãos e está só anotando aqui, não
  // é uma cobrança de verdade — por isso não pede confirmação de valor, usa
  // o preço configurado na hora.
  if (payload.markPaid) {
    const settings = await getSettings();
    const price = settings?.monthlyPlanPrice ?? 0;
    if (price <= 0) {
      return Response.json({ error: "Defina o valor da mensalidade em Gestão antes de registrar pagamentos." }, { status: 400 });
    }

    const result = await chargeSubscriberThisMonth(payload.id, price);
    if (!result.ok) return Response.json({ error: result.error }, { status: 409 });
    return Response.json({ ok: true, charge: result.charge }, { status: 201 });
  }

  if (typeof payload.active !== "boolean") {
    return Response.json({ error: "Informe o novo estado." }, { status: 400 });
  }

  const db = getDb();
  await db.update(subscribers).set({ active: payload.active }).where(eq(subscribers.id, payload.id));
  return Response.json({ ok: true });
}

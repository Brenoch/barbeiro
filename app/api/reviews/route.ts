import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { appointments, reviews } from "@/db/schema";
import { randomId } from "@/server/password";
import { getSession, requireRole, unauthorized } from "@/server/session";
import { getSettings } from "@/server/store";

/** A partir desta nota o atendimento conta como elogio. */
export const POSITIVE_RATING = 8;

/**
 * Registra a avaliação do cliente e decide se o convite do Google aparece.
 *
 * A nota vai de 1 a 10. De 8 para cima o cliente é convidado a publicar no
 * Google; de 7 para baixo o sistema pergunta antes o que deu errado.
 *
 * No modo "safe" (padrão) o link vai para todo mundo, e a nota baixa apenas
 * ganha o pedido de explicação antes. No modo "strict" o link some nas notas
 * baixas: funciona, mas contraria a política de avaliações do Google, então
 * fica desligado até o proprietário assumir a escolha.
 */
export async function POST(request: Request) {
  const session = await getSession(request);
  if (!session || session.role !== "client") return unauthorized();

  const payload = (await request.json()) as {
    appointmentId?: string;
    rating?: number;
    comment?: string;
  };

  const rating = Number(payload.rating);
  if (!payload.appointmentId || !Number.isInteger(rating) || rating < 1 || rating > 10) {
    return Response.json({ error: "Informe o atendimento e uma nota de 1 a 10." }, { status: 400 });
  }

  const db = getDb();
  const [item] = await db
    .select()
    .from(appointments)
    .where(eq(appointments.id, payload.appointmentId))
    .limit(1);

  if (!item || item.clientId !== session.clientId) return unauthorized();
  if (item.status !== "completed") {
    return Response.json({ error: "Só é possível avaliar um atendimento concluído." }, { status: 400 });
  }

  const existing = await db
    .select()
    .from(reviews)
    .where(eq(reviews.appointmentId, item.id))
    .limit(1);

  if (existing.length > 0) {
    return Response.json({ error: "Este atendimento já foi avaliado." }, { status: 409 });
  }

  const settings = await getSettings();
  const positive = rating >= POSITIVE_RATING;
  const showGoogle =
    Boolean(settings?.googleReviewUrl) && (settings?.reviewMode === "strict" ? positive : true);

  await db.insert(reviews).values({
    id: randomId("rev"),
    appointmentId: item.id,
    barberId: item.barberId,
    clientId: session.clientId,
    clientName: session.displayName,
    rating,
    comment: (payload.comment ?? "").trim().slice(0, 600),
    sentToGoogle: false,
  });

  return Response.json({
    ok: true,
    positive,
    googleReviewUrl: showGoogle ? settings?.googleReviewUrl ?? "" : "",
  });
}

/** Marca que o cliente seguiu para o Google, para medir a conversão. */
export async function PUT(request: Request) {
  const session = await getSession(request);
  if (!session || session.role !== "client") return unauthorized();

  const payload = (await request.json()) as { appointmentId?: string };
  if (!payload.appointmentId) {
    return Response.json({ error: "Informe o atendimento." }, { status: 400 });
  }

  const db = getDb();
  await db
    .update(reviews)
    .set({ sentToGoogle: true })
    .where(eq(reviews.appointmentId, payload.appointmentId));

  return Response.json({ ok: true });
}

/** O proprietário marca uma reclamação como resolvida. */
export async function PATCH(request: Request) {
  const { session, response } = await requireRole(request, ["admin"]);
  if (!session) return response;

  const payload = (await request.json()) as { id?: string };
  if (!payload.id) return Response.json({ error: "Informe a avaliação." }, { status: 400 });

  const db = getDb();
  await db
    .update(reviews)
    .set({ resolvedAt: new Date().toISOString() })
    .where(eq(reviews.id, payload.id));

  return Response.json({ ok: true });
}

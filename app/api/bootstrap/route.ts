import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  appointments,
  availability,
  barbers,
  blocks,
  reviews,
  services,
} from "@/db/schema";
import { finalizeStartedAppointments } from "@/server/automation";
import { getSession, touchSession } from "@/server/session";
import { ensureSeed, getSettings } from "@/server/store";

/**
 * Carrega tudo que a sessão atual tem direito de ver. O recorte acontece
 * aqui: o barbeiro não recebe a agenda dos colegas, e o cliente não recebe
 * telefone nem faturamento de ninguém.
 */
export async function GET(request: Request) {
  await ensureSeed();
  await finalizeStartedAppointments();

  const db = getDb();
  const session = await getSession(request);
  if (session) await touchSession(session.id);

  const settings = await getSettings();
  const serviceRows = await db.select().from(services);
  const barberRows = await db.select().from(barbers);
  const availabilityRows = await db.select().from(availability);

  const shop = {
    shopName: settings?.shopName ?? "Bart do Corte",
    neighborhood: settings?.neighborhood ?? "Campo Grande · RJ",
    googleReviewUrl: settings?.googleReviewUrl ?? "",
    reviewMode: settings?.reviewMode ?? "safe",
  };

  const publicReviews = await buildPublicReviews();

  // Visitante sem sessão vê apenas a vitrine.
  if (!session) {
    return Response.json({
      shop,
      services: serviceRows.filter(row => row.active),
      barbers: barberRows.filter(row => row.active),
      availability: availabilityRows,
      appointments: [],
      blocks: [],
      reviews: [],
      publicReviews,
      pendingReview: null,
    });
  }

  if (session.role === "client") {
    const own = await db
      .select()
      .from(appointments)
      .where(eq(appointments.clientId, session.clientId ?? ""));
    const reviewed = await db.select().from(reviews).where(eq(reviews.clientId, session.clientId ?? ""));
    const reviewedIds = new Set(reviewed.map(row => row.appointmentId));

    // Convite de avaliação: primeiro atendimento concluído ainda sem nota.
    const pendingReview =
      own
        .filter(row => row.status === "completed" && !reviewedIds.has(row.id))
        .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`))[0] ?? null;

    return Response.json({
      shop,
      services: serviceRows.filter(row => row.active),
      barbers: barberRows.filter(row => row.active),
      availability: availabilityRows,
      appointments: own.map(row => ({ ...row, phone: "" })),
      blocks: [],
      reviews: [],
      publicReviews,
      pendingReview: pendingReview
        ? {
            id: pendingReview.id,
            barberId: pendingReview.barberId,
            serviceId: pendingReview.serviceId,
            date: pendingReview.date,
          }
        : null,
    });
  }

  if (session.role === "barber") {
    const barberId = session.barberId ?? "";
    const own = await db.select().from(appointments).where(eq(appointments.barberId, barberId));
    const ownBlocks = await db.select().from(blocks).where(eq(blocks.barberId, barberId));
    const ownReviews = await db.select().from(reviews).where(eq(reviews.barberId, barberId));

    return Response.json({
      shop,
      services: serviceRows,
      barbers: barberRows,
      availability: availabilityRows.filter(row => row.barberId === barberId),
      appointments: own,
      blocks: ownBlocks,
      // O barbeiro vê a própria nota, sem os comentários dos colegas.
      reviews: ownReviews.map(row => ({ ...row, clientName: "" })),
      publicReviews,
      pendingReview: null,
    });
  }

  return Response.json({
    shop,
    services: serviceRows,
    barbers: barberRows,
    availability: availabilityRows,
    appointments: await db.select().from(appointments),
    blocks: await db.select().from(blocks),
    reviews: await db.select().from(reviews),
    publicReviews,
    pendingReview: null,
  });
}

/** Só o primeiro nome e a inicial do sobrenome vão para a vitrine pública. */
function publicName(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Cliente";
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[1][0].toUpperCase()}.`;
}

/**
 * Vitrine de reputação da landing page.
 *
 * A média é de todas as notas, sem maquiar. Os depoimentos exibidos são os
 * elogios com texto — mostrar reclamação na página de vendas não ajuda
 * ninguém, e a média honesta continua ao lado.
 */
async function buildPublicReviews() {
  const db = getDb();
  const rows = await db.select().from(reviews);

  if (rows.length === 0) {
    return { average: 0, count: 0, testimonials: [] };
  }

  const average = rows.reduce((sum, row) => sum + row.rating, 0) / rows.length;

  const testimonials = rows
    .filter(row => row.rating >= 8 && row.comment.trim().length > 0)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6)
    .map(row => ({
      id: row.id,
      name: publicName(row.clientName),
      rating: row.rating,
      comment: row.comment,
      barberId: row.barberId,
      createdAt: row.createdAt,
    }));

  return { average, count: rows.length, testimonials };
}

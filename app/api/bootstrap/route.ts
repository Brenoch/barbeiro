import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  appointments,
  availability,
  barbers,
  blocks,
  services,
} from "@/db/schema";
import { env } from "cloudflare:workers";
import { finalizeStartedAppointments } from "@/server/automation";
import { readVapidConfig, vapidPublicKey } from "@/server/webpush";
import { getSession, touchSession } from "@/server/session";
import { BLOCK_SLOT_MINUTES, dateISO, ensureSeed, getSettings } from "@/server/store";

/** Horário indisponível, sem dizer de quem é nem por quê. */
type BusySlot = { barberId: string; date: string; time: string; duration: number };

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
  const vapidConfig = readVapidConfig(env as unknown as Record<string, string | undefined>);
  const serviceRows = await db.select().from(services);
  const barberRows = await db.select().from(barbers);
  const availabilityRows = await db.select().from(availability);

  const shop = {
    shopName: settings?.shopName ?? "Bart do Corte",
    neighborhood: settings?.neighborhood ?? "Campo Grande · RJ",
  };

  // A inscrição de push é dado interno da equipe: nunca sai para o cliente.
  const publicBarbers = barberRows
    .filter(row => row.active)
    .map(row => ({ ...row, pushSubscription: "" }));

  /**
   * Horários já tomados, para o cliente não escolher um que vai ser recusado
   * na confirmação. Vai anonimizado: só barbeiro, dia, hora e duração — quem
   * agendou e se foi bloqueio do barbeiro não são da conta de quem está
   * marcando. Só o futuro, porque agenda passada não muda mais nada.
   */
  const today = dateISO();
  const durations = new Map(serviceRows.map(row => [row.id, row.duration]));

  const busySlots: BusySlot[] = [
    ...(await db.select().from(appointments))
      .filter(row => row.status !== "cancelled" && row.date >= today)
      .map(row => ({
        barberId: row.barberId,
        date: row.date,
        time: row.time,
        duration: durations.get(row.serviceId) ?? 30,
      })),
    ...(await db.select().from(blocks))
      .filter(row => row.date >= today)
      .map(row => ({
        barberId: row.barberId,
        date: row.date,
        time: row.time,
        duration: BLOCK_SLOT_MINUTES,
      })),
  ];

  // Visitante sem sessão vê apenas a vitrine.
  if (!session) {
    return Response.json({
      shop,
      services: serviceRows.filter(row => row.active),
      barbers: publicBarbers,
      availability: availabilityRows,
      appointments: [],
      blocks: [],
      busySlots,
    });
  }

  if (session.role === "client") {
    const own = await db
      .select()
      .from(appointments)
      .where(eq(appointments.clientId, session.clientId ?? ""));

    return Response.json({
      shop,
      services: serviceRows.filter(row => row.active),
      barbers: publicBarbers,
      availability: availabilityRows,
      appointments: own.map(row => ({ ...row, phone: "" })),
      blocks: [],
      busySlots,
    });
  }

  if (session.role === "barber") {
    const barberId = session.barberId ?? "";
    const own = await db.select().from(appointments).where(eq(appointments.barberId, barberId));
    const ownBlocks = await db.select().from(blocks).where(eq(blocks.barberId, barberId));

    return Response.json({
      shop,
      services: serviceRows,
      barbers: barberRows.map(row =>
        row.id === barberId ? row : { ...row, pushSubscription: "" },
      ),
      availability: availabilityRows.filter(row => row.barberId === barberId),
      appointments: own,
      blocks: ownBlocks,
      busySlots,
      pushReady: Boolean(vapidConfig),
      vapidPublicKey: vapidConfig ? vapidPublicKey(vapidConfig) : "",
    });
  }

  return Response.json({
    shop,
    services: serviceRows,
    barbers: barberRows,
    availability: availabilityRows,
    pushReady: Boolean(vapidConfig),
    busySlots,
    appointments: await db.select().from(appointments),
    blocks: await db.select().from(blocks),
  });
}

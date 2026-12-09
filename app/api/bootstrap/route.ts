import { getDb } from "@/db";
import { availability, barbers, blocks, services, subscribers, subscriptionCharges } from "@/db/schema";
import { env } from "cloudflare:workers";
import { finalizeStartedAppointments } from "@/server/automation";
import { readVapidConfig, vapidPublicKey } from "@/server/webpush";
import { getSession, touchSession } from "@/server/session";
import { BLOCK_SLOT_MINUTES, dateISO, ensureSeed } from "@/server/store";

/** Horário indisponível, sem dizer de quem é nem por quê. */
type BusySlot = { barberId: string; date: string; time: string; duration: number };

/**
 * Carrega tudo que a sessão atual tem direito de ver. O recorte acontece
 * aqui: o barbeiro não recebe a agenda dos colegas, e o cliente não recebe
 * telefone nem faturamento de ninguém.
 */
export async function GET(request: Request) {
  const db = getDb();

  // Essas duas precisam rodar antes do resto (a segunda pode escrever no
  // banco), mas cada uma já traz tudo que o restante da função precisa —
  // nada abaixo torna a consultar `shop_settings` ou `appointments` de novo.
  const [settings, appointmentRows] = await Promise.all([ensureSeed(), finalizeStartedAppointments()]);

  const [session, [serviceRows, barberRows, availabilityRows, blockRows, subscriberRows, chargeRows]] = await Promise.all([
    getSession(request).then(async found => {
      if (found) await touchSession(found.id);
      return found;
    }),
    // Uma viagem só ao D1 para as seis tabelas, em vez de seis.
    db.batch([
      db.select().from(services),
      db.select().from(barbers),
      db.select().from(availability),
      db.select().from(blocks),
      db.select().from(subscribers),
      db.select().from(subscriptionCharges),
    ]),
  ]);

  const vapidConfig = readVapidConfig(env as unknown as Record<string, string | undefined>);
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
    ...appointmentRows
      .filter(row => row.status !== "cancelled" && row.date >= today)
      .map(row => ({
        barberId: row.barberId,
        date: row.date,
        time: row.time,
        duration: durations.get(row.serviceId) ?? 30,
      })),
    ...blockRows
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
    const own = appointmentRows.filter(row => row.clientId === session.clientId);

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

    return Response.json({
      shop,
      services: serviceRows,
      barbers: barberRows.map(row =>
        row.id === barberId ? row : { ...row, pushSubscription: "" },
      ),
      availability: availabilityRows.filter(row => row.barberId === barberId),
      appointments: appointmentRows.filter(row => row.barberId === barberId),
      blocks: blockRows.filter(row => row.barberId === barberId),
      busySlots,
      pushReady: Boolean(vapidConfig),
      vapidPublicKey: vapidConfig ? vapidPublicKey(vapidConfig) : "",
      subscribers: subscriberRows,
      subscriptionCharges: chargeRows,
      monthlyPlanPrice: settings?.monthlyPlanPrice ?? 0,
    });
  }

  return Response.json({
    shop,
    services: serviceRows,
    barbers: barberRows,
    availability: availabilityRows,
    pushReady: Boolean(vapidConfig),
    busySlots,
    appointments: appointmentRows,
    blocks: blockRows,
    subscribers: subscriberRows,
    subscriptionCharges: chargeRows,
    monthlyPlanPrice: settings?.monthlyPlanPrice ?? 0,
  });
}

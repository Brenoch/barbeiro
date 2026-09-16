import { env } from "cloudflare:workers";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { barbers, notifications, services } from "@/db/schema";
import { randomId } from "./password";
import { readVapidConfig, sendPush, type PushSubscription } from "./webpush";

type AppointmentLike = {
  id: string;
  client: string;
  serviceId: string;
  barberId: string;
  date: string;
  time: string;
};

/** "2026-09-08" vira "08/09". O ano só polui o aviso. */
function shortDate(value: string) {
  const [, month, day] = value.split("-");
  return month && day ? `${day}/${month}` : value;
}

function parseSubscription(raw: string): PushSubscription | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<PushSubscription>;
    if (!parsed.endpoint || !parsed.keys?.p256dh || !parsed.keys?.auth) return null;
    return parsed as PushSubscription;
  } catch {
    return null;
  }
}

/**
 * Monta e envia o aviso de um agendamento pro barbeiro do horário.
 *
 * Nunca lança: qualquer falha vira uma linha na tabela `notifications`. Quem
 * chama aguarda esta função — em Workers, uma promessa solta some junto com
 * a resposta, então o envio precisa terminar antes do handler devolver.
 */
export async function notifyAppointment(appointment: AppointmentLike, kind: "created" | "cancelled") {
  const config = readVapidConfig(env as unknown as Record<string, string | undefined>);
  if (!config) return;

  const db = getDb();

  const [barber] = await db.select().from(barbers).where(eq(barbers.id, appointment.barberId)).limit(1);
  const subscription = barber ? parseSubscription(barber.pushSubscription) : null;
  if (!subscription) return;

  const [service] = await db.select().from(services).where(eq(services.id, appointment.serviceId)).limit(1);
  const when = `${shortDate(appointment.date)} às ${appointment.time}`;

  const payload =
    kind === "created"
      ? {
          title: "Novo agendamento",
          body: `${appointment.client} — ${service?.name ?? "Atendimento"}, ${when}`,
          url: "/barbeiro",
        }
      : {
          title: "Agendamento cancelado",
          body: `${appointment.client} — ${service?.name ?? "Atendimento"}, ${when}`,
          url: "/barbeiro",
        };

  const result = await sendPush(config, subscription, payload);

  // Inscrição morta: apaga, senão toda notificação futura falha do mesmo jeito.
  if (!result.ok && result.gone) {
    await db.update(barbers).set({ pushSubscription: "" }).where(eq(barbers.id, appointment.barberId));
  }

  await db.insert(notifications).values({
    id: randomId("ntf"),
    appointmentId: appointment.id,
    kind,
    barberId: appointment.barberId,
    status: result.ok ? "sent" : "failed",
    error: result.ok ? "" : result.error,
  });
}

/**
 * Envia sem nunca deixar o erro subir. O aviso é acessório — o agendamento
 * já está salvo e vale mais que a notificação chegar.
 */
export async function notifySafely(appointment: AppointmentLike, kind: "created" | "cancelled") {
  try {
    await notifyAppointment(appointment, kind);
  } catch {
    // intencionalmente vazio
  }
}

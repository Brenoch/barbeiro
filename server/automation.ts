import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { appointments } from "@/db/schema";

/**
 * Conclui e marca como pago todo atendimento cujo horário já passou.
 * Requisito da barbearia: o barbeiro não precisa dar baixa manual.
 * Roda no servidor, então vale para todos os aparelhos ao mesmo tempo.
 */
export async function finalizeStartedAppointments(now = new Date()) {
  const db = getDb();
  const pending = await db.select().from(appointments).where(eq(appointments.status, "confirmed"));
  const currentTime = now.getTime();

  for (const item of pending) {
    const startsAt = new Date(`${item.date}T${item.time}:00`).getTime();
    if (!Number.isFinite(startsAt) || startsAt > currentTime) continue;

    await db
      .update(appointments)
      .set({
        status: "completed",
        paid: true,
        paymentMethod: item.paymentMethod ?? "Pix",
        autoCompletedAt: now.toISOString(),
      })
      .where(eq(appointments.id, item.id));
  }
}

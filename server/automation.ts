import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { appointments } from "@/db/schema";
import { shouldFinalize } from "./automation-rules";

/**
 * Conclui e marca como pago todo atendimento cujo horário já passou.
 * Roda no servidor, então vale para todos os aparelhos ao mesmo tempo.
 *
 * Devolve a tabela inteira já com as conclusões aplicadas, para quem chamou
 * não precisar consultar `appointments` de novo logo em seguida — cada
 * consulta ao D1 é uma viagem de rede, e o bootstrap já faz várias.
 */
export async function finalizeStartedAppointments(now = new Date()) {
  const db = getDb();
  const rows = await db.select().from(appointments);

  return Promise.all(
    rows.map(async item => {
      if (item.status !== "confirmed" || !shouldFinalize(item, now)) return item;

      const patch = {
        status: "completed" as const,
        paid: true,
        paymentMethod: item.paymentMethod ?? "Pix",
        autoCompletedAt: now.toISOString(),
      };
      await db.update(appointments).set(patch).where(eq(appointments.id, item.id));
      return { ...item, ...patch };
    }),
  );
}

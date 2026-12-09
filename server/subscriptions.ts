import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { subscribers, subscriptionCharges } from "@/db/schema";
import { randomId } from "./password";
import { shopClock } from "./timezone";

/** "2026-09-17" vira "2026-09" — o mês que está sendo pago agora, no fuso da barbearia. */
function currentMonth(now = new Date()) {
  return shopClock(now).date.slice(0, 7);
}

/**
 * Registra que o cliente pagou a mensalidade deste mês. Não é uma cobrança:
 * o barbeiro recebe em mãos (dinheiro, Pix) e só anota aqui depois — é isso
 * que soma no faturamento. Um mês só pode ser registrado uma vez, pra um
 * clique duplicado não contar o mesmo pagamento duas vezes.
 */
export async function chargeSubscriberThisMonth(subscriberId: string, amount: number) {
  const db = getDb();
  const month = currentMonth();

  const [subscriber] = await db.select().from(subscribers).where(eq(subscribers.id, subscriberId)).limit(1);
  if (!subscriber) return { ok: false as const, error: "Cliente do plano não encontrado." };
  if (subscriber.lastBilledMonth === month) {
    return { ok: false as const, error: "A mensalidade deste mês já foi registrada." };
  }

  const charge = { id: randomId("sch"), subscriberId, month, amount, createdAt: new Date().toISOString() };
  await db.insert(subscriptionCharges).values(charge);
  await db.update(subscribers).set({ lastBilledMonth: month }).where(eq(subscribers.id, subscriberId));

  return { ok: true as const, charge };
}

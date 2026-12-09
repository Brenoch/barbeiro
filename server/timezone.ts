/**
 * A barbearia opera no horário de Brasília, mas o runtime do Worker roda em
 * UTC — não existe "fuso local" configurado. Qualquer `new Date().getHours()`
 * ou `date < dateISO()` feito sem passar por aqui está, na prática, comparando
 * contra o relógio de Londres, não o da barbearia: um cliente que tentasse
 * marcar às 14h via horário de Brasília era comparado contra as 17h em UTC, e
 * qualquer horário do dia antes disso parecia "já passado".
 */
const SHOP_TIMEZONE = "America/Sao_Paulo";

/** "AAAA-MM-DD" e "HH:MM" de um instante, no fuso da barbearia. */
export function shopClock(instant: Date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: SHOP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(instant);

  const map = Object.fromEntries(parts.map(part => [part.type, part.value]));
  // Algumas implementações de Intl devolvem "24" para meia-noite em hour12:false.
  const hour = map.hour === "24" ? "00" : map.hour;
  return { date: `${map.year}-${map.month}-${map.day}`, time: `${hour}:${map.minute}` };
}

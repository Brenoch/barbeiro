import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { barbers } from "@/db/schema";
import { getSession, forbidden, unauthorized } from "@/server/session";

/** Teto do que é aceito no banco, depois da compressão feita no navegador. */
const MAX_PHOTO_BYTES = 300_000;
const ALLOWED_PHOTO = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

export async function PATCH(request: Request) {
  const session = await getSession(request);
  if (!session) return unauthorized();
  if (session.role === "client") return forbidden();

  const payload = (await request.json()) as {
    id?: string;
    active?: boolean;
    specialty?: string;
    photo?: string;
  };

  // O barbeiro só mexe no próprio cadastro; o proprietário mexe em qualquer um.
  const id = session.role === "barber" ? session.barberId ?? "" : payload.id ?? "";
  if (!id) return Response.json({ error: "Informe o barbeiro." }, { status: 400 });
  if (session.role === "barber" && payload.id && payload.id !== id) {
    return forbidden("Você só pode alterar o seu próprio cadastro.");
  }

  const changes: Record<string, unknown> = {};

  if (typeof payload.photo === "string") {
    const photo = payload.photo.trim();

    if (photo === "") {
      changes.photo = "";
    } else if (!ALLOWED_PHOTO.test(photo)) {
      return Response.json({ error: "Envie uma imagem JPEG, PNG ou WEBP." }, { status: 400 });
    } else if (photo.length > MAX_PHOTO_BYTES) {
      return Response.json({ error: "A imagem ficou grande demais. Tente outra foto." }, { status: 413 });
    } else {
      changes.photo = photo;
    }
  }

  if (typeof payload.specialty === "string") {
    changes.specialty = payload.specialty.trim().slice(0, 60);
  }

  // Ativar ou desativar barbeiro continua sendo decisão do proprietário.
  if (typeof payload.active === "boolean") {
    if (session.role !== "admin") return forbidden();
    changes.active = payload.active;
  }

  if (Object.keys(changes).length === 0) return Response.json({ ok: true });

  const db = getDb();
  await db.update(barbers).set(changes).where(eq(barbers.id, id));
  return Response.json({ ok: true });
}

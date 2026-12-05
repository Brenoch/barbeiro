/**
 * Acesso à API da barbearia. Toda requisição vai com `credentials: "include"`
 * porque a sessão viaja num cookie HttpOnly que o JavaScript não enxerga.
 */

export type ApiRole = "client" | "barber" | "admin";

export type ApiSession = {
  role: ApiRole;
  name: string;
  barberId: string | null;
  mustChangePassword: boolean;
};

export type ApiService = {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  active: boolean;
};

export type ApiBarber = {
  id: string;
  name: string;
  specialty: string;
  /** Data URI da foto, ou string vazia quando o barbeiro ainda não enviou. */
  photo: string;
  active: boolean;
};

export type ApiAppointment = {
  id: string;
  clientId: string | null;
  client: string;
  phone: string;
  serviceId: string;
  barberId: string;
  date: string;
  time: string;
  status: "confirmed" | "completed" | "cancelled" | "noshow";
  paid: boolean;
  paymentMethod: string | null;
  autoCompletedAt: string | null;
};

export type ApiAvailability = {
  barberId: string;
  weekday: number;
  enabled: boolean;
  start: string;
  end: string;
};

export type ApiBlock = { id: string; barberId: string; date: string; time: string };

export type ApiReview = {
  id: string;
  appointmentId: string;
  barberId: string;
  clientName: string;
  rating: number;
  comment: string;
  sentToGoogle: boolean;
  resolvedAt: string | null;
  createdAt: string;
};

export type ApiShop = {
  shopName: string;
  neighborhood: string;
  googleReviewUrl: string;
  reviewMode: "safe" | "strict";
};

export type Testimonial = {
  id: string;
  name: string;
  rating: number;
  comment: string;
  barberId: string;
  createdAt: string;
};

/** Reputação exibida na landing page, visível para quem não está logado. */
export type PublicReviews = {
  average: number;
  count: number;
  testimonials: Testimonial[];
};

export type PendingReview = {
  id: string;
  barberId: string;
  serviceId: string;
  date: string;
};

export type Bootstrap = {
  shop: ApiShop;
  services: ApiService[];
  barbers: ApiBarber[];
  availability: ApiAvailability[];
  appointments: ApiAppointment[];
  blocks: ApiBlock[];
  reviews: ApiReview[];
  publicReviews: PublicReviews;
  pendingReview: PendingReview | null;
};

export type ApiAccount = {
  id: string;
  username: string;
  role: ApiRole;
  barberId: string | null;
  displayName: string;
  active: boolean;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
  createdAt: string;
};

export type ApiDevice = {
  id: string;
  role: ApiRole;
  displayName: string;
  userAgent: string;
  createdAt: string;
  lastSeenAt: string;
  current: boolean;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    credentials: "include",
    headers: init?.body ? { "Content-Type": "application/json" } : undefined,
    ...init,
  });

  const text = await response.text();
  const payload = text ? (JSON.parse(text) as Record<string, unknown>) : {};

  if (!response.ok) {
    const message = typeof payload.error === "string" ? payload.error : "Não foi possível concluir a ação.";
    throw new ApiError(message, response.status);
  }

  return payload as T;
}

const body = (value: unknown) => JSON.stringify(value);

export const api = {
  session: () => call<{ session: ApiSession | null; setupRequired: boolean }>("/api/session"),

  bootstrap: () => call<Bootstrap>("/api/bootstrap"),

  loginStaff: (username: string, password: string) =>
    call<{ session: ApiSession }>("/api/session", {
      method: "POST",
      body: body({ mode: "staff", username, password }),
    }),

  loginClient: (name: string, phone: string) =>
    call<{ session: ApiSession }>("/api/session", {
      method: "POST",
      body: body({ mode: "client", name, phone }),
    }),

  createOwner: (username: string, password: string, name: string) =>
    call<{ session: ApiSession }>("/api/session/setup", {
      method: "POST",
      body: body({ username, password, name }),
    }),

  changePassword: (currentPassword: string, newPassword: string) =>
    call<{ ok: true }>("/api/session/password", {
      method: "POST",
      body: body({ currentPassword, newPassword }),
    }),

  logout: () => call<{ ok: true }>("/api/session", { method: "DELETE" }),

  book: (input: { serviceId: string; barberId: string; date: string; time: string; client?: string; phone?: string }) =>
    call<{ appointment: ApiAppointment }>("/api/appointments", { method: "POST", body: body(input) }),

  updateAppointment: (input: {
    id: string;
    status: ApiAppointment["status"];
    paid?: boolean;
    paymentMethod?: string;
  }) => call<{ appointment: ApiAppointment }>("/api/appointments", { method: "PATCH", body: body(input) }),

  toggleBlock: (date: string, time: string, barberId?: string) =>
    call<{ blocked: boolean }>("/api/blocks", { method: "POST", body: body({ date, time, barberId }) }),

  updateAvailability: (weekday: number, changes: Partial<ApiAvailability>) =>
    call<{ ok: true }>("/api/availability", { method: "PATCH", body: body({ weekday, ...changes }) }),

  addService: (name: string, price: number, duration: number) =>
    call<{ service: ApiService }>("/api/services", { method: "POST", body: body({ name, price, duration }) }),

  updateService: (id: string, changes: { active?: boolean; price?: number }) =>
    call<{ ok: true }>("/api/services", { method: "PATCH", body: body({ id, ...changes }) }),

  updateBarber: (id: string, changes: { active?: boolean; specialty?: string; photo?: string }) =>
    call<{ ok: true }>("/api/barbers", { method: "PATCH", body: body({ id, ...changes }) }),

  updateSettings: (changes: Partial<ApiShop> & { clearDemo?: boolean }) =>
    call<{ ok: true }>("/api/settings", { method: "PATCH", body: body(changes) }),

  submitReview: (appointmentId: string, rating: number, comment: string) =>
    call<{ positive: boolean; googleReviewUrl: string }>("/api/reviews", {
      method: "POST",
      body: body({ appointmentId, rating, comment }),
    }),

  markSentToGoogle: (appointmentId: string) =>
    call<{ ok: true }>("/api/reviews", { method: "PUT", body: body({ appointmentId }) }),

  resolveReview: (id: string) =>
    call<{ ok: true }>("/api/reviews", { method: "PATCH", body: body({ id }) }),

  accounts: () => call<{ accounts: ApiAccount[]; barbers: ApiBarber[] }>("/api/security/accounts"),

  createAccount: (username: string, barberId: string) =>
    call<{ username: string; temporaryPassword: string }>("/api/security/accounts", {
      method: "POST",
      body: body({ username, barberId }),
    }),

  updateAccount: (id: string, action: "reset" | "activate" | "deactivate") =>
    call<{ temporaryPassword?: string; active?: boolean }>("/api/security/accounts", {
      method: "PATCH",
      body: body({ id, action }),
    }),

  devices: () => call<{ sessions: ApiDevice[]; clientCount: number }>("/api/security/sessions"),

  revokeDevice: (id: string) =>
    call<{ ok: true }>("/api/security/sessions", { method: "DELETE", body: body({ id }) }),
};

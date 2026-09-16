import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host") ?? "localhost:3000";
  const protocol = headerStore.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const image = `${protocol}://${host}/og.webp`;
  const title = "Bart do Corte | Agendamento online";
  const description = "Escolha o serviço, o barbeiro e o melhor horário na Bart do Corte.";

  return {
    title,
    description,
    // No iPhone, a notificação push só funciona depois de "Adicionar à Tela
    // de Início" — o manifest é o que torna esse atalho possível.
    manifest: "/manifest.json",
    icons: { icon: "/favicon.ico", shortcut: "/favicon.ico", apple: "/bart-logo.jpg" },
    openGraph: { title, description, images: [{ url: image, width: 1672, height: 941 }], type: "website" },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}

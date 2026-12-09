import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

// Contrato do visual, emitido como comentário HTML para poder ser auditado no build.
const DIRECTION_CONTRACT = `
THESIS: Marcar horário é pegar a ficha da vez. Cada agendamento vira um ticket amarelo destacável; recusa o preto-e-dourado "premium" que toda barbearia usa.
OWN-WORLD: amarelo de ficha (#FFD31A) ocupando regiões inteiras, preto de carimbo com contorno grosso de desenho, vermelho de carimbo só para confirmação e erro, picote serrilhado, número de bilheteria condensado (Big Shoulders), corpo em Archivo. Borda dura, sombra preta sólida de ficha empilhada, nada borrado.
STORY: O cliente vê a cara da Bart do Corte, entende que marca em poucos toques, pega a ficha e sai com o ticket carimbado.
FIRST VIEWPORT: celular; fundo amarelo inteiro; o selo do logo carimbado e girado sobre uma ficha clara gigante com BART DO CORTE em letra condensada; picote; canhoto preto com o botão de agendar ocupando a largura.
FORM: Ficha da Vez, 4º da lista ordenada, seed e0934cf7.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
`;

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
    icons: { icon: "/favicon.ico", shortcut: "/favicon.ico", apple: "/bart-logo-180.png" },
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
      <body className="antialiased">
        <div hidden dangerouslySetInnerHTML={{ __html: `<!-- ${DIRECTION_CONTRACT} -->` }} />
        {children}
      </body>
    </html>
  );
}

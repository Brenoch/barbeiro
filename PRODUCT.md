# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Clientes** (principal): jovens de 15 a 30 anos de Campo Grande, Rio de Janeiro, ligados à cultura de rua. Cortam degradê, nevou, pigmentação e reflexo, e acompanham a barbearia pelo Instagram. Usam o site no celular (iPhone e Android) para marcar e cancelar horário.
- **Barbeiros**: cada um vê a própria agenda, bloqueia horários, marca atendimentos como concluídos, cadastra mensalistas e recebe notificação push de novos agendamentos. Usam o app no celular, instalado na tela de início.
- **Proprietário**: vê faturamento, ocupação e desempenho da equipe; gerencia serviços, barbeiros, acessos e o valor da mensalidade.

## Product Purpose

Sistema de agendamento e gestão da barbearia Bart do Corte. O cliente marca horário sem senha (nome e telefone), o barbeiro é avisado na hora e o dono acompanha o caixa. O sucesso é o cliente marcar sozinho, sem precisar chamar no WhatsApp.

## Positioning

É o app da própria Bart do Corte, com a cara da barbearia, e não uma plataforma genérica de agendamento: sem taxa por agendamento, sem marketplace de concorrentes ao lado.

## Operating Context

- Três portais: `/` (cliente), `/barbeiro` e `/barbearia` (proprietário).
- Expediente: terça a sexta das 9h às 19h, sábado das 9h às 18h (varia por barbeiro).
- Clientes pagam presencialmente. O plano mensal é só uma anotação feita pelo barbeiro.
- Notificações push dependem do app instalado na tela de início (exigência do iOS).

## Capabilities and Constraints

- Stack: React (vinext), um componente principal em `app/bart-app.tsx`, estilos em `app/globals.css`, Cloudflare Workers + D1.
- Projeto de orçamento curto (R$ 1.000 a 1.200 no total): o redesign é visual. Não entra funcionalidade nova nem complexa, e todo comportamento atual se mantém.
- Escopo do redesign: as três áreas (cliente, barbeiro e proprietário).

## Brand Commitments

- Nome: Bart do Corte, barbearia em Campo Grande, Rio de Janeiro.
- Logo: selo circular com o Bart (personagem amarelo de desenho) ao lado do barbeiro, faixa branca escrita "DO CORTE" e tesoura (`public/bart-logo-512.png`).
- Personalidade confirmada: irreverente, humor de desenho animado, cultura de rua. O site deve assumir essa pegada, não tratar o logo como um selo sóbrio.
- Instagram: @barbearia_bartdocorte.

## Evidence on Hand

- Logo em `public/bart-logo-512.png`, `public/bart-logo-180.png` e `public/bart-logo.jpg`.
- Fotos reais de cortes: `public/referencia-corte-barba.jpg`, `referencia-corte-infantil.jpg`, `referencia-pigmentacao.jpg`, `referencia-nevou.jpg`, `referencia-reflexo.jpg`.
- Não há depoimentos, número de clientes, avaliações ou prêmios. Nada disso deve ser inventado.

## Product Principles

1. Marcar um horário no celular precisa ser mais rápido que mandar mensagem.
2. A barbearia tem cara própria: o app parece a Bart do Corte, não um template.
3. Para barbeiro e dono, clareza vem antes de enfeite. A marca aparece nos detalhes.
4. Sem promessa falsa: preços, horários e disponibilidade refletem o que é real.

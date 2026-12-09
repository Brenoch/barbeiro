---
name: Bart do Corte
description: Agendamento da barbearia como a ficha amarela da vez, carimbada e destacável.
colors:
  ticket: "#ffd31a"
  ticket-deep: "#f2b705"
  ticket-pale: "#fff1b0"
  ink: "#141210"
  ink-soft: "#2a2724"
  ink-line: "#46423c"
  paper: "#f3f1ea"
  card: "#fdfcf8"
  muted: "#615e57"
  muted-on-ink: "#b4b0a6"
  muted-on-ticket: "#5a4a06"
  line: "#d6d2c6"
  stamp: "#c8261a"
  ok: "#2b7442"
  ticket-hover: "#ffdd45"
  disabled-text: "#8a867d"
  disabled-text-soft: "#8f8b82"
  disabled-text-strong: "#7d796f"
  muted-faint-on-ink: "#8d897f"
  placeholder: "#9c988e"
  stamp-pale: "#fbe6e3"
  ok-pale: "#cfe5d4"
typography:
  display:
    fontFamily: "Big Shoulders, Arial Narrow, sans-serif"
    fontSize: "clamp(76px, 25vw, 140px)"
    fontWeight: 900
    lineHeight: 0.8
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Big Shoulders, Arial Narrow, sans-serif"
    fontSize: "clamp(48px, 14vw, 72px)"
    fontWeight: 900
    lineHeight: 0.85
  title:
    fontFamily: "Big Shoulders, Arial Narrow, sans-serif"
    fontSize: "42px"
    fontWeight: 900
    lineHeight: 0.9
  number:
    fontFamily: "Big Shoulders, Arial Narrow, sans-serif"
    fontSize: "22px"
    fontWeight: 900
    lineHeight: 1
    fontFeature: "tnum"
  body:
    fontFamily: "Archivo, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.45
  body-small:
    fontFamily: "Archivo, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Archivo, Arial, sans-serif"
    fontSize: "11px"
    fontWeight: 800
    letterSpacing: "0.08em"
  step-12:
    fontSize: "12px"
  step-14:
    fontSize: "14px"
  step-16:
    fontSize: "16px"
  step-17:
    fontSize: "17px"
  step-18:
    fontSize: "18px"
  step-19:
    fontSize: "19px"
  step-20:
    fontSize: "20px"
  step-24:
    fontSize: "24px"
  step-26:
    fontSize: "26px"
  step-28:
    fontSize: "28px"
  step-30:
    fontSize: "30px"
  step-32:
    fontSize: "32px"
  step-34:
    fontSize: "34px"
  step-36:
    fontSize: "36px"
  step-38:
    fontSize: "38px"
  step-40:
    fontSize: "40px"
  step-44:
    fontSize: "44px"
  step-48:
    fontSize: "48px"
  step-52:
    fontSize: "52px"
  step-56:
    fontSize: "56px"
  step-60:
    fontSize: "60px"
  step-80:
    fontSize: "80px"
  step-84:
    fontSize: "84px"
  step-96:
    fontSize: "96px"
  step-110:
    fontSize: "110px"
  step-128:
    fontSize: "128px"
  fluid-1:
    fontSize: "clamp(56px, 18vw, 104px)"
  fluid-2:
    fontSize: "clamp(52px, 15vw, 80px)"
  fluid-3:
    fontSize: "clamp(32px, 9vw, 44px)"
  fluid-4:
    fontSize: "clamp(120px, 12vw, 176px)"
  fluid-5:
    fontSize: "clamp(40px, 3.4vw, 56px)"
rounded:
  none: "0px"
  stub: "3px"
  tab: "4px"
  sheet: "14px"
  pill: "999px"
  round: "50%"
spacing:
  xs: "6px"
  sm: "10px"
  md: "14px"
  lg: "16px"
  section-mobile: "34px 16px"
  section-tablet: "24px"
  section-desktop: "56px"
components:
  button-primary-ticket:
    backgroundColor: "{colors.ticket}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "0 18px"
    height: "60px"
  button-primary-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ticket}"
    rounded: "{rounded.none}"
    padding: "0 18px"
    height: "60px"
  button-secondary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ticket}"
    rounded: "{rounded.none}"
    padding: "0 14px"
    height: "40px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 14px"
    height: "40px"
  button-danger:
    backgroundColor: "transparent"
    textColor: "{colors.stamp}"
    rounded: "{rounded.none}"
    padding: "0 14px"
    height: "42px"
  card-ticket:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "14px"
  card-ticket-yellow:
    backgroundColor: "{colors.ticket}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "14px"
  panel-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.card}"
    rounded: "{rounded.none}"
    padding: "16px"
  input-light:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "46px"
  input-on-ink:
    backgroundColor: "{colors.ink-soft}"
    textColor: "{colors.card}"
    rounded: "{rounded.none}"
    padding: "0 10px"
    height: "46px"
  chip-stamp:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "2px 7px"
  toggle:
    backgroundColor: "{colors.line}"
    rounded: "{rounded.pill}"
    width: "46px"
    height: "28px"
  toggle-active:
    backgroundColor: "{colors.ticket}"
    rounded: "{rounded.pill}"
  nav-bottom-cta:
    backgroundColor: "{colors.ticket}"
    textColor: "{colors.ink}"
    rounded: "{rounded.tab}"
    height: "62px"
  nav-bottom:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.muted-on-ink}"
    height: "74px"
  page-intro-band:
    backgroundColor: "{colors.ticket}"
    textColor: "{colors.ink}"
    typography: "{typography.headline}"
    padding: "30px 16px 22px"
---

# Design System: Bart do Corte

## Overview

**Creative North Star: "A Ficha da Vez"**

Marcar horário na Bart do Corte é pegar a senha amarela da barbearia. O sistema inteiro é impresso como bilhete de balcão: amarelo de ficha ocupando regiões inteiras, preto de carimbo com contorno grosso de desenho animado, número de bilheteria condensado e picote serrilhado separando corpo e canhoto. Nada é borrado, nada é dourado: a borda é dura, a sombra é uma ficha preta empilhada atrás da outra, e o vermelho só aparece quando algo foi carimbado (confirmado, erro, cancelado).

A densidade é de balcão, não de revista. A vitrine do cliente é generosa e ruidosa (hero com a ficha gigante girada, letreiro corrido, cartões de serviço numerados); os painéis de barbeiro e proprietário usam o mesmo material com mais contenção: faixa amarela de cabeçalho, cartões claros com contorno, números grandes em Big Shoulders. A marca vive nos detalhes do painel (picote, carimbos de status girados, horários em tarja amarela), a clareza vem antes.

O mundo recusa explicitamente o preto-e-dourado "premium" de barbearia: o amarelo aqui é o do personagem e da ficha, chapado e alegre, nunca metálico nem em degradê.

**Key Characteristics:**
- Amarelo de ficha como superfície, não como acento: regiões inteiras, cartões alternados, faixas de cabeçalho.
- Contorno preto de 2px (componentes) e 3px (peças-herói, faixas, fichas grandes); cantos retos.
- Sombra sólida deslocada, sem desfoque: a ficha empilhada.
- Picote: bordas tracejadas e furos circulares recortados na cor de baixo.
- Display condensado em caixa alta, peso 900, entrelinha abaixo de 1.
- Carimbos: selos e etiquetas de status levemente girados (-2deg a 9deg), entrada com movimento de carimbo.

## Colors

Paleta de três tintas de impressão (amarelo, preto, vermelho) sobre papel claro, com verde reservado ao "pago/concluído".

### Primary
- **Amarelo de Ficha** (ticket): a cor da marca e da ação. Ocupa o fundo do hero, a faixa de cabeçalho dos painéis, o rodapé, cartões de serviço alternados, tarjas de horário, botão de agendar, item ativo da navegação. Sobre ele o texto é sempre preto.
- **Amarelo Fundo de Gaveta** (ticket-deep): só como sombra empilhada de painéis pretos (`4px 4px 0`) e destaque de texto em ouro velho; nunca como superfície.
- **Amarelo Desbotado** (ticket-pale): hover de opções e teclas de horário, campo em foco, item em edição, aviso neutro.

### Secondary
- **Vermelho de Carimbo** (stamp): exclusivamente carimbo e erro. O CONFIRMADO após agendar, status cancelado/faltou, mensagens de erro, zona de perigo, log com falha.

### Tertiary
- **Verde de Recibo** (ok): status concluído, pago, enviado, conta ativa. Sempre como contorno e texto de etiqueta carimbada, ou ponto de status.

### Neutral
- **Preto de Carimbo** (ink): texto, todos os contornos, sombras empilhadas, barra superior, navegação inferior, canhoto da ficha, painéis escuros (bloqueio, cadastro, perfil, faturamento).
- **Preto Gasto** (ink-soft): superfície de campos e linhas sobre painéis pretos; trilho do gráfico de barras.
- **Fio de Grafite** (ink-line): bordas de campos e picotes tracejados dentro de painéis pretos.
- **Papel de Balcão** (paper): fundo da página e da folha de agendamento.
- **Ficha Clara** (card): superfície de cartões, campos e do corpo da ficha-herói.
- **Lápis** (muted): texto secundário sobre papel e ficha clara.
- **Lápis sobre Preto** (muted-on-ink): texto secundário sobre preto.
- **Lápis sobre Amarelo** (muted-on-ticket): texto secundário sobre amarelo; um marrom-oliva escuro que mantém contraste no amarelo.
- **Fio Claro** (line): trilho de toggle e de progresso vazio, divisórias tracejadas leves, fundo de horário cancelado.

### Named Rules
**The Tinta Certa Rule.** Texto secundário usa o tom do fundo em que está: `muted` sobre papel e ficha clara, `muted-on-ticket` sobre amarelo, `muted-on-ink` sobre preto. Cinza neutro sobre amarelo é erro.

**The Carimbo Vermelho Rule.** O vermelho só existe como carimbo: confirmação, erro, cancelamento, perigo. Nunca decoração, nunca botão primário.

**The Amarelo É Chão Rule.** O amarelo ocupa regiões inteiras (hero, faixa de cabeçalho, rodapé, cartões), não fica restrito a acentos finos. Sobre ele, só preto.

## Typography

**Display Font:** Big Shoulders (com Arial Narrow), auto-hospedada em `/fonts`, peso variável 100-900.
**Body Font:** Archivo (com Arial), auto-hospedada em `/fonts`, peso variável 100-900.

**Character:** Número de bilheteria condensado contra um grotesco largo e firme. Big Shoulders grita em caixa alta, Archivo explica em frase curta.

### Hierarchy
- **Display** (900, clamp(76px, 25vw, 140px) no celular, até 176px no desktop, entrelinha 0.8, caixa alta): só o nome BART DO CORTE na ficha-herói e o NOS ENCONTRE do contato. A segunda linha vira tarja preta com letra amarela, girada -1.5deg.
- **Headline** (900, clamp(48px, 14vw, 72px), 84-96px no desktop, entrelinha 0.85, caixa alta): título de página dos painéis, sobre a faixa amarela.
- **Title** (900, 42px, 56px no desktop, entrelinha 0.9, caixa alta): títulos de seção e da folha de agendamento. Títulos de cartão e painel ficam entre 26px e 38px no mesmo estilo.
- **Number** (800-900, 18-60px, entrelinha 1, numerais tabulares): preços, horários, datas, KPIs, botões de ação grandes (20-28px). Todo número que importa é Big Shoulders.
- **Body** (400-600, 15px, entrelinha 1.45): texto corrido; descrição do hero sobe a 17-20px peso 500, limitada a 30ch.
- **Body small** (13px): descrições de cartão, dicas, metadados; 12px é o piso para texto corrido.
- **Label** (800, 11px, tracking 0.08em, caixa alta): rótulos de dado (ONDE, VALOR, DURAÇÃO), rótulos de campo, etiquetas de status (tracking 0.06em).

### Named Rules
**The Piso de 11px Rule.** Nenhum rótulo abaixo de 11px. Rótulo pequeno compensa com peso 800 e tracking, não com tamanho.

**The Número de Bilheteria Rule.** Preço, hora, data e indicador sempre em Big Shoulders com `tabular-nums`; nunca em Archivo.

## Layout

Mobile primeiro (cliente e barbeiro usam no celular). Pontos de quebra observados: 560px e 900px.

- **Celular:** seções com `34px 16px`; grades de duas colunas para serviços, métricas e KPIs; lookbook em carrossel horizontal com snap; navegação inferior fixa de 74px com a aba AGENDAR central elevada; a moldura reserva exatamente os 74px dela, para o rodapé encostar sem faixa de papel.
- **560px:** margens laterais sobem para 24px; métricas em três colunas; equipe e ações rápidas em duas.
- **900px:** a navegação inferior some e a barra superior (84px) ganha navegação horizontal com AGENDAR como único bloco amarelo; seções a 56px de margem lateral; serviços em quatro colunas; KPIs em quatro; painel principal em `1.35fr / .9fr`; a ficha-herói deita (corpo à esquerda, canhoto de 380px à direita com picote vertical, selo sobre o picote).
- **Ritmo:** espaçamentos de componente em 6, 10, 12, 14, 16 e 18px; vãos de grade 10-18px; seções 34px (celular) e 56px (desktop).
- **Faixa de cabeçalho dos painéis:** sangra até as bordas do conteúdo com margem negativa igual ao padding da página (`-34px -16px`, `-44px -52px` no desktop).

## Elevation & Depth

Profundidade é física de papel: fichas empilhadas, sem luz. A sombra é sempre sólida, deslocada para baixo-direita, sem desfoque e sem transparência. Interação move a ficha: hover levanta (`translate(-2px,-2px)` com sombra maior), clique afunda (`translate(2px,2px)` com sombra menor). O único escurecimento translúcido é o fundo da folha de agendamento.

### Shadow Vocabulary
- **Ficha empilhada** (`box-shadow: 4px 4px 0 var(--ink)`): padrão de cartões, métricas, painéis, mapa, cartões do lookbook.
- **Ficha levantada** (`box-shadow: 6px 6px 0 var(--ink)`): ficha-herói, cartão de acesso, hover de cartões interativos.
- **Ficha baixa** (`box-shadow: 3px 3px 0 var(--ink)`): opções da folha de agendamento, dia ativo, selo, campo em foco.
- **Fundo de gaveta** (`box-shadow: 4px 4px 0 var(--ticket-deep)`): painéis pretos (bloqueio, cadastro, perfil, segredo, botão de calendário, toast).
- **Folha sobre a mesa** (`box-shadow: 8px 8px 0 var(--ticket)`): folha de agendamento no desktop.

### Named Rules
**The Nada Borrado Rule.** Nenhuma sombra com desfoque, nenhum degradê suave, nenhum vidro. Profundidade é deslocamento sólido; a única textura é a hachura de linhas duras que marca horário indisponível.

## Shapes

Cantos retos em tudo que é ficha, cartão, botão, campo e painel. O círculo é reservado a coisas que são redondas no mundo físico: selo do logo, avatares, furos do picote, pontos de status. A pílula aparece só no toggle. As exceções levemente arredondadas são o botão de conta e a aba AGENDAR (3-4px) e o topo da folha de agendamento (14px).

- **Contorno:** 2px preto em componentes; 3px em peças-herói, faixas e na ficha grande.
- **Picote:** borda tracejada (3px na ficha-herói, 2px em cartões) separando corpo e canhoto, com dois furos circulares de 24px recortados na cor de fundo (`--under`).
- **Rotação de carimbo:** a ficha-herói gira -1.2deg (-1deg no desktop), o selo 9deg, a tarja do nome -1.5deg, etiquetas de status -1.5 a -2deg, o selo de ocupação 2deg, o CONFIRMADO -7deg.

## Components

### Buttons
Táteis e pesados, como teclas de máquina de senha.
- **Shape:** cantos retos (0px).
- **Primário amarelo** (agendar): fundo amarelo, texto preto em Big Shoulders 900 caixa alta 24px (28px no desktop), altura 60px (72px no desktop), largura total, seta à direita. Vive sobre preto (canhoto).
- **Primário preto** (confirmar, entrar): fundo preto, texto amarelo em Big Shoulders 900 22px, altura 58-60px, largura total, ícone à direita.
- **Secundário:** fundo preto, texto amarelo em Archivo 800 13px, altura 40-46px, contorno 2px.
- **Ghost:** transparente, contorno preto 2px, texto preto; sobre preto o contorno e o texto viram amarelos.
- **Perigo:** transparente, contorno e texto vermelho de carimbo.
- **Link de ação:** Archivo 800 12-13px sublinhado com 2px e offset 5px.
- **Hover / Active:** hover clareia o amarelo ou levanta a ficha; active afunda `translate(2px,2px)`. Desabilitado cai para opacidade .35-.55 e, quando aplicável, contorno tracejado. A exceção é o confirmar do agendamento: continua preto, com contorno amarelo tracejado, e o próprio rótulo diz o que falta (ESCOLHA UM HORÁRIO, PREENCHA NOME E WHATSAPP).
- **Foco:** contorno 3px preto com offset 3px; amarelo dentro de superfícies pretas.

### Chips
- **Etiqueta carimbada:** contorno 2px em `currentColor`, Archivo 800 11px caixa alta, tracking .06em, girada -2deg. Preto para agendado, verde para concluído/pago/ativo, vermelho para cancelado/faltou/inativo/falha.

### Cards / Containers
- **Corner Style:** reto.
- **Background:** ficha clara por padrão; amarelo para destaque e alternância (cartões de serviço 2 e 3 de cada quatro); preto para painéis de ação e dinheiro.
- **Shadow Strategy:** ficha empilhada (ver Elevation & Depth).
- **Border:** 2px preto.
- **Internal Padding:** 14px (18px no desktop).
- **Ficha com canhoto:** horário em tarja amarela à esquerda separada por picote tracejado vertical (agenda, próximo horário, linha do tempo).

### Inputs / Fields
- **Style:** 46-52px de altura, contorno 2px preto, fundo ficha clara, Archivo 15-16px, cantos retos. Sobre painel preto: fundo preto gasto, contorno grafite, texto claro, `color-scheme: dark`.
- **Rótulo:** acima do campo, Archivo 800 11px tracking .08em.
- **Focus:** fundo amarelo desbotado com sombra baixa `3px 3px 0`, ou contorno 3px.
- **Error / Disabled:** erro em caixa com contorno vermelho 2px e texto vermelho; desabilitado com opacidade .45 e contorno tracejado.

### Navigation
- **Barra superior:** preta, 74px (84px no desktop), filete amarelo de 4px embaixo, selo circular com contorno amarelo e nome em Big Shoulders amarelo. No desktop, itens em Archivo 700 14px `muted-on-ink`; ativo fica em texto amarelo com filete amarelo embaixo; só AGENDAR é bloco amarelo, em Big Shoulders.
- **Botão de conta:** amarelo, cantos de 4px, com quadrado preto à direita. Sem sessão mostra "Entrar" e uma seta, também no celular; com sessão mostra as iniciais.
- **Navegação inferior (celular):** preta, 74px, filete amarelo de 3px em cima, cinco itens com rótulo 11px; ativo em amarelo; no centro, uma aba de ficha retangular amarela (62px, cantos de 4px, contorno preto e anel amarelo, elevada 12px) com ícone de 24px e o rótulo AGENDAR em Big Shoulders. Todos os ícones têm 24px.

### Ficha-herói (componente assinatura)
Ficha clara gigante com contorno 3px e sombra levantada, girada, sobre fundo amarelo inteiro. Corpo com o nome em display, descrição curta e dois dados rotulados sobre filete de 2px; picote tracejado amarelo com dois furos; canhoto preto com o botão de agendar em largura total. O selo do logo (118px, 140px, 220px no desktop) entra com o movimento de carimbo `stamp-in` (.6s, `cubic-bezier(.16,1,.3,1)`). No desktop a ficha deita e o selo monta sobre o picote.

### Ficha de agendamento (componente assinatura)
No topo da folha, uma ficha de quatro campos (SERVIÇO, BARBEIRO, DIA, HORA) em grade 2x2 com picotes. O campo atual é amarelo; os já preenchidos são botões que voltam ao passo. Nome e WhatsApp só aparecem depois do horário, numa caixa amarela. Ao confirmar, vira a ficha final com o carimbo e o título "Te esperamos".

### Tira de barbeiros
Cartões em rolagem horizontal com foto ou inicial grande; tocar já começa o agendamento com o barbeiro escolhido.

### Carimbo CONFIRMADO
Após agendar, um carimbo vermelho (contorno 4px, Big Shoulders 38px, -7deg, `mix-blend-mode: multiply`) cai sobre a folha com `stamp-drop` (.55s). Ambos os carimbos ficam parados sob `prefers-reduced-motion`.

### Faixa de cabeçalho de painel
Todo painel abre com o título de página em headline sobre uma faixa amarela que sangra até as bordas, fechada por filete preto de 3px, com o subtítulo em `muted-on-ticket`. Sem rótulo acima do título.

### Grade de horários
Teclado contínuo de quatro colunas: células de 52px separadas por fio preto de 2px, horário em Big Shoulders 22px. Selecionado: amarelo com contorno interno de 3px. Indisponível: hachura diagonal papel/fio claro.

## Do's and Don'ts

### Do:
- **Do** encher regiões inteiras de amarelo de ficha (#ffd31a) e pôr só preto sobre ele.
- **Do** contornar todo componente com 2px preto (3px em peças-herói e faixas) e manter cantos retos.
- **Do** usar sombra sólida deslocada (`4px 4px 0` preto; `4px 4px 0` amarelo-fundo sob painéis pretos).
- **Do** separar corpo e canhoto com picote tracejado e furos circulares sempre que algo for uma ficha (agendamento, horário, cartão de estilo).
- **Do** abrir cada página de painel com a faixa amarela de borda a borda e filete preto de 3px.
- **Do** escrever todo preço, hora, data e indicador em Big Shoulders com numerais tabulares.
- **Do** usar `muted-on-ticket` para texto secundário sobre amarelo e `muted-on-ink` sobre preto.
- **Do** desligar `stamp-in`, `stamp-drop`, a entrada da folha e o letreiro corrido sob `prefers-reduced-motion`.

### Don't:
- **Don't** usar preto-e-dourado "premium", amarelo metálico ou degradê dourado.
- **Don't** pôr rótulo/sobretítulo (kicker, eyebrow) acima de títulos.
- **Don't** usar rótulo abaixo de 11px.
- **Don't** usar vermelho fora de carimbo, erro, cancelamento ou perigo.
- **Don't** usar sombra com desfoque, vidro fosco ou gradiente decorativo.
- **Don't** arredondar cartões, botões ou campos; círculo só para selo, avatar, furo de picote e ponto de status.
- **Don't** usar cinza neutro como texto secundário sobre amarelo.

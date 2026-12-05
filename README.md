# Bart do Corte

Sistema da barbearia Bart do Corte, em Campo Grande, Rio de Janeiro.

O projeto reúne a área pública de apresentação e agendamento, a agenda do
cliente, a visão dos barbeiros e o painel do proprietário. Os dados ficam no
Cloudflare D1, então o agendamento feito no celular do cliente aparece na
agenda do barbeiro em qualquer aparelho.

## Funcionalidades

- landing page responsiva para celular e desktop;
- galeria de referências de cortes;
- fluxo de agendamento por serviço, barbeiro, data e horário;
- área do cliente com próximos horários;
- agenda individual dos barbeiros;
- foto do barbeiro, enviada por ele e exibida na tela de Equipe;
- painel do proprietário com faturamento, ocupação e desempenho da equipe;
- reputação na landing page: nota média real e depoimentos de clientes;
- envio do horário para o calendário do celular, com lembrete 1 hora antes;
- avaliação pós-atendimento com encaminhamento para o Google;
- painel de acessos: criar, redefinir e desativar contas, e derrubar aparelhos;
- horários de funcionamento, localização e Instagram.

## Acesso e segurança

- **Cliente**: informa nome e telefone, sem senha. É uma identificação, não
  uma autenticação: quem souber o telefone de outra pessoa consegue ver e
  cancelar os horários dela. Foi uma escolha da barbearia, para não colocar
  atrito antes do agendamento.
- **Barbeiro e proprietário**: usuário e senha, guardada como hash PBKDF2.
- A sessão vive num cookie `HttpOnly`, que o JavaScript da página não lê nem
  forja. O banco guarda apenas o hash do token.
- **O login não expira.** Quem entra continua conectado, inclusive depois de
  fechar o navegador. Só saem quem usar o botão Sair, quem limpar os dados do
  site no navegador, e quem tiver o acesso encerrado pelo proprietário em
  **Acessos**.
- Cada consulta é recortada no servidor: o barbeiro recebe só a própria agenda
  e o cliente só os próprios horários.

### Primeiro acesso

Não existe senha padrão no código. Na primeira visita a `/barbearia`, o
sistema pede a criação do acesso do proprietário. Depois disso essa tela nunca
mais aparece.

O proprietário cria os acessos dos barbeiros em **Acessos**. Cada um recebe uma
senha provisória exibida uma única vez, e é obrigado a trocá-la no primeiro
login.

## Portais

| Caminho | Quem usa |
| --- | --- |
| `/` | cliente |
| `/barbeiro` | barbeiros |
| `/barbearia` | proprietário |

## Desenvolvimento

Requer Node.js 22.13 ou superior.

```bash
npm install
```

Aplique as migrações no banco local antes de subir o servidor pela primeira
vez:

```bash
npm run db:migrate:local
```

```bash
npm run dev
```

## Banco de dados

O schema fica em `db/schema.ts` (Drizzle) e as migrações em `drizzle/`.

Depois de mexer no schema, gere a migração:

```bash
npm run db:generate
```

Para aplicar no banco de produção:

```bash
npm run db:migrate
```

O catálogo, a equipe e o expediente são criados sozinhos na primeira
requisição. Junto vêm cinco agendamentos de demonstração, que o proprietário
remove em **Gestão › Dados de demonstração** quando a barbearia entrar em
operação.

## Foto do barbeiro

Cada barbeiro envia a própria foto em **Perfil › Sua foto**. Ela aparece para o
cliente na tela **Equipe** e na hora de escolher com quem cortar. Quem ainda
não enviou aparece com a inicial do nome.

A imagem é recortada no quadrado central, reduzida para 400×400 e comprimida no
próprio navegador antes de subir — uma foto de 4 MB da câmera vira cerca de
40 KB. Fica guardada no D1 junto com o cadastro do barbeiro, o que evita
configurar armazenamento de arquivos para meia dúzia de imagens. Se um dia
entrarem fotos de clientes ou galeria por barbeiro, aí vale migrar para o R2.

O barbeiro só altera o próprio cadastro; ativar ou desativar alguém continua
sendo do proprietário.

## Calendário do celular

Ao confirmar o horário, o cliente recebe o botão **Adicionar ao calendário**,
que baixa um arquivo `.ics`. iPhone e Android abrem esse formato direto no app
de calendário. O evento leva o serviço, o barbeiro, o endereço da barbearia e
um alarme 1 hora antes — é o lembrete de horário sem depender de WhatsApp.

## Avaliações

O cliente dá uma **nota de 1 a 10**. O convite aparece assim que um atendimento
é concluído, no card do topo da tela inicial.

- **8 a 10** — elogio. O cliente é convidado a publicar no Google.
- **1 a 7** — o sistema pergunta o que aconteceu antes de qualquer link, e a
  resposta vai apenas para o proprietário.

A nota da barbearia e os elogios aparecem na página inicial, para quem ainda
não é cliente. A média mostrada é de **todas** as notas, sem maquiar; os
depoimentos em destaque são as notas 8 ou mais que vieram com texto. Reclamação não vai para a
vitrine — vai para o proprietário. Os nomes aparecem abreviados ("Rafael S.").

O link do Google é colado em **Gestão › Link de avaliação do Google**. Sem ele,
a avaliação fica só interna.

Existe também a opção de esconder o link do Google nas notas baixas. Ela
aumenta o filtro, mas contraria a política de avaliações do Google e pode
sinalizar a ficha da barbearia, então vem desligada.

## Build

```bash
npm run build
```

## Publicar na Cloudflare

Só na primeira vez:

```bash
npx wrangler login
npx wrangler d1 create bart-do-corte
```

O segundo comando devolve o `database_id` do banco de produção. Guarde-o.

Aplique as migrações no banco de verdade:

```bash
npx wrangler d1 migrations apply bart-do-corte --config wrangler.d1.jsonc --remote
```

Antes disso, troque o `database_id` e o `database_name` em
`wrangler.d1.jsonc` pelos do banco que você criou — esse arquivo serve só
para o comando de migração.

A cada publicação:

```bash
D1_DATABASE_ID=<id> D1_DATABASE_NAME=bart-do-corte npm run build
npm run deploy
```

O build grava o nome do Worker e o banco em `dist/server/wrangler.json`.
Sem as variáveis, o build usa o banco local de desenvolvimento e **não
serve para produção**.

Publicado, abra `/barbearia` uma vez para criar o acesso do proprietário.

### Build estático para HostGator

A versão estática existe apenas como vitrine: sem servidor, ela não tem
agendamento, login nem avaliação.

```bash
npm run build:hostgator
```

Os arquivos são gerados em `hostgator-dist/`.

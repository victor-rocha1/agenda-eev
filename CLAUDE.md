# Agenda do Ministério Em Espírito e em Verdade

Responda e escreva em português do Brasil, em frases simples.

## Fontes

- Requisitos, banco e histórias: `docs/requisitos` (cópia do Notion, que é a fonte oficial).
- Visual: Figma `On3zlu4CmCiL1qBAZgZoMx`. Use as medidas, as variáveis de cor e as imagens de lá. Ignore a página "Modo claro: opções".
- Se duas fontes discordarem, pare e pergunte. Não invente tela, regra ou função.

## Comandos

- `npm run dev`, `npm test`, `npm run conferir`, `npm run tipos`, `npm run build`.
- Um teste só: `npx vitest run src/datas/brasilia.test.ts`.

## Regras do produto

- `papel` aceita só vazio (usuário comum), `eev02` (música) ou `eevadm` (admin). O admin abre tudo. Só muda direto no banco, e o último `eevadm` é protegido.
- Na tela, os nomes do acesso são Membro, Músico e Admin.
- Esconder o menu não basta: a permissão vale no banco (RLS), com teste para visitante, usuário comum, música e admin.
- O público lê só a visão `agenda_publica`, que nunca traz `exige_preparo`.
- Toda conta com data ou hora passa por `src/datas/brasilia.ts`. Não use `new Date()` com o fuso do aparelho.
- HU19: o status aparece em cada item também no celular, mesmo que o Figma marque só os cancelados.
- Texto do próximo compromisso no computador: "às 19h00, Salão Paroquial", sem "no" ou "na".

## Regras do código

- Cores só pelos nomes do Figma: `fundo/base` é `bg-fundo-base`. A paleta padrão do Tailwind está desligada.
- Textos pelos estilos `tipo-*` de `src/estilos/textos.css`.
- O desenho do celular vem primeiro. O do computador entra em `lg` (1024px).
- Controle com menos de 44px leva a classe `toque`, que mantém a área de toque.
- Estado sem desenho no Figma (foco, desligado, carregando, vazio, sem internet) usa as cores e os componentes que já existem.
- As datas do Figma são do calendário de 2025. Para comparar telas, use o relógio em 26/12/2025.

## Banco

- Mudança no banco é sempre uma migração nova em `supabase/migrations`. Depois dela, rode `npm run tipos`.
- O Supabase libera tudo que nasce em `public`. Toda tabela, visão ou função nova começa com `revoke all ... from public, anon, authenticated`, e só o necessário volta com `grant`.
- Toda permissão nova ganha teste em `supabase/testes/permissoes.test.ts` para visitante, usuário comum, música e admin.
- Escala e repertório só valem em Missa, Noite de Louvor e Missão. Se o tipo mudar, ficam guardados e escondidos.
- Função com `security definer` leva `set search_path = ''`.

## Trabalho

- Uma etapa por vez, em branch própria. No fim, mostre o resultado e siga para a próxima.
- Nenhum commit sem o ok do Victor, e no máximo um por história. Em português: `tipo(escopo): descrição`.
- Peça ok antes de fazer push, publicar, instalar programa no computador, mexer no Supabase de produção ou mudar o status das histórias no Notion.
- Segredos só no `.env`. A chave de serviço do Supabase nunca vai para o navegador.
- Confira cada tela no navegador em 390px e 1440px, nos dois temas, ao lado do Figma.

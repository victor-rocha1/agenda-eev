# Agenda do Ministério Em Espírito e em Verdade

Responda e escreva em português do Brasil, em frases simples.

## Fontes

- Requisitos, banco e histórias: `docs/requisitos` (cópia do Notion, que é a fonte oficial). A pasta `docs` fica só no computador, fora do git.
- Visual: Figma `On3zlu4CmCiL1qBAZgZoMx`. Use as medidas, as variáveis de cor e as imagens de lá. Ignore a página "Modo claro: opções".
- Se duas fontes discordarem, pare e pergunte. Não invente tela, regra ou função.

## Comandos

- `npm run dev`, `npm test`, `npm run conferir`, `npm run banco`, `npm run build`.
- Um teste só: `npx vitest run src/testes/datas.test.js`.

## Regras do produto

- Uma pessoa pode ter mais de um papel e pode tudo o que eles podem: `eev01` é Membro, `eev02` é Músico e `eevadm` é Liderança. Entrar com o Google não dá acesso a nada: a pessoa aparece como Visitante até a Liderança marcar. Decisão do Victor em 27/12/2026. A lista fica na tabela `papeis`, os de cada pessoa em `usuarios_papeis`, e o que cada um pode em `permissoes`.
- O papel e as permissões mudam na aba Acessos da Liderança. A Liderança nunca perde `gerenciar_acessos`, e a última pessoa dela é protegida pelo banco. Decisão do Victor em 27/12/2026, que muda a regra antiga do Notion.
- A tela pergunta pela permissão (`usePode('montar_musica')`), nunca pelo papel.
- Nenhum texto manda a pessoa pedir acesso.
- Esconder o menu não basta: a permissão vale no banco (RLS), com teste para visitante, quem só entrou, Membro, Músico e Liderança.
- A agenda sai só da visão `agenda_publica`, que nunca traz `exige_preparo`. Ela responde de acordo com quem pergunta: todo mundo recebe `todos`, e quem pode `ver_internos` recebe também `membros`.
- Toda conta com data ou hora passa por `src/utils/datas.js`. Não use `new Date()` com o fuso do aparelho.
- HU19: o status aparece em cada item também no celular, mesmo que o Figma marque só os cancelados.
- Toda página usa `Title`, com a parte leve em itálico e a forte em negrito, como na agenda.
- Texto do próximo compromisso no computador: "às 19h00, Salão Paroquial", sem "no" ou "na".
- O site usa sempre o Supabase e o login com Google. Sem o `.env` preenchido, `npm run dev` e `npm run build` param e dizem o que falta. As telas usam só `useSessao`, `usePode` e as funções de `src/data`.

## Regras do código

- JavaScript puro, sem TypeScript. Código simples, no padrão do portfólio do Victor, e comentários em português.
- Cores só pelos nomes do Figma: `fundo/base` é `bg-fundo-base`. A paleta padrão do Tailwind está desligada.
- Textos pelos estilos `tipo-*` de `src/index.css`.
- O desenho do celular vem primeiro. O do computador entra em `lg` (1024px).
- Controle com menos de 44px leva a classe `toque`, que mantém a área de toque.
- Estado sem desenho no Figma (foco, desligado, carregando, vazio, sem internet) usa as cores e os componentes que já existem.
- As datas do Figma são do calendário de 2025. Para comparar telas, use o relógio em 26/12/2025.
- Texto para o WhatsApp só sai de `src/utils/whatsapp.js`. O resumo leva só o que aparece na agenda de quem copia, nunca o que é só da música ou da liderança.
- A página da agenda fica montada atrás de `/compromisso/:id`, para o detalhe fechar sem perder a rolagem.

## Organização

- `App.jsx` só liga endereço e página. A página junta as seções, e a seção usa os componentes.
- `src/assets/components/Nome/Nome.jsx` são as peças de todo o site, com nome em inglês. `src/assets/sections/Nome/Nome.jsx` são as partes das páginas, em português. O principal do arquivo sai com `export default`.
- Um arquivo por assunto. Só separe quando a peça for usada em mais de um lugar ou o arquivo ficar grande demais. Nada de pasta ou camada nova sem necessidade.
- O estado da página fica nela mesma, em uma função `use...` no fim do arquivo. Só têm arquivo próprio `useAgenda` e `useRepertorio`.
- Formulário usa `useFormulario` (`src/utils`), e em janela usa também `FormModal`. Eles cuidam dos erros, do salvamento e da saída sem salvar.
- Regra sem tela fica em `src/utils`, em função pura, com teste em `src/testes`.
- Só `src/data` busca ou grava dados. Os testes das telas trocam `compromissos.js`, `musica.js`, `cadastros.js` e `acessos.js` pelo banco de mentira de `src/testes/banco`, que tem as mesmas funções. Função nova entra nos dois. Nenhum teste encosta no Supabase.
- Antes de criar uma peça, procure em `src/assets/components`. Se um bloco de classes aparecer duas vezes, vira componente.
- Endereço de página só em `src/utils/enderecos.js`. Janela com endereço próprio usa `ModalLink`.
- Ação que vai ao banco usa `useAcao`. Tela com o que salvar usa `useMudancasNaoSalvas` e `UnsavedModal`.
- Movimento só pelas classes `animate-*` de `src/index.css`, que respeitam quem pede menos movimento.

## Banco

- Mudança no banco é sempre uma migração nova em `supabase/migrations`. Ela diz com `comment on` para que serve cada tabela, coluna e função nova. Depois dela, rode `npm run banco`, que refaz `docs/banco.md` e `supabase/instalacao.sql`.
- O Supabase libera tudo que nasce em `public`. Toda tabela, visão ou função nova começa com `revoke all ... from public, anon, authenticated`, e só o necessário volta com `grant`.
- Regra de acesso no banco chama `public.pode('codigo')`, e não compara papel. Permissão nova entra em `funcionalidades` e em `src/testes/banco/acessosIniciais.js`, e ganha teste em `supabase/testes` para visitante, Membro, Músico e Liderança.
- O tipo do compromisso é uma tag da tabela `tags`, uma por compromisso. A tag diz a cor, quem vê, se tem escala e repertório e o modelo sugerido. Nenhuma tela ou regra compara o código de uma tag, menos a que cria a Intercessão junto da Noite de Louvor. Se a tag mudar, a escala e o repertório ficam guardados e escondidos.
- Repetir todo mês (`src/utils/repeticao.js`) só existe no cadastro novo e cria compromissos comuns, no máximo 24 de uma vez. Não há série: cada um se edita e se cancela sozinho.
- Tag em uso não é apagada, é arquivada. O endereço salvo se liga ao compromisso pelo nome do lugar, e apagar um endereço não muda o compromisso.
- Os títulos da agenda e do resumo para WhatsApp ficam na tabela `textos`. `TEXTOS`, em `src/utils/cadastros.js`, é o que o banco traz no começo.
- Horário e local podem ficar vazios: a tela mostra "a confirmar". Nunca inventar o que falta.
- Quem vê vem da tag (`tags.quem_ve`). Quando a tag deixa vazio, como Missa e Reunião, cada compromisso escolhe em `compromissos.quem_ve`: `todos`, `membros`, `musica` ou `lideranca`.
- A missa da escala é só da equipe de música (`quem_ve` = `musica`). A de todos, como Páscoa e tríduos, aparece na agenda pública (`todos`). Pedido do Victor em 27/12/2026.
- Evento (retiro, encontro, festa) é cinza e público, sem escala nem repertório. O calendário de 2027 está em `supabase/dados/calendario2027.js`.
- Intercessão é vermelha. Ela e a Reunião do ministério são dos membros: o visitante e quem só entrou com o Google não veem. Pedido do Victor em 27/12/2026, além do Notion e do Figma.
- A Música só grava pela função `salvar_musica`, que salva tudo ou nada e recusa versão velha.
- Função com `security definer` leva `set search_path = ''`.

## Trabalho

- O plano aprovado da refatoração está em https://claude.ai/artifact/8ssBDp8Q4Bg2VrYzfPFHb5.
- Uma etapa por vez, em branch própria. No fim, mostre o resultado e siga para a próxima.
- Nenhum commit sem o ok do Victor, e no máximo um por história. Em português: `tipo(escopo): descrição`, só com o nome dele, sem linha de coautor nem link.
- Peça ok antes de fazer push, publicar, instalar programa no computador, mexer no Supabase de produção ou mudar o status das histórias no Notion.
- Segredos só no `.env`. A chave de serviço do Supabase nunca vai para o navegador.
- Confira cada tela no navegador em 390px e 1440px, nos dois temas, ao lado do Figma.

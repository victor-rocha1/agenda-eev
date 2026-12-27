# Requisitos e banco de dados (cópia do Notion)

Cópia feita em 26/12/2026. O Notion é a fonte oficial: se a página mudar, atualize esta cópia.
- Requisitos: https://app.notion.com/p/44282012198a8080b644c3ec17ba468f (editada em 26/12/2026 21:53 UTC)
- Banco: https://app.notion.com/p/44282012198a815a854dc6c25f3952c6 (editada em 26/12/2026 21:53 UTC)

## Objetivo
Agenda oficial do ministério, com área para a equipe de música e textos prontos para WhatsApp. Qualquer pessoa vê a agenda sem login; a equipe de música monta escala e repertório; a liderança cadastra os compromissos.

## Quem usa
| Perfil | Login | Papel no banco | Agenda | Música | Administração |
|---|---|---|---|---|---|
| Visitante | Não | Não tem | Vê o que é público | Não | Não |
| Usuário comum | Google | vazio | Vê o que é público | Não | Não |
| Música | Google | `eev02` | Vê o que é público | Vê e edita | Não |
| Admin | Google | `eevadm` | Vê o que é público | Vê e edita | Vê e edita |

Cada pessoa tem um papel só. O admin abre tudo, inclusive a Música.

## Login e papéis
1. A pessoa entra com o Google. O sistema salva nome e e-mail e nunca guarda senha.
2. Toda conta nova é de usuário comum: `papel` fica vazio, e ela vê só a agenda pública.
3. Victor abre o banco, acha a pessoa pelo e-mail e preenche `papel` com `eev02` (música) ou `eevadm` (admin).
4. Para tirar o acesso, basta esvaziar o campo.

Os papéis são mudados só no banco. A pessoa vê as novas áreas ao recarregar a página.

## Tipos de compromisso
| Tipo | Agenda pública | Tela de Música | Escala e repertório |
|---|---|---|---|
| Missa da escala (pedido do Victor em 27/12/2026) | Não | Sim | Sim |
| Missa de todos, como Páscoa e tríduos | Sim | Sim | Sim |
| Noite de Louvor | Sim | Sim | Sim |
| Intercessão (pedido do Victor em 27/12/2026) | Sim | Não | Não |
| Missão | Sim | Sim | Sim |
| Ensaio | Não | Sim | Não |
| Reunião de todos os membros | Sim | Não | Não |
| Reunião da equipe de música | Não | Sim | Não |
| Reunião da administração | Não | Não | Não |

A Administração vê todos os tipos.

## Regras gerais
1. **Horário:** tudo segue o horário de Brasília.
2. **Lista:** mostra os compromissos futuros por mês. Cada um sai da lista depois do horário de fim. Sem horário de fim, sai na virada do dia.
3. **Meia-noite:** se o fim for menor que o início, o compromisso termina no dia seguinte. Evento de vários dias é cadastrado um por dia.
4. **Cancelado:** continua na agenda, riscado e com a marca [CANCELADO]. Pode ser reativado.
5. **Excluído:** some de vez, com escala e repertório. Serve só para erro de cadastro.
6. **Conflito de horário:** os compromissos aparecem juntos, sem bloqueio nem alerta.
7. **Exige preparo:** só a equipe vê essa marcação, nunca o público.
8. **WhatsApp:** o sistema só gera o texto. Nada é enviado automaticamente.
9. **Resumo da agenda:** só contém compromissos públicos, mesmo quando é copiado na Administração.

## Requisitos não funcionais
- Permissões no banco: valem mesmo que alguém tente burlar a tela.
- Celular primeiro: telas de 390px e 1440px conforme o Figma.
- Acessibilidade: contraste mínimo de 4,5:1, uso por teclado e área de toque de 44px.
- Tema: abre no escuro, e o aparelho lembra a escolha.
- Busca: o Google não deve indexar o sistema.
- Idioma: português do Brasil.

## Tecnologia
React, Vite, TypeScript e Tailwind; Supabase (banco, login, permissões); Vercel, por enquanto.

## Fora da primeira versão
Google Agenda, Paróquia e Diocese, inscrições e gestão de retiro, instrumento na escala, recorrência automática, alerta de conflito, envio automático no WhatsApp, aviso por e-mail, aplicativo instalável, copiar repertório de outro evento e níveis de permissão dentro de um mesmo papel.

## Pontos a confirmar (do Notion)
- Plano da Vercel: conferir se o gratuito permite o uso, já que o projeto é de cliente.
- Limites do Supabase: plano gratuito, pausa por falta de uso e backup.
- Conta Google: confirmar que todos os músicos e líderes têm uma.

# Banco de dados

Supabase (Postgres). Login em `auth.users`. Ligações: usuarios 1:N escala; compromissos 1:N escala; compromissos 1:0..1 repertorios; repertorios 1:N blocos; blocos 1:N musicas; usuarios 1:N registros.

## usuarios
Uma linha por pessoa que já entrou com o Google. Criada sozinha no primeiro login.
| Coluna | Tipo | Obrigatória | Regra |
|---|---|---|---|
| id | uuid | Sim | Mesmo id de `auth.users`. Se a conta for apagada, a linha também é |
| email | text | Sim | Único. Vem do Google |
| nome | text | Sim | Vem do Google. A pessoa pode mudar em Minha conta |
| papel | enum | Não | Vazio, eev02 ou eevadm. Começa vazio. Só muda no banco |
| criado_em | timestamptz | Sim | Automático |

Não existe coluna de senha. O último `eevadm` não pode mudar de papel nem ser apagado.

## compromissos
| Coluna | Tipo | Obrigatória | Regra |
|---|---|---|---|
| id | uuid | Sim | Também forma o link próprio do compromisso |
| titulo | text | Sim | |
| tipo | enum | Sim | missa, noite_louvor, missao, ensaio ou reuniao |
| participantes | enum | Só em reunião | todos, musica ou administracao. Vazia nos outros tipos |
| data | date | Sim | |
| hora_inicio | time | Sim | |
| hora_fim | time | Não | Menor que o início significa que termina no dia seguinte |
| local | text | Sim | |
| descricao | text | Não | |
| exige_preparo | boolean | Sim | Começa em falso. Nunca vai para o público |
| status | enum | Sim | ativo ou cancelado |
| motivo_cancelamento | text | Não | Só com status cancelado. Aparece no detalhe |
| criado_em, atualizado_em | timestamptz | Sim | Automáticos |

## escala
Quem vai tocar ou cantar. Não guarda função nem instrumento.
| Coluna | Tipo | Obrigatória | Regra |
|---|---|---|---|
| id | uuid | Sim | |
| compromisso_id | uuid | Sim | Apaga junto com o compromisso |
| usuario_id | uuid | Não | Vazia quando é nome avulso. Fica vazia se a conta for apagada |
| nome | text | Sim | Cópia do nome, para a escala antiga não mudar |
| ordem | int | Sim | |

A mesma conta não entra duas vezes no mesmo compromisso.

## repertorios
Um por compromisso, só em Missa, Noite de Louvor e Missão.
| Coluna | Tipo | Obrigatória | Regra |
|---|---|---|---|
| compromisso_id | uuid | Sim | Chave da tabela. Apaga junto com o compromisso |
| modelo | enum | Sim | missa ou noite_louvor |
| link_cifra | text | Não | Link válido, http ou https |
| versao | int | Sim | Sobe 1 a cada salvamento. Detecta duas pessoas editando |
| atualizado_por | uuid | Não | Último usuário que salvou |
| atualizado_em | timestamptz | Sim | Automático |

## blocos
| Coluna | Tipo | Obrigatória | Regra |
|---|---|---|---|
| id | uuid | Sim | |
| compromisso_id | uuid | Sim | Aponta para `repertorios` |
| nome | text | Sim | |
| ordem | int | Sim | |
| extra | boolean | Sim | Verdadeiro quando não veio do modelo |
| pulado | boolean | Sim | Fora da tela e do texto copiado, mas pode voltar |

## musicas
| Coluna | Tipo | Obrigatória | Regra |
|---|---|---|---|
| id | uuid | Sim | |
| bloco_id | uuid | Sim | Apaga junto com o bloco |
| nome | text | Não | |
| link | text | Não | Link válido, http ou https |
| ordem | int | Sim | |

Precisa ter nome, link ou os dois.

## registros
Histórico interno, sem tela na primeira versão.
| Coluna | Tipo | Obrigatória | Regra |
|---|---|---|---|
| id | bigint | Sim | Automático |
| usuario_id | uuid | Não | Fica vazia se a conta for apagada |
| acao | text | Sim | criou, alterou, cancelou, reativou ou excluiu |
| compromisso_id | uuid | Sim | Sem ligação obrigatória, para sobreviver à exclusão |
| titulo | text | Sim | Título no momento da ação |
| criado_em | timestamptz | Sim | Automático |

## Modelos de repertório (ficam no código)
- **Missa:** Acendimento da Vela, Entrada, Ato Penitencial, Hino de Louvor, Ofertório, Santo, Cordeiro, Antífona de comunhão, Comunhão e Final.
- **Noite de Louvor:** Marianas, Animadas e Oração.

## Quem pode o quê
| Dado | Visitante ou usuário comum | Música (eev02) | Admin (eevadm) |
|---|---|---|---|
| Agenda pública | Lê | Lê | Lê |
| compromissos | Nada | Lê, menos reunião da administração | Lê, cria, altera e exclui |
| escala, repertorios, blocos e musicas | Nada | Lê e altera | Lê e altera |
| usuarios | Só a própria linha, se estiver logado | Só a própria linha | Só a própria linha |
| registros | Nada | Nada | Nada |

Cada pessoa altera só o próprio `nome`. `papel` fica bloqueada para o site. Todas as tabelas têm RLS ligada.

## Visão e funções
| Nome | Para que serve |
|---|---|
| `agenda_publica` | Visão que o público lê. Só Missa, Noite de Louvor, Intercessão, Missão e Reunião de todos, sem `exige_preparo` |
| `eh_admin` e `eh_musico` | Conferem o papel de quem está logado. `eh_musico` vale para eev02 e eevadm. As regras de RLS usam as duas |
| `criar_usuario` | Cria a linha em `usuarios` no primeiro login |
| `proteger_ultimo_admin` | Impede trocar o papel ou apagar o último eevadm |
| `listar_musicos` | Devolve id e nome de quem é eev02 ou eevadm para a sugestão da escala, sem e-mail |
| `salvar_musica` | Salva escala, link, blocos e músicas de uma vez. Recusa se a versão estiver velha |
| `registrar_acao` | Grava em `registros` cada mudança em `compromissos` |
| `excluir_minha_conta` | Apaga a conta de quem está logado |

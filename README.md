# Agenda do Ministério Em Espírito e em Verdade

Agenda pública do ministério, área da equipe de música e administração.

Feito com React, Vite, TypeScript, Tailwind e Supabase. A ligação do site com o Supabase entra nas próximas etapas.

## Começar

Precisa do Node 22.12 ou mais novo.

```
npm install
npm run dev
```

O site abre em http://localhost:5173. A página http://localhost:5173/conferencia mostra todos os componentes e só existe no ambiente local.

### Antes do login e do Supabase

Por enquanto o site usa os dados de exemplo de `src/banco/exemplos.ts`, contados a partir de hoje. O que você cadastra fica guardado só no seu navegador, e "Recomeçar os exemplos", no rodapé, volta ao começo.

No mesmo rodapé, "Ver como" troca de pessoa sem senha: Visitante, Membro, Músico ou Admin. O site abre como Admin, com tudo liberado. Cada aba guarda a sua pessoa, então duas abas servem para testar duas pessoas ao mesmo tempo. "Entrar com Google" ainda não fala com o Google: entra como Membro. O rodapé não existe na versão publicada.

## Comandos

| Comando            | O que faz                                     |
| ------------------ | --------------------------------------------- |
| `npm run dev`      | Sobe o projeto                                |
| `npm test`         | Roda os testes                                |
| `npm run conferir` | Confere os tipos e o padrão de código         |
| `npm run tipos`    | Gera os tipos do TypeScript a partir do banco |
| `npm run build`    | Monta a versão de publicação, em `dist`       |

## Segredos

Copie `.env.example` com o nome `.env` e preencha lá. O `.env` fica fora do git.

Tudo que começa com `VITE_` vai para o navegador. A chave de serviço do Supabase nunca entra nele, e a montagem para com erro se encontrar uma.

## Banco

As migrações ficam em `supabase/migrations` e rodam em ordem, em um banco vazio. O `npm test` aplica todas em um Postgres na memória, que vem com o `npm install`. Nenhum teste encosta no Supabase de verdade.

`supabase/seed.sql` tem dados de exemplo, só para o ambiente local. Ele se recusa a rodar em um banco que já tem compromissos.

### Liberar o acesso de uma pessoa

1. A pessoa entra no site uma vez com o Google.
2. No painel do Supabase, abra a tabela `usuarios` e ache a linha pelo e-mail.
3. Preencha `papel`: `eev02` para música, `eevadm` para admin, ou vazio para tirar o acesso.
4. A pessoa recarrega a página.

O primeiro admin é liberado do mesmo jeito. O banco recusa trocar o papel ou apagar o último admin.

## Publicar, voltar e fazer backup

O passo a passo e as regras dos planos da Vercel e do Supabase estão em [docs/publicacao.md](docs/publicacao.md). Para voltar à versão anterior, use Instant Rollback no projeto da Vercel.

## Pastas

O caminho de uma tela é sempre o mesmo: `App.tsx` escolhe a página, a página monta as seções, o controlador guarda o estado, e as seções só mostram o que recebem.

| Pasta                | O que tem                                                          |
| -------------------- | ------------------------------------------------------------------ |
| `src/App.tsx`        | Os endereços do site e a página de cada um                         |
| `src/paginas`        | Páginas. Cada uma só junta seções e janelas                        |
| `src/agenda`         | Agenda pública: topo, lista e calendário                           |
| `src/musica`         | Equipe de Música: lista, escala, repertório e cifra                |
| `src/administracao`  | Lista com filtros, cadastro, edição, cancelamento e exclusão       |
| `src/conta`          | Minha conta: nome, acesso e exclusão                               |
| `src/compromissos`   | O que as três áreas usam: tipos, ordem, quem vê, cartões e detalhe |
| `src/sessao`         | Quem está usando o site, o menu de cada papel e o perfil de teste  |
| `src/componentes`    | Peças de todo o site: botões, campos, avisos e janelas             |
| `src/whatsapp`       | Textos e cópia para o WhatsApp                                     |
| `src/datas`          | Regra única de datas e horários de Brasília                        |
| `src/estilos`        | Cores, textos, fontes e movimentos                                 |
| `src/tema`           | Tema escuro e claro                                                |
| `src/banco`          | Tipos gerados a partir do banco e os dados de exemplo              |
| `src/conferencia`    | Página local para conferir os componentes                          |
| `ferramentas`        | Checagens da montagem                                              |
| `supabase`           | Migrações, dados de exemplo e testes do banco                      |
| `docs/publicacao.md` | Como publicar, voltar e fazer backup                               |
| `docs/requisitos`    | Cópia dos requisitos e das histórias que estão no Notion           |

Dentro de cada área, as divisões são as mesmas: `secoes` (partes da página), `janelas`, `componentes` (peças só dali), `controladores` (estado e ações, sem nada de visual), `dados/fonte.ts` (de onde vêm os dados) e as regras em arquivos soltos, com teste.

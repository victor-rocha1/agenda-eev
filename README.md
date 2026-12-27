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

Por enquanto a agenda usa os dados de exemplo de `src/agenda/dados/exemplos.ts`, contados a partir de hoje.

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

## Pastas

O caminho de uma tela é sempre o mesmo: `App.tsx` escolhe a página, a página monta as seções, o controlador guarda o estado, e as seções só mostram o que recebem.

| Pasta                      | O que tem                                                      |
| -------------------------- | -------------------------------------------------------------- |
| `src/App.tsx`              | Os endereços do site e a página de cada um                     |
| `src/paginas`              | Páginas. Cada uma só junta seções e janelas                    |
| `src/agenda/secoes`        | Partes da página da agenda: topo, ações, lista e calendário    |
| `src/agenda/janelas`       | Detalhe do compromisso e resumo                                |
| `src/agenda/controladores` | Estado e ações da agenda, sem nada de visual                   |
| `src/agenda/componentes`   | Peças usadas só na agenda                                      |
| `src/agenda/dados`         | De onde vêm os compromissos                                    |
| `src/agenda/regras.ts`     | Ordem, próximo compromisso, meses e dias do calendário         |
| `src/componentes`          | Peças de todo o site: botões, campos, cartões, avisos e janela |
| `src/whatsapp`             | Textos e cópia para o WhatsApp                                 |
| `src/datas`                | Regra única de datas e horários de Brasília                    |
| `src/estilos`              | Cores, textos, fontes e movimentos                             |
| `src/tema`                 | Tema escuro e claro                                            |
| `src/banco`                | Tipos gerados a partir do banco                                |
| `src/conferencia`          | Página local para conferir os componentes                      |
| `ferramentas`              | Checagens da montagem                                          |
| `supabase`                 | Migrações, dados de exemplo e testes do banco                  |
| `docs/requisitos`          | Cópia dos requisitos e das histórias que estão no Notion       |

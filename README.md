# Agenda do Ministério Em Espírito e em Verdade

Agenda pública do ministério, área da equipe de música e área da liderança.

Feito com React, JavaScript, Vite, Tailwind e Supabase.

## Começar

Precisa do Node 22.12 ou mais novo.

1. Copie `.env.example` com o nome `.env` e preencha o endereço e a chave publicável do Supabase.
2. Rode:

```
npm install
npm run dev
```

O site abre em http://localhost:5173 e lê o banco de verdade: o que você cadastra ali aparece para todo mundo. Sem o `.env` preenchido, ele não abre e diz o que falta.

Para montar um banco novo, ligar o login com Google e liberar a primeira pessoa da Liderança, siga `docs/ligar-supabase.md`. Cada pessoa fica conectada por 30 dias. O prazo está em `src/data/SessaoDoGoogle.jsx`.

## Comandos

| Comando            | O que faz                                        |
| ------------------ | ------------------------------------------------ |
| `npm run dev`      | Sobe o projeto                                   |
| `npm test`         | Roda os testes                                   |
| `npm run conferir` | Confere o padrão de código                       |
| `npm run banco`    | Gera `docs/banco.md` e `supabase/instalacao.sql` |
| `npm run build`    | Monta a versão de publicação, em `dist`          |

## Segredos

Copie `.env.example` com o nome `.env` e preencha lá. O `.env` fica fora do git.

Tudo que começa com `VITE_` vai para o navegador. A chave de serviço do Supabase nunca entra nele, e a montagem para com erro se encontrar uma.

## Banco

A descrição completa, com tabelas, ligações e permissões, fica em `docs/banco.md`. Ela é gerada do próprio banco por `npm run banco`, e um teste falha se ficar desatualizada.

As migrações ficam em `supabase/migrations` e rodam em ordem, em um banco vazio. O `npm test` aplica todas em um Postgres na memória, que vem com o `npm install`. Nenhum teste encosta no Supabase de verdade.

`supabase/instalacao.sql` junta todas as migrações e o calendário de 2027 em um arquivo só, para colar em um projeto novo do Supabase.

Os dados inventados ficam só nas pastas de teste, `src/testes` e `supabase/testes`, e nunca vão para o site publicado.

### Liberar o acesso de uma pessoa

1. A pessoa entra no site uma vez com o Google. Ela começa como Visitante e vê só o que é aberto.
2. Alguém da Liderança abre Liderança, aba Acessos, e toca em "Mudar acesso" na linha dela.
3. A pessoa recarrega a página.

Na mesma aba fica a tabela com o que cada acesso pode fazer.

A primeira pessoa da Liderança é a única liberada direto no banco, como está em `docs/ligar-supabase.md`. O banco recusa tirar o acesso ou apagar a última.

## Publicar, voltar e fazer backup

O passo a passo e as regras dos planos da Vercel e do Supabase estão em `docs/publicacao.md`. Para voltar à versão anterior, use Instant Rollback no projeto da Vercel.

## Pastas

A pasta `docs` fica só no computador, fora do git. `npm run banco` cria de novo o `docs/banco.md`.

O caminho de uma tela é sempre o mesmo: `App.jsx` liga o endereço à página, a página junta as seções, e as seções usam os componentes.

| Pasta                    | O que tem                                                             |
| ------------------------ | --------------------------------------------------------------------- |
| `src/App.jsx`            | Os endereços do site e a página de cada um                            |
| `src/index.css`          | Fontes, cores do Figma, estilos de texto e movimentos                 |
| `src/pages`              | Uma página por arquivo                                                |
| `src/assets/sections`    | Partes das páginas: menu, topo, calendário, lista, escala, repertório |
| `src/assets/components`  | Peças de todo o site: botão, campo, janela, tag, mensagem             |
| `src/assets/images`      | Logo e fotos do topo                                                  |
| `src/data`               | De onde vêm os dados: compromissos, música e quem está usando o site  |
| `src/utils`              | Regras sem tela: datas, WhatsApp, repertório, formulário, endereços   |
| `src/testes`             | Testes das regras e das páginas                                       |
| `ferramentas`            | Checagem de chaves e o gerador de `docs/banco.md`                     |
| `supabase`               | Migrações, calendário de 2027 e testes do banco                       |
| `docs/banco.md`          | Tabelas, ligações, permissões e funções do banco                      |
| `docs/ligar-supabase.md` | Como criar o banco e o login com Google                               |
| `docs/publicacao.md`     | Como publicar, voltar e fazer backup                                  |
| `docs/requisitos`        | Cópia dos requisitos e das histórias que estão no Notion              |

As peças gerais têm nome em inglês, como `Button` e `Modal`. O que é da agenda tem nome em português, como no banco.

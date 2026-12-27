# Agenda do Ministério Em Espírito e em Verdade

Agenda pública do ministério, área da equipe de música e área da liderança.

Feito com React, JavaScript, Vite, Tailwind e Supabase. A ligação do site com o Supabase entra nas próximas etapas.

## Começar

Precisa do Node 22.12 ou mais novo.

```
npm install
npm run dev
```

O site abre em http://localhost:5173.

### Antes do login e do Supabase

Por enquanto o site usa o calendário de 2027, que está em `src/data/calendario2027.js`. O que você cadastra fica guardado só no seu navegador, e "Recomeçar os dados", no rodapé, volta ao começo.

No mesmo rodapé, "Ver como" troca de pessoa sem senha: Visitante, Membro, Músico ou Liderança. O site abre como Liderança, com tudo liberado. Cada aba guarda a sua pessoa, então duas abas servem para testar duas pessoas ao mesmo tempo. "Entrar com Google" ainda não fala com o Google: entra como Membro. O rodapé não existe na versão publicada.

## Comandos

| Comando            | O que faz                               |
| ------------------ | --------------------------------------- |
| `npm run dev`      | Sobe o projeto                          |
| `npm test`         | Roda os testes                          |
| `npm run conferir` | Confere o padrão de código              |
| `npm run banco`    | Gera `docs/banco.md` a partir do banco  |
| `npm run build`    | Monta a versão de publicação, em `dist` |

## Segredos

Copie `.env.example` com o nome `.env` e preencha lá. O `.env` fica fora do git.

Tudo que começa com `VITE_` vai para o navegador. A chave de serviço do Supabase nunca entra nele, e a montagem para com erro se encontrar uma.

## Banco

A descrição completa, com tabelas, ligações e permissões, está em [docs/banco.md](docs/banco.md). Ela é gerada do próprio banco por `npm run banco`, e um teste falha se ficar desatualizada.

As migrações ficam em `supabase/migrations` e rodam em ordem, em um banco vazio. O `npm test` aplica todas em um Postgres na memória, que vem com o `npm install`. Nenhum teste encosta no Supabase de verdade.

`supabase/seed.sql` tem dados de exemplo, só para o ambiente local. Ele se recusa a rodar em um banco que já tem compromissos.

### Liberar o acesso de uma pessoa

1. A pessoa entra no site uma vez com o Google. Ela começa como Membro.
2. Alguém da Liderança abre Liderança, aba Acessos, e toca em "Mudar acesso" na linha dela.
3. A pessoa recarrega a página.

Na mesma aba fica a tabela com o que cada acesso pode fazer.

A primeira pessoa da Liderança é a única liberada direto no banco: no painel do Supabase, abra o SQL Editor e rode, com o e-mail dela:

```sql
insert into usuarios_papeis (usuario_id, papel)
select id, 'eevadm' from usuarios where email = 'pessoa@exemplo.com';
```

O banco recusa tirar o acesso ou apagar a última.

## Publicar, voltar e fazer backup

O passo a passo e as regras dos planos da Vercel e do Supabase estão em [docs/publicacao.md](docs/publicacao.md). Para voltar à versão anterior, use Instant Rollback no projeto da Vercel.

## Pastas

O caminho de uma tela é sempre o mesmo: `App.jsx` liga o endereço à página, a página junta as seções, e as seções usam os componentes.

| Pasta                   | O que tem                                                             |
| ----------------------- | --------------------------------------------------------------------- |
| `src/App.jsx`           | Os endereços do site e a página de cada um                            |
| `src/index.css`         | Fontes, cores do Figma, estilos de texto e movimentos                 |
| `src/pages`             | Uma página por arquivo                                                |
| `src/assets/sections`   | Partes das páginas: menu, topo, calendário, lista, escala, repertório |
| `src/assets/components` | Peças de todo o site: botão, campo, janela, tag, mensagem             |
| `src/assets/images`     | Logo e fotos do topo                                                  |
| `src/data`              | De onde vêm os dados: compromissos, música e quem está usando o site  |
| `src/utils`             | Regras sem tela: datas, WhatsApp, repertório, formulário, endereços   |
| `src/testes`            | Testes das regras e das páginas                                       |
| `ferramentas`           | Checagem de chaves e o gerador de `docs/banco.md`                     |
| `supabase`              | Migrações, dados de exemplo e testes do banco                         |
| `docs/banco.md`         | Tabelas, ligações, permissões e funções do banco                      |
| `docs/publicacao.md`    | Como publicar, voltar e fazer backup                                  |
| `docs/requisitos`       | Cópia dos requisitos e das histórias que estão no Notion              |

As peças gerais têm nome em inglês, como `Button` e `Modal`. O que é da agenda tem nome em português, como no banco.

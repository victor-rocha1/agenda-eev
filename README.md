# Agenda do Ministério Em Espírito e em Verdade

Agenda pública do ministério, área da equipe de música e administração.

Feito com React, Vite, TypeScript e Tailwind. O banco e o login (Supabase) entram nas próximas etapas.

## Começar

Precisa do Node 22.12 ou mais novo.

```
npm install
npm run dev
```

O site abre em http://localhost:5173. A página http://localhost:5173/conferencia mostra todos os componentes e só existe no ambiente local.

## Comandos

| Comando            | O que faz                               |
| ------------------ | --------------------------------------- |
| `npm run dev`      | Sobe o projeto                          |
| `npm test`         | Roda os testes                          |
| `npm run conferir` | Confere os tipos e o padrão de código   |
| `npm run build`    | Monta a versão de publicação, em `dist` |

## Segredos

Copie `.env.example` com o nome `.env` e preencha lá. O `.env` fica fora do git.

Tudo que começa com `VITE_` vai para o navegador. A chave de serviço do Supabase nunca entra nele, e a montagem para com erro se encontrar uma.

## Pastas

| Pasta             | O que tem                                                |
| ----------------- | -------------------------------------------------------- |
| `src/componentes` | Botões, campos, cartões, janela e topo                   |
| `src/datas`       | Regra única de datas e horários de Brasília              |
| `src/estilos`     | Cores, textos e fontes do Figma                          |
| `src/tema`        | Tema escuro e claro                                      |
| `src/conferencia` | Página local para conferir os componentes                |
| `ferramentas`     | Checagens da montagem                                    |
| `docs/requisitos` | Cópia dos requisitos e das histórias que estão no Notion |

# Publicação e backup

Nada aqui foi feito ainda. A publicação só acontece com o ok do Victor.

As regras dos planos foram conferidas em 27/12/2026 e podem mudar. Confira de novo antes de publicar.

## Antes de publicar

1. Ligue o site ao Supabase e ao login com Google, conforme [ligar-supabase.md](ligar-supabase.md). Sem as chaves, a montagem para e diz o que falta.
2. No Google e no Supabase, inclua também o endereço publicado, nos mesmos lugares em que entrou `http://localhost:5173`.
3. Decida o plano da Vercel, conforme a seção abaixo.
4. Rode `npm run conferir`, `npm test` e `npm run build`. Os três precisam passar.

## Publicar

1. No painel da Vercel, crie o projeto a partir do repositório. Ela reconhece o Vite sozinha.
2. Em Settings, Environment Variables, preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. Os valores de produção ficam só ali. A chave de serviço do Supabase não entra em nenhum lugar da Vercel.
3. Publique e abra direto o endereço de um compromisso e o de `/musica`. O `vercel.json` já faz qualquer endereço abrir o site e pede aos buscadores para não indexar.

## Voltar à versão anterior

1. No projeto da Vercel, clique em Instant Rollback, no quadro Production Deployment.
2. Escolha a versão e confirme. No plano gratuito, só dá para voltar à imediatamente anterior.
3. Depois disso, as próximas publicações param de ir para o ar sozinhas. Para voltar ao normal, clique em Manage, no mesmo quadro, e escolha a versão corrigida.

Voltar o site não desfaz mudanças no banco.

Fonte: https://vercel.com/docs/instant-rollback

## Plano da Vercel

- O plano gratuito (Hobby) é só para uso pessoal ou não comercial.
- Em resposta no fórum oficial, a equipe da Vercel tratou como comercial o projeto em que alguém ganha dinheiro, inclusive quem é pago para escrever o código. Na mesma resposta, liberou projeto de organização sem fins lucrativos em que ninguém é pago.
- Se alguém recebe para fazer este sistema, o caminho é o plano Pro, a partir de US$ 20 por mês.

Fontes: https://vercel.com/legal/terms, https://community.vercel.com/t/question-about-commercial-usage/23321 e https://vercel.com/pricing

## Plano do Supabase

| Assunto | Gratuito                                     | Pro, a partir de US$ 25 por mês |
| ------- | -------------------------------------------- | ------------------------------- |
| Pausa   | Pausa o projeto com pouco uso durante 7 dias | Não pausa                       |
| Backup  | Não faz                                      | Diário, guardado por 7 dias     |
| Banco   | 500 MB por projeto                           | 8 GB por projeto                |

No gratuito, o dono recebe um e-mail cerca de uma semana antes da pausa. Algumas consultas por dia ao banco costumam bastar para não pausar, e o uso normal da agenda já conta. Um projeto pausado volta pelo botão Resume project, com os dados, por até 1 ano.

Fontes: https://supabase.com/docs/guides/platform/free-project-pausing e https://supabase.com/pricing

## Backup

Só é preciso no plano gratuito. Falta o Victor escolher a frequência e o lugar, e falta testar uma restauração de verdade.

Os arquivos têm nomes e e-mails. Guarde em um lugar privado, fora desta pasta e do git.

O caminho do Supabase usa a linha de comando dele, o Docker e o `psql`, que ainda não foram instalados. As instruções de cópia e de restauração em um projeto novo estão em https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore

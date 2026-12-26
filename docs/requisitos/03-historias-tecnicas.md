# Histórias técnicas HT01 a HT14 (cópia do Notion)

Cópia feita em 26/12/2026, com os critérios de aceite por inteiro. O Notion é a fonte oficial.
Base: https://app.notion.com/p/44282012198a814d8cfbe28a237f5548

## HT01 Criar a base do projeto (Essencial)
- Repositório próprio em `C:/Users/vitor/Desktop/GitHub`, com README e CLAUDE.md.
- React, Vite, TypeScript em modo estrito e Tailwind funcionando.
- Um comando sobe o projeto, um roda os testes e um confere tipos e padrão de código.
- Existe `.env.example` sem valores reais, e o `.env` está fora do git.
- A chave de serviço do Supabase não aparece no código do navegador.

## HT02 Criar as tabelas do banco (Essencial)
- As migrações criam todas as tabelas, tipos e ligações do documento em um banco vazio.
- O campo `papel` aceita só vazio, `eev02` ou `eevadm`.
- O banco recusa música sem nome e sem link.
- O banco recusa reunião sem `participantes` e outros tipos com `participantes`.
- Excluir um compromisso apaga escala, repertório, blocos e músicas dele.
- Existem dados de exemplo só para o ambiente local.
- Os tipos do TypeScript são gerados a partir do banco.

## HT03 Proteger os dados com RLS (Essencial)
- RLS ligada em todas as tabelas.
- O público lê só a visão `agenda_publica`, que não traz `exige_preparo`.
- Testes automáticos cobrem visitante, usuário comum, música e admin.
- Os testes provam que ninguém muda `papel` pelo site, nem o próprio.
- Os testes provam que a música não lê reunião da administração nem altera compromissos.
- Os testes provam que visitante e usuário comum não leem escala nem repertório.
- Nenhum e-mail aparece para outra pessoa.

## HT04 Configurar o login com Google (Essencial)
- O login pede ao Google só nome, e-mail e perfil básico.
- O login por e-mail e senha está desligado no Supabase.
- Os endereços de retorno aceitos são só o local e o de produção.
- O primeiro login cria a linha em `usuarios`, com `papel` vazio.
- As áreas de Música e Admin conferem o papel antes de abrir.
- O README ensina a liberar o primeiro admin.
- Depende do Victor: criar o projeto no Google Cloud e informar as chaves no painel do Supabase.

## HT05 Levar o visual do Figma para o código (Essencial)
- As cores usam os mesmos nomes do Figma, nos temas escuro e claro.
- Existem botão, botão Google, campo, opção, tag, janela, cabeçalho e cartão de compromisso.
- Cada componente tem os estados de foco, erro, desligado e carregando que se aplicam a ele.
- As imagens do topo estão comprimidas e não travam a abertura da página.
- As telas conferem com o Figma em 390px e 1440px, e não quebram entre esses tamanhos.

## HT06 Tratar datas e horários (Essencial)
- Tudo usa o horário de Brasília, mesmo com o aparelho em outro fuso.
- A mesma regra decide o fim do compromisso na lista, no "Próximo" e no resumo.
- Testes cobrem compromisso sem fim, que passa da meia-noite e virada de ano.
- Datas aparecem como `Sáb, 27/12` e horários como `19h00`.

## HT07 Salvar música com segurança (Essencial)
- `salvar_musica` grava tudo ou nada.
- A função recebe a versão que a pessoa abriu e recusa se ela estiver velha.
- A função recusa quem não é `eev02` nem `eevadm`.
- A função recusa Ensaio e Reunião.
- Um teste simula duas pessoas salvando ao mesmo tempo.

## HT08 Gerar os textos do WhatsApp (Essencial)
- Agenda, compromisso único e escala usam o mesmo código de formatação.
- O resumo da agenda lê só a visão pública, inclusive na Administração.
- Testes cobrem cancelado, sem fim, sem local extra, bloco pulado e música só com link.
- A cópia funciona no Chrome do Android e no Safari do iPhone.

## HT09 Guardar o histórico de mudanças (Importante)
- Criar, alterar, cancelar, reativar e excluir geram uma linha em `registros`.
- A linha guarda pessoa, ação, título e horário.
- O registro continua depois que o compromisso é excluído.
- O site não lê nem altera essa tabela.
- Não há tela para isso na primeira versão.

## HT10 Cuidar da privacidade (Essencial)
- Existe uma página curta de privacidade, com link na tela Entrar.
- Ela diz o que é salvo, para que serve e como apagar.
- Visitante não tem nenhum dado coletado pelo sistema.
- `excluir_minha_conta` apaga o login e a linha em `usuarios`.
- Todas as páginas pedem aos buscadores para não indexar.
- Nenhuma mensagem de erro ou registro mostra dados pessoais ou chaves.

## HT11 Mostrar prévia do link no WhatsApp (Depois)
- O link do sistema mostra nome, descrição e imagem do ministério.
- O link de um compromisso público mostra o título e a data dele.
- Compromisso não público ou excluído mostra só a prévia geral.
- A prévia funciona mesmo com o sistema fora dos buscadores.

## HT12 Publicar o sistema (Essencial)
- O plano da Vercel foi conferido para um projeto de cliente.
- As variáveis de produção estão só no painel da Vercel e do Supabase.
- Testes e conferência de tipos passam antes de publicar.
- Abrir ou recarregar qualquer endereço direto funciona.
- Dá para voltar à versão anterior, e o README explica como.
- A publicação só acontece com o ok do Victor.

## HT13 Ter backup e evitar a pausa do banco (Importante)
- As regras atuais do plano do Supabase sobre pausa e backup foram conferidas e anotadas.
- Existe uma rotina de backup, com a frequência definida.
- Uma restauração foi testada de verdade.
- O backup fica em lugar privado, porque contém nomes e e-mails.

## HT14 Testar os fluxos e a acessibilidade (Importante)
- Testes automáticos cobrem ver a agenda, cadastrar, cancelar, montar repertório e copiar.
- Tudo funciona só com o teclado, com foco visível.
- As janelas prendem o foco e o devolvem ao fechar.
- O contraste é de pelo menos 4,5:1 nos dois temas.
- Áreas de toque têm pelo menos 44px.
- Cancelado e tipo nunca dependem só da cor.
- Foi conferido em um Android e em um iPhone.

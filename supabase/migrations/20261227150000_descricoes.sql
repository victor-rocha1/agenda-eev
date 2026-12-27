-- Diz para que serve cada tabela, coluna e função. O documento docs/banco.md é gerado daqui.

comment on table public.usuarios is 'Quem entrou com o Google. Nasce como usuário comum.';
comment on column public.usuarios.id is 'A mesma identificação da conta no login do Supabase.';
comment on column public.usuarios.email is 'E-mail da conta Google.';
comment on column public.usuarios.nome is 'Nome que a pessoa pode mudar em Minha conta.';
comment on column public.usuarios.criado_em is 'Quando entrou pela primeira vez.';

comment on table public.compromissos is 'Tudo que entra na agenda, público ou interno.';
comment on column public.compromissos.id is 'Identificação do compromisso. Vai no link dele.';
comment on column public.compromissos.titulo is 'Nome que aparece na agenda.';
comment on column public.compromissos.tipo is 'Missa, Noite de Louvor, Intercessão, Missão, Ensaio ou Reunião. Decide a cor e quem vê.';
comment on column public.compromissos.participantes is 'Só em reunião: quem participa e, por isso, quem vê.';
comment on column public.compromissos.hora_inicio is 'Hora de início em Brasília.';
comment on column public.compromissos.local is 'Onde acontece.';
comment on column public.compromissos.descricao is 'Texto livre que aparece no detalhe.';
comment on column public.compromissos.exige_preparo is 'Marca interna. O público nunca recebe.';
comment on column public.compromissos.status is 'O cancelado continua na agenda, riscado.';
comment on column public.compromissos.motivo_cancelamento is 'Aparece para todos. Só existe em cancelado.';
comment on column public.compromissos.criado_em is 'Quando foi cadastrado.';
comment on column public.compromissos.atualizado_em is 'Última mudança. O banco preenche sozinho.';

comment on table public.escala is 'Quem serve em cada compromisso.';
comment on column public.escala.id is 'Identificação da linha.';
comment on column public.escala.compromisso_id is 'Compromisso desta escala.';
comment on column public.escala.usuario_id is 'Conta da pessoa. Vazia quando ela não tem conta ou a excluiu.';
comment on column public.escala.ordem is 'Posição na tela e no texto copiado.';

comment on table public.repertorios is 'Repertório de um compromisso. Cada compromisso tem no máximo um.';
comment on column public.repertorios.compromisso_id is 'Compromisso deste repertório.';
comment on column public.repertorios.modelo is 'Modelo usado para começar: Missa ou Noite de Louvor.';
comment on column public.repertorios.link_cifra is 'Lista do Cifra Club.';
comment on column public.repertorios.versao is 'Sobe a cada salvamento. Impede uma pessoa de apagar o que outra salvou.';
comment on column public.repertorios.atualizado_por is 'Quem salvou por último.';
comment on column public.repertorios.atualizado_em is 'Quando foi salvo por último. O banco preenche sozinho.';

comment on table public.blocos is 'Partes do repertório, como Entrada e Comunhão.';
comment on column public.blocos.id is 'Identificação do bloco.';
comment on column public.blocos.compromisso_id is 'Repertório a que o bloco pertence.';
comment on column public.blocos.nome is 'Nome da parte.';
comment on column public.blocos.ordem is 'Posição na tela e no texto copiado.';
comment on column public.blocos.extra is 'Criado pela pessoa, fora do modelo.';
comment on column public.blocos.pulado is 'Não será usado desta vez. Guarda as músicas para se voltar.';

comment on table public.musicas is 'Músicas de cada bloco. Tem nome, link ou os dois.';
comment on column public.musicas.id is 'Identificação da música.';
comment on column public.musicas.bloco_id is 'Bloco a que a música pertence.';
comment on column public.musicas.nome is 'Nome da música.';
comment on column public.musicas.link is 'Vídeo ou cifra.';
comment on column public.musicas.ordem is 'Posição dentro do bloco.';

comment on table public.registros is 'Histórico interno das mudanças em compromissos. Nenhuma tela lê.';
comment on column public.registros.id is 'Número do registro, em ordem.';
comment on column public.registros.usuario_id is 'Quem mudou. Vazio quando a mudança foi feita direto no painel do banco.';
comment on column public.registros.acao is 'O que foi feito.';
comment on column public.registros.compromisso_id is 'Compromisso mudado. Sem ligação, para o registro continuar depois da exclusão.';
comment on column public.registros.titulo is 'Título na hora da mudança.';
comment on column public.registros.criado_em is 'Quando aconteceu.';

comment on function public.eh_admin() is 'Diz se quem chama é admin.';
comment on function public.eh_musico() is 'Diz se quem chama é da música. O admin também conta.';
comment on function public.listar_musicos() is 'Nomes para sugerir na escala, sem mostrar e-mails.';
comment on function public.salvar_musica(uuid, int, jsonb) is
  'Salva escala e repertório de uma vez, ou nada. Recusa se outra pessoa salvou antes.';
comment on function public.excluir_minha_conta() is 'Apaga a conta de quem chama.';
comment on function public.criar_usuario() is 'Cria a linha em usuarios quando alguém entra pela primeira vez.';
comment on function public.proteger_ultimo_admin() is 'Impede que o sistema fique sem nenhum admin.';
comment on function public.registrar_acao() is 'Anota em registros cada mudança em compromissos.';
comment on function public.marcar_atualizacao() is 'Preenche atualizado_em.';

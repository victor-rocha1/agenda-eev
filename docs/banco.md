# Banco de dados

Gerado a partir do próprio banco por `npm run banco`. Não edite à mão: um teste falha quando este documento fica diferente do banco.

## Tabelas e visões

### agenda_publica (visão)

Única leitura do público. Nunca inclua exige_preparo nem compromissos internos.

**Colunas**

| Coluna                | Tipo                   | Obrigatória | Padrão | Para que serve |
| --------------------- | ---------------------- | ----------- | ------ | -------------- |
| `id`                  | uuid                   |             |        |                |
| `titulo`              | text                   |             |        |                |
| `tipo`                | tipo_de_compromisso    |             |        |                |
| `data`                | date                   |             |        |                |
| `hora_inicio`         | time without time zone |             |        |                |
| `hora_fim`            | time without time zone |             |        |                |
| `local`               | text                   |             |        |                |
| `descricao`           | text                   |             |        |                |
| `status`              | status_do_compromisso  |             |        |                |
| `motivo_cancelamento` | text                   |             |        |                |

**O que cada um pode tentar**

| Quem        | Ação | Só nestas colunas |
| ----------- | ---- | ----------------- |
| Visitante   | ler  |                   |
| Quem entrou | ler  |                   |

**Consulta**

```sql
SELECT id,
    titulo,
    tipo,
    data,
    hora_inicio,
    hora_fim,
    local,
    descricao,
    status,
    motivo_cancelamento
   FROM compromissos
  WHERE (tipo = ANY (ARRAY['missa'::tipo_de_compromisso, 'noite_louvor'::tipo_de_compromisso, 'intercessao'::tipo_de_compromisso, 'evento'::tipo_de_compromisso, 'missao'::tipo_de_compromisso])) AND participantes IS NULL OR tipo = 'reuniao'::tipo_de_compromisso AND participantes = 'todos'::participantes_da_reuniao;
```

### blocos

Partes do repertório, como Entrada e Comunhão.

**Colunas**

| Coluna           | Tipo    | Obrigatória | Padrão              | Para que serve                                              |
| ---------------- | ------- | ----------- | ------------------- | ----------------------------------------------------------- |
| `id`             | uuid    | Sim         | `gen_random_uuid()` | Identificação do bloco.                                     |
| `compromisso_id` | uuid    | Sim         |                     | Repertório a que o bloco pertence.                          |
| `nome`           | text    | Sim         |                     | Nome da parte.                                              |
| `ordem`          | integer | Sim         |                     | Posição na tela e no texto copiado.                         |
| `extra`          | boolean | Sim         | `false`             | Criado pela pessoa, fora do modelo.                         |
| `pulado`         | boolean | Sim         | `false`             | Não será usado desta vez. Guarda as músicas para se voltar. |

**Chaves e regras**

| O que é        | Nome                         | Regra                                                                                   |
| -------------- | ---------------------------- | --------------------------------------------------------------------------------------- |
| Chave primária | `blocos_pkey`                | `PRIMARY KEY (id)`                                                                      |
| Ligação        | `blocos_compromisso_id_fkey` | `FOREIGN KEY (compromisso_id) REFERENCES repertorios(compromisso_id) ON DELETE CASCADE` |
| Conferência    | `nome_preenchido`            | `CHECK (btrim(nome) <> ''::text)`                                                       |

**Índices**

| Nome                     | Definição                                                                           |
| ------------------------ | ----------------------------------------------------------------------------------- |
| `blocos_por_compromisso` | `CREATE INDEX blocos_por_compromisso ON public.blocos USING btree (compromisso_id)` |

**O que cada um pode tentar**

| Quem        | Ação | Só nestas colunas |
| ----------- | ---- | ----------------- |
| Quem entrou | ler  |                   |

**Em quais linhas vale**

| Regra               | Quem        | Ação | Condição para ler                                                                        | Condição para gravar |
| ------------------- | ----------- | ---- | ---------------------------------------------------------------------------------------- | -------------------- |
| Quem vê a Música lê | Quem entrou | ler  | `(EXISTS ( SELECT FROM repertorios r WHERE (r.compromisso_id = blocos.compromisso_id)))` |                      |

### compromissos

Tudo que entra na agenda, público ou interno.

**Colunas**

| Coluna                | Tipo                     | Obrigatória | Padrão                           | Para que serve                                                                                                                                        |
| --------------------- | ------------------------ | ----------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                  | uuid                     | Sim         | `gen_random_uuid()`              | Identificação do compromisso. Vai no link dele.                                                                                                       |
| `titulo`              | text                     | Sim         |                                  | Nome que aparece na agenda.                                                                                                                           |
| `tipo`                | tipo_de_compromisso      | Sim         |                                  | Missa, Noite de Louvor, Intercessão, Missão, Ensaio ou Reunião. Decide a cor e quem vê.                                                               |
| `participantes`       | participantes_da_reuniao | Não         |                                  | Quem participa e, por isso, quem vê. Em reunião é obrigatório. Em missa, vazio é para todos e musica é só para a equipe. Nos outros tipos fica vazio. |
| `data`                | date                     | Sim         |                                  | Data em Brasília.                                                                                                                                     |
| `hora_inicio`         | time without time zone   | Não         |                                  | Hora de início em Brasília. Vazia: a confirmar.                                                                                                       |
| `hora_fim`            | time without time zone   | Não         |                                  | Vazia: sem horário de fim. Menor que o início: termina no dia seguinte.                                                                               |
| `local`               | text                     | Não         |                                  | Onde acontece. Vazio: a confirmar.                                                                                                                    |
| `descricao`           | text                     | Não         |                                  | Texto livre que aparece no detalhe.                                                                                                                   |
| `exige_preparo`       | boolean                  | Sim         | `false`                          | Marca interna. O público nunca recebe.                                                                                                                |
| `status`              | status_do_compromisso    | Sim         | `'ativo'::status_do_compromisso` | O cancelado continua na agenda, riscado.                                                                                                              |
| `motivo_cancelamento` | text                     | Não         |                                  | Aparece para todos. Só existe em cancelado.                                                                                                           |
| `criado_em`           | timestamp with time zone | Sim         | `now()`                          | Quando foi cadastrado.                                                                                                                                |
| `atualizado_em`       | timestamp with time zone | Sim         | `now()`                          | Última mudança. O banco preenche sozinho.                                                                                                             |

**Chaves e regras**

| O que é        | Nome                          | Regra                                                                                                                                                                                                                                     |
| -------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chave primária | `compromissos_pkey`           | `PRIMARY KEY (id)`                                                                                                                                                                                                                        |
| Conferência    | `fim_so_com_inicio`           | `CHECK (hora_fim IS NULL OR hora_inicio IS NOT NULL)`                                                                                                                                                                                     |
| Conferência    | `local_preenchido`            | `CHECK (btrim(local) <> ''::text)`                                                                                                                                                                                                        |
| Conferência    | `motivo_so_em_cancelado`      | `CHECK (motivo_cancelamento IS NULL OR status = 'cancelado'::status_do_compromisso)`                                                                                                                                                      |
| Conferência    | `participantes_so_em_reuniao` | `CHECK ( CASE tipo WHEN 'reuniao'::tipo_de_compromisso THEN participantes IS NOT NULL WHEN 'missa'::tipo_de_compromisso THEN participantes IS NULL OR participantes = 'musica'::participantes_da_reuniao ELSE participantes IS NULL END)` |
| Conferência    | `titulo_preenchido`           | `CHECK (btrim(titulo) <> ''::text)`                                                                                                                                                                                                       |

**Índices**

| Nome                    | Definição                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------- |
| `compromissos_por_data` | `CREATE INDEX compromissos_por_data ON public.compromissos USING btree (data, hora_inicio)` |

**O que cada um pode tentar**

| Quem        | Ação    | Só nestas colunas |
| ----------- | ------- | ----------------- |
| Quem entrou | excluir |                   |
| Quem entrou | criar   |                   |
| Quem entrou | ler     |                   |
| Quem entrou | alterar |                   |

**Em quais linhas vale**

| Regra                                           | Quem        | Ação    | Condição para ler                                                                                                                                                                         | Condição para gravar                                     |
| ----------------------------------------------- | ----------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Quem cadastra altera                            | Quem entrou | alterar | `( SELECT pode('cadastrar_compromissos'::text) AS pode)`                                                                                                                                  | `( SELECT pode('cadastrar_compromissos'::text) AS pode)` |
| Quem cadastra cria                              | Quem entrou | criar   |                                                                                                                                                                                           | `( SELECT pode('cadastrar_compromissos'::text) AS pode)` |
| Quem cadastra exclui                            | Quem entrou | excluir | `( SELECT pode('cadastrar_compromissos'::text) AS pode)`                                                                                                                                  |                                                          |
| Quem vê a Música lê, menos reunião da liderança | Quem entrou | ler     | `(( SELECT pode('cadastrar_compromissos'::text) AS pode) OR (( SELECT pode('ver_musica'::text) AS pode) AND (participantes IS DISTINCT FROM 'administracao'::participantes_da_reuniao)))` |                                                          |

**Gatilhos**

| Nome                 | Função               |
| -------------------- | -------------------- |
| `marcar_atualizacao` | `marcar_atualizacao` |
| `registrar_acao`     | `registrar_acao`     |

### escala

Quem serve em cada compromisso.

**Colunas**

| Coluna           | Tipo    | Obrigatória | Padrão              | Para que serve                                                |
| ---------------- | ------- | ----------- | ------------------- | ------------------------------------------------------------- |
| `id`             | uuid    | Sim         | `gen_random_uuid()` | Identificação da linha.                                       |
| `compromisso_id` | uuid    | Sim         |                     | Compromisso desta escala.                                     |
| `usuario_id`     | uuid    | Não         |                     | Conta da pessoa. Vazia quando ela não tem conta ou a excluiu. |
| `nome`           | text    | Sim         |                     | Cópia do nome, para a escala antiga não mudar.                |
| `ordem`          | integer | Sim         |                     | Posição na tela e no texto copiado.                           |

**Chaves e regras**

| O que é        | Nome                            | Regra                                                                        |
| -------------- | ------------------------------- | ---------------------------------------------------------------------------- |
| Chave primária | `escala_pkey`                   | `PRIMARY KEY (id)`                                                           |
| Ligação        | `escala_compromisso_id_fkey`    | `FOREIGN KEY (compromisso_id) REFERENCES compromissos(id) ON DELETE CASCADE` |
| Ligação        | `escala_usuario_id_fkey`        | `FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL`        |
| Não repete     | `conta_uma_vez_por_compromisso` | `UNIQUE (compromisso_id, usuario_id)`                                        |
| Conferência    | `nome_preenchido`               | `CHECK (btrim(nome) <> ''::text)`                                            |

**Índices**

| Nome                 | Definição                                                                   |
| -------------------- | --------------------------------------------------------------------------- |
| `escala_por_usuario` | `CREATE INDEX escala_por_usuario ON public.escala USING btree (usuario_id)` |

**O que cada um pode tentar**

| Quem        | Ação | Só nestas colunas |
| ----------- | ---- | ----------------- |
| Quem entrou | ler  |                   |

**Em quais linhas vale**

| Regra               | Quem        | Ação | Condição para ler                                                                                                                                                                                                                                             | Condição para gravar |
| ------------------- | ----------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| Quem vê a Música lê | Quem entrou | ler  | `(( SELECT pode('ver_musica'::text) AS pode) AND (EXISTS ( SELECT FROM compromissos c WHERE ((c.id = escala.compromisso_id) AND (c.tipo = ANY (ARRAY['missa'::tipo_de_compromisso, 'noite_louvor'::tipo_de_compromisso, 'missao'::tipo_de_compromisso]))))))` |                      |

### funcionalidades

O que dá para permitir. Só muda junto com o código, porque cada linha é uma parte do site.

**Colunas**

| Coluna       | Tipo    | Obrigatória | Padrão | Para que serve            |
| ------------ | ------- | ----------- | ------ | ------------------------- |
| `codigo`     | text    | Sim         |        | O nome usado em pode().   |
| `nome`       | text    | Sim         |        | Nome que aparece na tela. |
| `explicacao` | text    | Sim         |        | O que a permissão libera. |
| `ordem`      | integer | Sim         |        | Posição na tela.          |

**Chaves e regras**

| O que é        | Nome                       | Regra                  |
| -------------- | -------------------------- | ---------------------- |
| Chave primária | `funcionalidades_pkey`     | `PRIMARY KEY (codigo)` |
| Não repete     | `funcionalidades_nome_key` | `UNIQUE (nome)`        |

**O que cada um pode tentar**

| Quem        | Ação | Só nestas colunas |
| ----------- | ---- | ----------------- |
| Quem entrou | ler  |                   |

**Em quais linhas vale**

| Regra          | Quem        | Ação | Condição para ler | Condição para gravar |
| -------------- | ----------- | ---- | ----------------- | -------------------- |
| Quem entrou lê | Quem entrou | ler  | `true`            |                      |

### musicas

Músicas de cada bloco. Tem nome, link ou os dois.

**Colunas**

| Coluna     | Tipo    | Obrigatória | Padrão              | Para que serve                 |
| ---------- | ------- | ----------- | ------------------- | ------------------------------ |
| `id`       | uuid    | Sim         | `gen_random_uuid()` | Identificação da música.       |
| `bloco_id` | uuid    | Sim         |                     | Bloco a que a música pertence. |
| `nome`     | text    | Não         |                     | Nome da música.                |
| `link`     | text    | Não         |                     | Vídeo ou cifra.                |
| `ordem`    | integer | Sim         |                     | Posição dentro do bloco.       |

**Chaves e regras**

| O que é        | Nome                    | Regra                                                            |
| -------------- | ----------------------- | ---------------------------------------------------------------- |
| Chave primária | `musicas_pkey`          | `PRIMARY KEY (id)`                                               |
| Ligação        | `musicas_bloco_id_fkey` | `FOREIGN KEY (bloco_id) REFERENCES blocos(id) ON DELETE CASCADE` |
| Conferência    | `link_valido`           | `CHECK (link ~* '^https?://[^[:space:]]+$'::text)`               |
| Conferência    | `nome_ou_link`          | `CHECK (nome IS NOT NULL OR link IS NOT NULL)`                   |
| Conferência    | `nome_preenchido`       | `CHECK (btrim(nome) <> ''::text)`                                |

**Índices**

| Nome                | Definição                                                                 |
| ------------------- | ------------------------------------------------------------------------- |
| `musicas_por_bloco` | `CREATE INDEX musicas_por_bloco ON public.musicas USING btree (bloco_id)` |

**O que cada um pode tentar**

| Quem        | Ação | Só nestas colunas |
| ----------- | ---- | ----------------- |
| Quem entrou | ler  |                   |

**Em quais linhas vale**

| Regra               | Quem        | Ação | Condição para ler                                                  | Condição para gravar |
| ------------------- | ----------- | ---- | ------------------------------------------------------------------ | -------------------- |
| Quem vê a Música lê | Quem entrou | ler  | `(EXISTS ( SELECT FROM blocos b WHERE (b.id = musicas.bloco_id)))` |                      |

### papeis

Os acessos que uma pessoa pode ter.

**Colunas**

| Coluna       | Tipo    | Obrigatória | Padrão | Para que serve                                                                                    |
| ------------ | ------- | ----------- | ------ | ------------------------------------------------------------------------------------------------- |
| `codigo`     | text    | Sim         |        | Usado só pelo sistema. membro é todo mundo que entrou, e por isso não aparece em usuarios_papeis. |
| `nome`       | text    | Sim         |        | Nome que aparece na tela.                                                                         |
| `explicacao` | text    | Sim         |        | Frase que ajuda a escolher o acesso.                                                              |
| `ordem`      | integer | Sim         |        | Posição na tela.                                                                                  |

**Chaves e regras**

| O que é        | Nome              | Regra                             |
| -------------- | ----------------- | --------------------------------- |
| Chave primária | `papeis_pkey`     | `PRIMARY KEY (codigo)`            |
| Não repete     | `papeis_nome_key` | `UNIQUE (nome)`                   |
| Conferência    | `nome_preenchido` | `CHECK (btrim(nome) <> ''::text)` |

**O que cada um pode tentar**

| Quem        | Ação | Só nestas colunas |
| ----------- | ---- | ----------------- |
| Quem entrou | ler  |                   |

**Em quais linhas vale**

| Regra          | Quem        | Ação | Condição para ler | Condição para gravar |
| -------------- | ----------- | ---- | ----------------- | -------------------- |
| Quem entrou lê | Quem entrou | ler  | `true`            |                      |

### permissoes

O que cada acesso pode fazer. Se a linha existe, pode.

**Colunas**

| Coluna           | Tipo | Obrigatória | Padrão | Para que serve |
| ---------------- | ---- | ----------- | ------ | -------------- |
| `papel`          | text | Sim         |        | Quem pode.     |
| `funcionalidade` | text | Sim         |        | O que pode.    |

**Chaves e regras**

| O que é        | Nome                             | Regra                                                                               |
| -------------- | -------------------------------- | ----------------------------------------------------------------------------------- |
| Chave primária | `permissoes_pkey`                | `PRIMARY KEY (papel, funcionalidade)`                                               |
| Ligação        | `permissoes_funcionalidade_fkey` | `FOREIGN KEY (funcionalidade) REFERENCES funcionalidades(codigo) ON DELETE CASCADE` |
| Ligação        | `permissoes_papel_fkey`          | `FOREIGN KEY (papel) REFERENCES papeis(codigo) ON DELETE CASCADE`                   |

**O que cada um pode tentar**

| Quem        | Ação | Só nestas colunas |
| ----------- | ---- | ----------------- |
| Quem entrou | ler  |                   |

**Em quais linhas vale**

| Regra          | Quem        | Ação | Condição para ler | Condição para gravar |
| -------------- | ----------- | ---- | ----------------- | -------------------- |
| Quem entrou lê | Quem entrou | ler  | `true`            |                      |

**Gatilhos**

| Nome                           | Função                         |
| ------------------------------ | ------------------------------ |
| `proteger_acesso_da_lideranca` | `proteger_acesso_da_lideranca` |

### registros

Histórico interno das mudanças em compromissos. Nenhuma tela lê.

**Colunas**

| Coluna           | Tipo                     | Obrigatória | Padrão               | Para que serve                                                                 |
| ---------------- | ------------------------ | ----------- | -------------------- | ------------------------------------------------------------------------------ |
| `id`             | bigint                   | Sim         | Numeração automática | Número do registro, em ordem.                                                  |
| `usuario_id`     | uuid                     | Não         |                      | Quem mudou. Vazio quando a mudança foi feita direto no painel do banco.        |
| `acao`           | text                     | Sim         |                      | O que foi feito.                                                               |
| `compromisso_id` | uuid                     | Sim         |                      | Compromisso mudado. Sem ligação, para o registro continuar depois da exclusão. |
| `titulo`         | text                     | Sim         |                      | Título na hora da mudança.                                                     |
| `criado_em`      | timestamp with time zone | Sim         | `now()`              | Quando aconteceu.                                                              |

**Chaves e regras**

| O que é        | Nome                        | Regra                                                                                                             |
| -------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Chave primária | `registros_pkey`            | `PRIMARY KEY (id)`                                                                                                |
| Ligação        | `registros_usuario_id_fkey` | `FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL`                                             |
| Conferência    | `acao_conhecida`            | `CHECK (acao = ANY (ARRAY['criou'::text, 'alterou'::text, 'cancelou'::text, 'reativou'::text, 'excluiu'::text]))` |

A proteção por linha está ligada e não há nenhuma regra: o site não lê nem altera.

### repertorios

Repertório de um compromisso. Cada compromisso tem no máximo um.

**Colunas**

| Coluna           | Tipo                     | Obrigatória | Padrão  | Para que serve                                                          |
| ---------------- | ------------------------ | ----------- | ------- | ----------------------------------------------------------------------- |
| `compromisso_id` | uuid                     | Sim         |         | Compromisso deste repertório.                                           |
| `modelo`         | modelo_de_repertorio     | Sim         |         | Modelo usado para começar: Missa ou Noite de Louvor.                    |
| `link_cifra`     | text                     | Não         |         | Lista do Cifra Club.                                                    |
| `versao`         | integer                  | Sim         | `1`     | Sobe a cada salvamento. Impede uma pessoa de apagar o que outra salvou. |
| `atualizado_por` | uuid                     | Não         |         | Quem salvou por último.                                                 |
| `atualizado_em`  | timestamp with time zone | Sim         | `now()` | Quando foi salvo por último. O banco preenche sozinho.                  |

**Chaves e regras**

| O que é        | Nome                              | Regra                                                                        |
| -------------- | --------------------------------- | ---------------------------------------------------------------------------- |
| Chave primária | `repertorios_pkey`                | `PRIMARY KEY (compromisso_id)`                                               |
| Ligação        | `repertorios_atualizado_por_fkey` | `FOREIGN KEY (atualizado_por) REFERENCES usuarios(id) ON DELETE SET NULL`    |
| Ligação        | `repertorios_compromisso_id_fkey` | `FOREIGN KEY (compromisso_id) REFERENCES compromissos(id) ON DELETE CASCADE` |
| Conferência    | `link_cifra_valido`               | `CHECK (link_cifra ~* '^https?://[^[:space:]]+$'::text)`                     |

**O que cada um pode tentar**

| Quem        | Ação | Só nestas colunas |
| ----------- | ---- | ----------------- |
| Quem entrou | ler  |                   |

**Em quais linhas vale**

| Regra               | Quem        | Ação | Condição para ler                                                                                                                                                                                                                                                  | Condição para gravar |
| ------------------- | ----------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------- |
| Quem vê a Música lê | Quem entrou | ler  | `(( SELECT pode('ver_musica'::text) AS pode) AND (EXISTS ( SELECT FROM compromissos c WHERE ((c.id = repertorios.compromisso_id) AND (c.tipo = ANY (ARRAY['missa'::tipo_de_compromisso, 'noite_louvor'::tipo_de_compromisso, 'missao'::tipo_de_compromisso]))))))` |                      |

**Gatilhos**

| Nome                 | Função               |
| -------------------- | -------------------- |
| `marcar_atualizacao` | `marcar_atualizacao` |

### usuarios

Quem entrou com o Google. Nasce como usuário comum.

**Colunas**

| Coluna      | Tipo                     | Obrigatória | Padrão  | Para que serve                                       |
| ----------- | ------------------------ | ----------- | ------- | ---------------------------------------------------- |
| `id`        | uuid                     | Sim         |         | A mesma identificação da conta no login do Supabase. |
| `email`     | text                     | Sim         |         | E-mail da conta Google.                              |
| `nome`      | text                     | Sim         |         | Nome que a pessoa pode mudar em Minha conta.         |
| `criado_em` | timestamp with time zone | Sim         | `now()` | Quando entrou pela primeira vez.                     |

**Chaves e regras**

| O que é        | Nome                 | Regra                                                          |
| -------------- | -------------------- | -------------------------------------------------------------- |
| Chave primária | `usuarios_pkey`      | `PRIMARY KEY (id)`                                             |
| Ligação        | `usuarios_id_fkey`   | `FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE` |
| Não repete     | `usuarios_email_key` | `UNIQUE (email)`                                               |
| Conferência    | `nome_preenchido`    | `CHECK (btrim(nome) <> ''::text)`                              |

**O que cada um pode tentar**

| Quem        | Ação    | Só nestas colunas |
| ----------- | ------- | ----------------- |
| Quem entrou | ler     |                   |
| Quem entrou | alterar | `nome`            |

**Em quais linhas vale**

| Regra                                            | Quem        | Ação    | Condição para ler                                                                           | Condição para gravar                 |
| ------------------------------------------------ | ----------- | ------- | ------------------------------------------------------------------------------------------- | ------------------------------------ |
| Cada pessoa altera a própria linha               | Quem entrou | alterar | `(id = ( SELECT auth.uid() AS uid))`                                                        | `(id = ( SELECT auth.uid() AS uid))` |
| Lê a própria linha, ou todas se gerencia acessos | Quem entrou | ler     | `((id = ( SELECT auth.uid() AS uid)) OR ( SELECT pode('gerenciar_acessos'::text) AS pode))` |                                      |

### usuarios_papeis

Os papéis de cada pessoa. Quem não tem nenhum é Membro. Só muda por mudar_papeis ou no painel do banco.

**Colunas**

| Coluna       | Tipo | Obrigatória | Padrão | Para que serve                               |
| ------------ | ---- | ----------- | ------ | -------------------------------------------- |
| `usuario_id` | uuid | Sim         |        | A pessoa. Se ela sair, os papéis saem junto. |
| `papel`      | text | Sim         |        | Um dos papéis dela.                          |

**Chaves e regras**

| O que é        | Nome                              | Regra                                                                |
| -------------- | --------------------------------- | -------------------------------------------------------------------- |
| Chave primária | `usuarios_papeis_pkey`            | `PRIMARY KEY (usuario_id, papel)`                                    |
| Ligação        | `usuarios_papeis_papel_fkey`      | `FOREIGN KEY (papel) REFERENCES papeis(codigo)`                      |
| Ligação        | `usuarios_papeis_usuario_id_fkey` | `FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE` |
| Conferência    | `todos_sao_membros`               | `CHECK (papel <> 'membro'::text)`                                    |

**O que cada um pode tentar**

| Quem        | Ação | Só nestas colunas |
| ----------- | ---- | ----------------- |
| Quem entrou | ler  |                   |

**Em quais linhas vale**

| Regra                                               | Quem        | Ação | Condição para ler                                                                                   | Condição para gravar |
| --------------------------------------------------- | ----------- | ---- | --------------------------------------------------------------------------------------------------- | -------------------- |
| Lê os próprios papéis, ou todos se gerencia acessos | Quem entrou | ler  | `((usuario_id = ( SELECT auth.uid() AS uid)) OR ( SELECT pode('gerenciar_acessos'::text) AS pode))` |                      |

**Gatilhos**

| Nome                    | Função                  |
| ----------------------- | ----------------------- |
| `proteger_ultimo_admin` | `proteger_ultimo_admin` |

## Funções

| Função                                                               | Devolve                     | Quem pode chamar | Com a permissão  | Para que serve                                                                      |
| -------------------------------------------------------------------- | --------------------------- | ---------------- | ---------------- | ----------------------------------------------------------------------------------- |
| `criar_usuario()`                                                    | `trigger`                   | Só o banco       | Do dono do banco | Cria a linha em usuarios quando alguém entra pela primeira vez.                     |
| `excluir_minha_conta()`                                              | `void`                      | Quem entrou      | Do dono do banco | Apaga a conta de quem chama.                                                        |
| `listar_musicos()`                                                   | `TABLE(id uuid, nome text)` | Quem entrou      | Do dono do banco | Nomes para sugerir na escala, sem mostrar e-mails.                                  |
| `marcar_atualizacao()`                                               | `trigger`                   | Só o banco       | De quem chama    | Preenche atualizado_em.                                                             |
| `meu_acesso()`                                                       | `jsonb`                     | Quem entrou      | Do dono do banco | Quem chama: nome, e-mail, nomes dos acessos e permissões.                           |
| `mudar_papeis(p_usuario uuid, p_papeis text[])`                      | `void`                      | Quem entrou      | Do dono do banco | Troca os papéis de uma pessoa. Só para quem gerencia acessos.                       |
| `permissoes_de(p_usuario uuid)`                                      | `SETOF text`                | Só o banco       | Do dono do banco | Tudo o que uma pessoa pode, somando os papéis dela. Só para as outras funções.      |
| `pode(p_funcionalidade text)`                                        | `boolean`                   | Quem entrou      | Do dono do banco | Diz se quem chama tem a permissão. Todas as regras usam esta função.                |
| `proteger_acesso_da_lideranca()`                                     | `trigger`                   | Só o banco       | De quem chama    | Impede tirar da liderança a permissão de gerenciar acessos.                         |
| `proteger_ultimo_admin()`                                            | `trigger`                   | Só o banco       | Do dono do banco | Impede que o sistema fique sem ninguém na liderança.                                |
| `registrar_acao()`                                                   | `trigger`                   | Só o banco       | Do dono do banco | Anota em registros cada mudança em compromissos.                                    |
| `salvar_musica(p_compromisso uuid, p_versao integer, p_dados jsonb)` | `jsonb`                     | Quem entrou      | Do dono do banco | Salva escala e repertório de uma vez, ou nada. Recusa se outra pessoa salvou antes. |
| `salvar_permissoes(p_permissoes jsonb)`                              | `void`                      | Quem entrou      | Do dono do banco | Troca a tabela inteira de permissões, ou nada. Só para quem gerencia acessos.       |

## Listas de valores

| Nome                       | Valores                                                           |
| -------------------------- | ----------------------------------------------------------------- |
| `modelo_de_repertorio`     | missa, noite_louvor                                               |
| `participantes_da_reuniao` | todos, musica, administracao                                      |
| `status_do_compromisso`    | ativo, cancelado                                                  |
| `tipo_de_compromisso`      | missa, noite_louvor, intercessao, evento, missao, ensaio, reuniao |

## Migrações

Rodam nesta ordem, em um banco vazio.

1. `20261226230000_tabelas.sql`
2. `20261226230100_usuarios.sql`
3. `20261226230200_registros.sql`
4. `20261226230300_permissoes.sql`
5. `20261227121500_tipo_intercessao.sql`
6. `20261227121600_agenda_publica_com_intercessao.sql`
7. `20261227130000_salvar_musica.sql`
8. `20261227140000_excluir_minha_conta.sql`
9. `20261227150000_descricoes.sql`
10. `20261227160000_tipo_evento.sql`
11. `20261227160100_horario_e_local_a_confirmar.sql`
12. `20261227163000_missa_so_da_musica.sql`
13. `20261227170000_acessos.sql`
14. `20261227180000_mais_de_um_papel.sql`

# Histórias de usuário HU01 a HU25 (cópia do Notion)

Cópia feita em 26/12/2026, com os critérios de aceite por inteiro. O Notion é a fonte oficial, e o status das histórias só muda lá, com o ok do Victor.
Base: https://app.notion.com/p/44282012198a814d8cfbe28a237f5548

## HU01 Ver a agenda em lista (Essencial, telas 01 e 05)
Como visitante, quero ver os próximos compromissos em lista, para saber quando e onde vai ter algo sem procurar no grupo.
- A lista abre sem login.
- Mostra todos os compromissos públicos futuros, em ordem de data e separados por mês.
- Cada item mostra dia da semana, data, título, horário, local e tipo.
- O compromisso sai da lista depois do horário de fim. Sem horário de fim, sai na virada do dia.
- Compromisso que passa da meia-noite continua na lista até terminar.
- O topo mostra o próximo compromisso e pula os cancelados.
- Sem nada marcado, aparece "Nenhum compromisso marcado".
- Ensaio, reunião da equipe de música e reunião da administração não aparecem.
- A marca "Exige preparo" só aparece para música e admin.

## HU02 Ver a agenda em calendário (Importante, tela 02)
Como visitante, quero ver os compromissos em um calendário do mês, para me organizar com antecedência.
- Dá para alternar entre Lista e Calendário.
- As setas trocam o mês, para frente e para trás.
- O calendário também mostra compromissos que já passaram.
- No celular, cada dia com compromisso tem um ponto da cor do tipo. No desktop, mostra o título.
- Tocar em um dia mostra os compromissos dele embaixo.
- Cancelados aparecem riscados.
- A legenda mostra os tipos e suas cores.

## HU03 Abrir e compartilhar um compromisso (Essencial, telas 03, 20 e 39)
Como visitante, quero abrir um compromisso e ter um link só dele, para ver os detalhes e mandar para um amigo.
- Tocar no compromisso abre título, tipo, data, horário, local e descrição.
- Sem horário de fim ou sem descrição, o campo não aparece vazio.
- Cada compromisso público tem um link próprio, que abre direto no detalhe.
- Se estiver cancelado, mostra [CANCELADO] e o motivo, quando houver.
- Link de compromisso excluído ou não público mostra "Compromisso não encontrado" e o caminho para a agenda.
- Dá para fechar pelo X, tocando fora ou com a tecla Esc.

## HU04 Escolher tema escuro ou claro (Importante, todas as telas)
Como visitante, quero trocar entre tema escuro e claro, para ler bem em qualquer lugar.
- O primeiro acesso abre no escuro.
- O botão de lua e sol troca o tema na hora, em todas as telas.
- O aparelho lembra a escolha na próxima visita.
- A página não pisca no tema errado ao abrir.
- No claro, o topo usa o papel sem vermelho e a logo escura.

## HU05 Copiar o resumo da agenda (Essencial, telas 21, 21b e 22)
Como líder ou membro, quero copiar um resumo pronto da agenda, para colar no grupo do WhatsApp sem digitar nada.
- Dá para escolher 7 dias, 30 dias ou tudo. Abre em 7 dias.
- O texto aparece antes de copiar e muda conforme o período.
- O texto é agrupado por dia, com título, horário e local.
- Cancelado sai como `[CANCELADO] ~Título~`.
- O texto só tem compromissos públicos, mesmo quando é copiado pelo admin.
- O texto não termina com o link do sistema.
- Depois de copiar, aparece a confirmação.
- Se o navegador bloquear a cópia, o texto fica selecionado para copiar à mão.
- Sem compromissos no período, o botão de copiar fica desligado e a tela explica.

## HU06 Copiar um único compromisso (Importante, telas 20 e 39)
Como visitante, quero copiar os dados de um compromisso, para convidar alguém pelo WhatsApp.
- O detalhe tem o botão "Copiar este compromisso".
- O texto traz título, data, horário, local e descrição, se houver.
- Se estiver cancelado, o texto começa com [CANCELADO].
- Depois de copiar, aparece a confirmação.

## HU07 Entrar com o Google (Essencial, tela 06)
Como pessoa da equipe, quero entrar com minha conta Google, para acessar minha área sem criar outra senha.
- A tela tem só "Entrar com Google" e "Voltar para a agenda".
- A tela avisa que salva só o nome e o e-mail.
- No primeiro login, nome e e-mail são salvos e a conta nasce como usuário comum, com `papel` vazio.
- Nos logins seguintes, não cria conta repetida nem muda o papel.
- Depois de entrar, a pessoa vai para a agenda, com os menus que o papel dela permite.
- Se a pessoa cancelar no Google, volta para Entrar com uma mensagem clara.
- O login continua ativo no aparelho até a pessoa sair.
- "Sair" encerra o acesso e volta para a agenda pública.

## HU08 Saber qual é o meu acesso (Essencial, tela 04)
Como usuário comum, quero entender o que minha conta abre, para saber com quem falar se eu for da equipe.
- Com `papel` vazio, a agenda mostra "Você está vendo a agenda pública".
- O aviso mostra o e-mail usado e orienta quem é da música ou da administração a pedir a liberação à liderança.
- Os menus Música e Admin não aparecem.
- Abrir o endereço dessas áreas direto leva de volta para a agenda.
- Depois da liberação, basta recarregar a página para o aviso sumir e os menus aparecerem.

## HU09 Liberar papéis pelo banco (Essencial, painel do Supabase)
Como responsável pelo sistema, quero definir no banco quem é da música e quem é admin, para controlar os acessos sem ver a senha de ninguém.
- A tabela `usuarios` mostra e-mail, nome e `papel`.
- `papel` vazio é usuário comum e abre só a agenda pública.
- `eev02` é música e abre a agenda e a Música.
- `eevadm` é admin e abre tudo, inclusive a Música.
- Cada pessoa tem um papel só, e o banco recusa qualquer outro código.
- A mudança vale quando a pessoa recarrega a página.
- Esvaziar o campo tira o acesso, e o nome continua nas escalas antigas.
- O banco recusa trocar o papel ou apagar o último `eevadm`.
- Nenhuma tela do site consegue mudar o papel, nem o de quem está logado.
- O primeiro admin é o Victor, definido no próprio e-mail.

## HU10 Cuidar da minha conta (Importante, telas 07, 23 e 40)
Como pessoa com conta, quero corrigir meu nome ou apagar minha conta, para ter controle sobre meus dados.
- Tocar no próprio nome, no cabeçalho, abre Minha conta.
- Mostra nome, e-mail e acesso. Só o nome pode ser mudado.
- Nome vazio não é aceito.
- "Excluir minha conta" pede confirmação e explica o que acontece.
- Depois de excluir, a pessoa sai do sistema e nome e e-mail somem de `usuarios`.
- O nome continua nas escalas antigas, e a confirmação avisa isso.
- O último admin não consegue excluir a própria conta e vê o motivo.

## HU11 Ver os compromissos da música (Essencial, telas 08 e 12)
Como músico, quero ver só os compromissos que envolvem a equipe de música, para saber o que preciso preparar.
- Mostra Missa, Noite de Louvor, Missão, Ensaio e reunião da equipe de música.
- Dá para filtrar por tipo.
- Abre nos próximos. O filtro "Anteriores" mostra os que já passaram, do mais recente para o mais antigo.
- Quem exige preparo aparece com a marca.
- Missa, Noite de Louvor e Missão abrem escala e repertório.
- Ensaio e reunião abrem só o detalhe.
- Música (`eev02`) e admin (`eevadm`) veem o menu Música. Usuário comum não vê.
- Filtro sem resultado mostra uma mensagem, não uma tela vazia.

## HU12 Montar a escala (Essencial, telas 09 e 10)
Como músico, quero colocar e tirar nomes da escala, para todos saberem quem vai servir.
- Ao digitar, aparecem sugestões de quem tem papel de música ou admin.
- Dá para adicionar um nome avulso, de quem não tem conta.
- Nome vazio não entra.
- A mesma pessoa não entra duas vezes no mesmo compromisso.
- O X tira o nome da escala.
- A escala mostra só nomes, sem instrumento nem função.
- Quem perde o acesso ou exclui a conta continua nas escalas antigas.
- As mudanças só valem depois de salvar.

## HU13 Montar o repertório por modelo (Essencial, telas 09, 10 e 36)
Como músico, quero começar com as partes da Missa ou da Noite de Louvor já prontas, para só preencher as músicas.
- Missa abre com o modelo Missa, e Noite de Louvor com o modelo Noite de Louvor.
- Missão pede para escolher um dos dois.
- Modelo Missa: Acendimento da Vela, Entrada, Ato Penitencial, Hino de Louvor, Ofertório, Santo, Cordeiro, Antífona de comunhão, Comunhão e Final.
- Modelo Noite de Louvor: Marianas, Animadas e Oração.
- Trocar o modelo com músicas preenchidas pede confirmação.
- Na troca, nenhuma música se perde: elas vão para blocos extras.

## HU14 Adicionar, editar e remover músicas (Essencial, telas 26, 27 e 28)
Como músico, quero colocar o nome, o link ou os dois em cada parte, para a equipe ouvir e ensaiar a música certa.
- Cada bloco aceita várias músicas.
- Dá para salvar só com nome, só com link ou com os dois.
- Com os dois vazios, mostra "Preencha o nome ou o link para salvar."
- Aceita link de qualquer site, desde que seja válido.
- Link inválido mostra o erro no campo e mantém o que foi digitado.
- O ícone de abrir leva ao link em outra aba.
- Dá para editar e remover uma música.

## HU15 Pular, criar e reordenar blocos (Importante, telas 09, 10 e 29)
Como músico, quero adaptar as partes do repertório, para ele ficar igual ao que vai acontecer no dia.
- "Pular" tira o bloco da tela e do texto copiado.
- Dá para trazer de volta um bloco pulado, com as músicas que ele tinha.
- "Adicionar bloco" cria um bloco com o nome que a pessoa escrever.
- Bloco sem nome não é criado.
- "Reordenar" abre uma janela em que os botões de subir e descer mudam a ordem de blocos e de músicas.
- O primeiro item não sobe e o último não desce.
- A ordem salva é a mesma do texto copiado.

## HU16 Guardar o link do Cifra Club (Importante, telas 09 e 10)
Como músico, quero guardar o link da lista de cifras, para a equipe achar tudo em um lugar.
- O campo é opcional.
- Link inválido mostra o erro no campo.
- "Abrir" leva ao link em outra aba.
- "Copiar link" copia e confirma.
- Sem link, os dois botões ficam desligados.

## HU17 Salvar sem perder nada (Essencial, telas 09, 10, 37 e 38)
Como músico, quero ser avisado antes de perder uma alteração, para não refazer escala nem repertório.
- "Salvar alterações" grava escala, link e repertório de uma vez.
- Depois de salvar, aparece a confirmação.
- Sair com mudanças não salvas pede confirmação.
- Se outra pessoa salvou antes, aparece um aviso e nada é sobrescrito sem a pessoa escolher.
- Se a internet cair, mostra o erro e mantém o que foi digitado.
- O botão não permite salvar duas vezes seguidas por engano.

## HU18 Copiar escala e repertório (Essencial, telas 24 e 25)
Como músico, quero copiar escala e repertório em um texto pronto, para mandar no grupo da música.
- O texto traz título, data, horário, local, escala, repertório e link das cifras.
- Cada bloco sai em ordem, com nome, link ou os dois.
- Blocos pulados ou sem música não entram.
- Sem escala ou sem cifra, a parte não aparece vazia.
- Com mudanças não salvas, pede para salvar antes de copiar.
- Depois de copiar, aparece a confirmação.

## HU19 Ver e filtrar todos os compromissos (Essencial, tela 11)
Como admin, quero ver todos os compromissos e filtrar, para achar rápido o que preciso mudar.
- Mostra todos os tipos, inclusive reunião da administração.
- Dá para filtrar por tipo, por status e por "Exige preparo", juntos.
- Cada item mostra data, horário, local, tipo e status. No desktop, também mostra quem vê.
- Dois compromissos no mesmo horário aparecem normalmente, sem alerta.
- Tocar no item abre a edição.
- Filtro sem resultado mostra uma mensagem.
- Quem não é admin não vê o menu nem abre o endereço.

## HU20 Cadastrar um compromisso (Essencial, tela 30)
Como admin, quero cadastrar um compromisso uma única vez, para ele aparecer nos lugares certos sem repetir trabalho.
- Título, tipo, data, início e local são obrigatórios.
- Fim e descrição são opcionais e indicados assim.
- Os tipos são Missa, Noite de Louvor, Intercessão, Missão, Ensaio e Reunião. (Intercessão: pedido do Victor em 27/12/2026, ainda fora do Notion.)
- Ao escolher o tipo, a tela explica quem vai ver.
- Campo obrigatório vazio mostra o erro no próprio campo.
- Data passada é aceita, com um aviso.
- Fim menor que o início é aceito e mostra "termina no dia seguinte".
- "Exige preparo" começa desligado e só a equipe vê.
- Depois de salvar, o compromisso aparece na agenda e, conforme o tipo, na Música.

## HU21 Definir quem participa da reunião (Essencial, tela 31)
Como admin, quero dizer para quem é a reunião, para ela aparecer só para as pessoas certas.
- "Quem participa" só aparece quando o tipo é Reunião, e a escolha é obrigatória.
- Todos os membros: aparece na agenda pública.
- Equipe de música: aparece para música e admins.
- Administração: aparece só para admins.
- Trocar o tipo para outro limpa essa escolha.
- O antigo "Encontro do Grupo" é cadastrado como reunião de todos os membros.

## HU22 Editar um compromisso (Essencial, tela 32)
Como admin, quero corrigir os dados de um compromisso, para a agenda ficar sempre certa.
- A tela abre com os dados atuais.
- Valem as mesmas regras do cadastro.
- A mudança aparece na agenda, na Música e nos próximos textos copiados.
- Mudar para um tipo sem repertório avisa que escala e repertório ficarão escondidos.
- Voltar ao tipo anterior mostra os dois de novo, sem perda.
- Fechar com mudanças não salvas pede confirmação.

## HU23 Cancelar e reativar um compromisso (Essencial, telas 32, 34, 35 e 39)
Como admin, quero cancelar um compromisso sem apagar, para todos verem que ele não vai mais acontecer.
- "Cancelar evento" pede um motivo opcional e a confirmação.
- O cancelado continua na agenda, riscado e com [CANCELADO].
- O motivo aparece no detalhe, para todos que veem o compromisso.
- Escala e repertório continuam guardados.
- No lugar de cancelar, um compromisso cancelado mostra "Reativar".
- Reativar tira o risco, a marca e o motivo.

## HU24 Excluir um cadastro errado (Essencial, telas 03 e 33)
Como admin, quero apagar de vez um cadastro errado ou repetido, para ele não confundir ninguém.
- "Excluir definitivamente" fica separado de "Cancelar evento".
- A confirmação mostra o título e avisa que escala e repertório também serão apagados.
- A confirmação sugere cancelar, se o evento só não vai mais acontecer.
- "Voltar" fecha sem apagar nada.
- Depois de excluir, o compromisso some de todas as telas, e o link dele mostra "Compromisso não encontrado".

## HU25 Duplicar um compromisso (Importante, tela 32)
Como admin, quero duplicar um compromisso, para cadastrar os parecidos sem digitar tudo de novo.
- A edição tem o botão "Duplicar".
- Abre um novo compromisso com os mesmos dados e a data vazia.
- Nada é criado antes de salvar.
- A cópia nasce ativa, mesmo que o original esteja cancelado.
- Escala e repertório não são copiados.

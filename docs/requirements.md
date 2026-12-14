HelpDesk — Documento de Requisitos do MVP
Versão: 1.1
Status: Revisado para validação final
Escopo: aplicação web de help desk para uma única organização
Documentos relacionados: architecture.md e test-plan.md
Este documento define o comportamento esperado do MVP. A arquitetura pode evoluir, mas não pode contrariar as regras de negócio e os requisitos aqui descritos sem revisão formal deste documento.

1. Introdução
1.1 Objetivo
O HelpDesk centraliza solicitações de suporte de uma organização. O sistema permite abrir chamados, classificá-los, distribuí-los entre técnicos, acompanhar o atendimento, registrar comunicação e preservar o histórico das ações.
1.2 Escopo do MVP
- Autenticação e gerenciamento de usuários.
- Papéis fixos de Técnico e Administrador.
- Abertura, consulta e gerenciamento de chamados.
- Categorias e prioridades.
- Atribuição, reatribuição e devolução à fila.
- Comentários públicos e internos.
- Histórico imutável por chamado e auditoria administrativa.
- Resolução, contestação e fechamento automático.
- Painel simples de carga de trabalho.
- Sessões revogáveis no servidor.
- Procedimento seguro para criação do primeiro Administrador.
1.3 Fora do escopo
- Múltiplas organizações ou multiempresa.
- Anexos.
- Notificações por e-mail ou dentro do sistema.
- Especialidades de técnicos.
- SLA e escalonamento automático de prioridade.
- Relatórios avançados.
- Papéis ou permissões dinâmicos.
- Confirmação explícita da solução.
- Atualização em tempo real.
- Aplicativo mobile nativo.
- Recuperação de senha por e-mail.
- Integração com diretórios corporativos ou provedores externos de identidade.
1.4 Perfis e conceitos
- Solicitante: qualquer usuário ativo, considerado solicitante em relação ao chamado que abriu.
- Técnico: usuário ativo com o papel Técnico, responsável pelo atendimento técnico.
- Administrador: usuário ativo com o papel Administrador, responsável por usuários, categorias e distribuição de chamados.
- Um usuário pode possuir os papéis Técnico e Administrador simultaneamente.
- Solicitante não é um papel cadastrado: é uma condição contextual a cada chamado.
1.5 Glossário
Termo	Definição
Usuário ativo	Conta habilitada para autenticar e utilizar o sistema.
Papel	Conjunto fixo de capacidades: Técnico ou Administrador.
Solicitante	Usuário que abriu determinado chamado.
Responsável	Técnico atualmente atribuído ao atendimento; em chamados Resolvidos/Fechados, é preservado como registro do último responsável.
Chamado ativo	Chamado em Em atendimento ou Aguardando usuário.
Fila	Chamados em Aberto, sem responsável.
Prioridade percebida	Urgência informada pelo solicitante na abertura.
Prioridade oficial	Prioridade usada para ordenar a fila e orientar o atendimento.
Contestação	Ação do solicitante que informa que a solução não resolveu o problema, dentro do prazo.
Histórico do chamado	Registro cronológico e append-only dos eventos e comentários de um chamado.
Auditoria administrativa	Registro separado de operações administrativas que não pertencem a um chamado específico.
Devolução à fila	Mudança de chamado ativo para Aberto, removendo o responsável e registrando justificativa.
Prazo de contestação	Período de 336 horas exatas contado a partir do instante da resolução.


2. Regras de negócio
2.1 Usuários e papéis
- RN-01: Todo usuário ativo pode atuar como solicitante. Técnico e Administrador são papéis independentes e podem coexistir no mesmo usuário.
- RN-02: Somente Administradores ativos criam contas. Não existe cadastro público.
- RN-03: Usuários não são excluídos pelo fluxo normal. Podem ser desativados e reativados. A reativação não restaura papéis removidos anteriormente.
- RN-04: Deve existir pelo menos um Administrador ativo. Um usuário não pode desativar a própria conta.
- RN-05: A redefinição administrativa de senha gera credencial temporária, exige troca no próximo acesso, revoga sessões existentes e é auditada. A credencial temporária não pode ser usada para acessar funcionalidades comuns.
- RN-06: O primeiro Administrador é criado por procedimento de inicialização de execução única, com credenciais fornecidas por configuração e não armazenadas no código-fonte.
2.2 Chamados, categorias e prioridade
- RN-07: Título, descrição, categoria ativa e prioridade percebida são obrigatórios. Solicitante e data de criação são definidos pelo sistema. Um chamado novo começa em Aberto, sem responsável.
- RN-08: A prioridade oficial nasce igual à prioridade percebida. A prioridade percebida não pode ser alterada depois da abertura.
- RN-09: A prioridade oficial só pode ser alterada em Aberto, Em atendimento ou Aguardando usuário. Em Aberto, qualquer Técnico ativo que não seja o solicitante pode alterá-la; nos demais estados, somente o responsável. Toda alteração exige justificativa. Administrador sem papel Técnico não altera prioridade.
- RN-10: A fila é ordenada por prioridade oficial — Alta, Média e Baixa — e, em caso de empate, pelo chamado mais antigo. Não há envelhecimento automático de prioridade.
- RN-11: Um chamado possui no máximo um responsável por vez. Técnicos podem assumir chamados Abertos; Administradores podem atribuir e reatribuir chamados a Técnicos ativos elegíveis.
- RN-12: O solicitante não executa ações técnicas no próprio chamado, mesmo que também possua o papel Técnico ou Administrador. Isso inclui assumir, receber atribuição, alterar prioridade, mudar estado técnico, resolver ou devolver à fila. A ação administrativa de atribuir o chamado a outro Técnico permanece permitida a um Administrador, desde que o destino seja elegível e não seja o solicitante.
- RN-13: O Técnico responsável pode devolver um chamado ativo à fila com justificativa obrigatória. A prioridade oficial é preservada.
- RN-14: Um chamado em Aguardando usuário volta a Em atendimento pela ação explícita Enviar informações, executada pelo solicitante. A ação registra comentário público e altera o estado na mesma operação.
- RN-15: O Técnico responsável pode resolver um chamado em Em atendimento ou Aguardando usuário, mesmo que o solicitante não tenha respondido.
2.3 Ciclo de vida e desativação
- RN-16: Ao resolver um chamado, o sistema registra o instante da resolução e uma data-limite exatamente 336 horas depois.
- RN-17: Durante o prazo de contestação, o solicitante pode contestar a resolução com motivo obrigatório. Se o Técnico anterior continuar ativo e possuir o papel Técnico, o chamado volta para Em atendimento com ele; caso contrário, volta para Aberto, sem responsável.
- RN-18: Se não houver contestação, o Sistema muda o chamado de Resolvido para Fechado quando o instante atual for maior ou igual à data-limite. Fechado é terminal. Um problema recorrente exige novo chamado relacionado ao anterior.
- RN-19: Para desativar um Técnico ou remover seu papel Técnico quando houver chamados ativos atribuídos a ele, o Administrador deve escolher uma das opções: (a) reatribuir todos os chamados a outro Técnico válido; ou (b) devolver todos à fila, com motivo obrigatório. A operação é atômica. Chamados Resolvidos ou Fechados não bloqueiam a operação.
- RN-20: A remoção do papel Administrador e a desativação de uma conta que possui esse papel devem preservar a existência de pelo menos um Administrador ativo. A verificação e a alteração são atômicas. Ninguém desativa a própria conta.
- RN-21: A reatribuição em massa valida todos os chamados antes de confirmar. O destino não pode ser o solicitante de nenhum chamado afetado. Se houver um inválido, toda a operação é cancelada e o sistema identifica o chamado e o motivo.
- RN-22: Chamados Resolvidos não são considerados ativos para carga de trabalho nem para bloqueio de desativação. O responsável anterior é preservado para eventual contestação dentro do prazo.
2.4 Comunicação, histórico e auditoria
- RN-23: Existem comentários públicos e internos. O solicitante de um chamado nunca vê comentários internos, mesmo que também seja Técnico ou Administrador. Técnicos e Administradores podem visualizar comentários internos de chamados dos quais não sejam solicitantes. Administrador só pode criar comentário interno se também possuir o papel Técnico e não for o solicitante.
- RN-24: O histórico do chamado é append-only e registra criação, mudanças de estado, prioridade, atribuição, reatribuição, devolução à fila, comentários, resolução, contestação e fechamento. Eventos automáticos identificam o Sistema como autor, sem usuário fictício.
- RN-25: A auditoria administrativa é separada do histórico dos chamados e registra operações administrativas, incluindo criação/edição/desativação/reativação de usuários, mudanças de papéis, redefinição de senha, operações de categorias e operações em massa.
- RN-26: O solicitante visualiza apenas eventos públicos e comentários públicos. A lista de chamados deve mostrar status, última atividade e, quando aplicável, o prazo de contestação.
2.5 Categorias e usuários desativados
- RN-27: Categorias são administradas por usuários com papel Administrador. Categorias utilizadas não são excluídas: são desativadas. Chamados antigos preservam o nome da categoria vigente na abertura.
- RN-28: Chamados de solicitantes desativados continuam seu fluxo. O Técnico pode resolver; não existe encerramento automático por ausência de resposta do solicitante.
- RN-29: A desativação de um usuário deve impedir novas requisições autenticadas imediatamente. Sessões existentes devem ser invalidadas no servidor.
3. Requisitos funcionais
Cada requisito referencia as regras de negócio que implementa. Os critérios são verificáveis por testes automatizados ou evidência manual reproduzível.
3.1 Usuários e papéis
RF-01 — Reconhecer a capacidade de solicitante
Descrição: permitir que todo usuário ativo abra e acompanhe seus próprios chamados, independentemente de papéis adicionais.
Regras: RN-01, RN-07.
Critérios de aceitação:
- Dado um usuário ativo sem os papéis Técnico e Administrador, quando acessar a abertura, então poderá criar chamado.
- Dado um usuário inativo, quando tentar abrir ou consultar chamado autenticado, então o acesso será recusado.
RF-02 — Aplicar papéis independentes
Descrição: reconhecer Técnico e Administrador como papéis independentes e permitir que coexistam.
Regras: RN-01.
Critérios de aceitação:
- Dado um usuário com papel Técnico, então terá capacidades técnicas, respeitadas as restrições contextuais de solicitante.
- Dado um usuário com papel Administrador, então terá capacidades administrativas.
- Dado um usuário com ambos os papéis, então terá as capacidades dos dois papéis, respeitadas as restrições contextuais de solicitante.
RF-03 — Restringir a administração de papéis
Descrição: permitir que somente Administradores ativos atribuam ou removam papéis válidos.
Regras: RN-01, RN-03, RN-20, RN-25.
Critérios de aceitação:
- Dado um usuário sem papel Administrador, quando tentar alterar papéis, então o backend recusará.
- Dado um Administrador ativo, quando atribuir ou remover papel válido, então a alteração será persistida e auditada.
- Dado o último Administrador ativo, quando tentar remover seu papel Administrador, então a operação será recusada.
3.2 Autenticação
RF-04 — Autenticar por e-mail e senha
Descrição: autenticar usuários ativos por e-mail e senha válidos.
Regras: RN-02, RN-29.
Critérios de aceitação:
- Dado usuário ativo com credenciais corretas, quando enviar login, então uma sessão autenticada será criada.
- Dado usuário inativo ou credenciais incorretas, quando enviar login, então a autenticação será recusada sem revelar qual dado estava incorreto.
RF-05 — Exigir troca de credencial temporária
Descrição: restringir usuários com credencial temporária à troca de senha e ao encerramento da sessão.
Regras: RN-05.
Critérios de aceitação:
- Dado usuário com troca obrigatória pendente, quando tentar acessar funcionalidade comum, então a operação será bloqueada.
- Dado esse usuário, quando trocar a senha com sucesso, então a restrição será removida.
- Dado uma redefinição administrativa, então as sessões anteriores serão revogadas.
3.3 Gerenciamento de usuários
RF-06 — Criar contas
Descrição: permitir que Administradores criem contas com nome, e-mail e credencial inicial.
Regras: RN-02.
Critérios de aceitação:
- Dado Administrador ativo e e-mail não utilizado, quando cadastrar a conta, então ela será criada.
- Dado e-mail já cadastrado, quando tentar criar outra conta, então a operação será recusada.
- Dado usuário sem papel Administrador, quando tentar criar conta, então a operação será recusada.
RF-07 — Desativar e reativar contas
Descrição: permitir desativação e reativação sem excluir registros ou restaurar papéis removidos.
Regras: RN-03, RN-04, RN-19, RN-20, RN-29.
Critérios de aceitação:
- Dado usuário desativado, quando Administrador o reativar, então a conta ficará ativa sem recuperar papéis removidos.
- Dado último Administrador ativo, quando tentar desativá-lo ou remover seu papel, então a operação será recusada.
- Dado usuário autenticado cuja conta foi desativada, quando fizer nova requisição, então a sessão será recusada.
- Dado usuário tentando desativar a própria conta, então a operação será recusada.
RF-08 — Redefinir senha administrativamente
Descrição: permitir que Administrador gere credencial temporária para outro usuário.
Regras: RN-05, RN-25.
Critérios de aceitação:
- Dado Administrador ativo, quando redefinir senha de outro usuário, então será gerada credencial temporária e exigida troca no próximo acesso.
- Dado a redefinição concluída, então a ação será auditada sem armazenar a senha temporária em texto claro.
- Dado usuário tentando redefinir a própria senha por essa função administrativa, então a operação será recusada; a função destina-se à administração de outra conta.
RF-09 — Inicializar o primeiro Administrador
Descrição: disponibilizar procedimento de inicialização executável uma única vez para criar o primeiro Administrador.
Regras: RN-06.
Critérios de aceitação:
- Dado banco sem Administrador, quando o procedimento for executado com configuração válida, então criará a conta inicial com papel Administrador.
- Dado banco que já possui Administrador, quando o procedimento for executado novamente, então não criará outra conta nem substituirá credenciais.
- Dado configuração ausente ou inválida, então o procedimento falhará sem criar conta parcialmente.
- Dado o repositório, então não haverá credenciais iniciais fixas versionadas.
3.4 Gerenciamento de categorias
RF-10 — Gerenciar categorias
Descrição: permitir que Administradores criem, editem e desativem categorias.
Regras: RN-27.
Critérios de aceitação:
- Dado Administrador ativo, quando criar categoria válida, então ela ficará disponível para novos chamados.
- Dado categoria utilizada, quando desativá-la, então deixará de estar disponível para novos chamados e continuará associada aos chamados existentes.
- Dado chamado existente, quando o nome da categoria for alterado, então o chamado continuará exibindo o nome registrado na abertura.
- Dado usuário sem papel Administrador, quando tentar gerenciar categoria, então a operação será recusada.
3.5 Abertura e consulta de chamados
RF-11 — Abrir chamado
Descrição: permitir que usuários ativos criem chamados com título, descrição, categoria ativa e prioridade percebida.
Regras: RN-07, RN-08.
Critérios de aceitação:
- Dado usuário ativo e categoria ativa, quando enviar campos obrigatórios válidos, então o sistema criará chamado Aberto, sem responsável, com prioridade oficial igual à percebida.
- Dado campo obrigatório ausente ou inválido, então a criação será recusada e os campos inválidos serão indicados.
- Dado categoria inativa, quando tentar utilizá-la em novo chamado, então a operação será recusada.
RF-12 — Consultar chamados conforme autorização
Descrição: exibir chamados próprios ao solicitante e permitir que Técnicos e Administradores consultem todos os chamados.
Regras: RN-01, RN-23, RN-26.
Critérios de aceitação:
- Dado solicitante comum, quando listar chamados, então verá apenas os que abriu.
- Dado Técnico ou Administrador ativo que não seja solicitante do chamado, quando listar chamados, então poderá consultar todos.
- Dado usuário que seja solicitante de um chamado, quando visualizar esse chamado, então não verá comentários internos, mesmo que possua outros papéis.
RF-13 — Abrir chamado relacionado
Descrição: permitir iniciar novo chamado a partir de chamado Fechado, mantendo referência ao anterior.
Regras: RN-18.
Critérios de aceitação:
- Dado chamado Fechado, quando solicitante escolher abrir chamado relacionado e preencher campos obrigatórios, então novo chamado será criado com referência ao anterior.
- Dado chamado não Fechado, quando tentar usar essa ação, então será recusada.
- Dado tentativa de relacionar um chamado a si mesmo, então será recusada.
RF-14 — Exibir acompanhamento sem notificações
Descrição: exibir status, última atividade e prazo de contestação quando o chamado estiver Resolvido.
Regras: RN-26.
Critérios de aceitação:
- Dado solicitante com chamados, quando abrir sua lista, então verá status e data/hora da última atividade.
- Dado chamado Resolvido, quando solicitante visualizar lista ou detalhe, então verá data-limite de contestação.
- Dado chamado Fechado, então o detalhe indicará que o chamado é terminal e poderá oferecer a ação de abrir chamado relacionado.
3.6 Prioridades
RF-15 — Alterar prioridade oficial com autorização
Descrição: permitir alteração da prioridade oficial apenas aos atores autorizados e exigir justificativa.
Regras: RN-08, RN-09, RN-12, RN-24.
Critérios de aceitação:
- Dado chamado Aberto, quando Técnico ativo que não seja solicitante alterar prioridade com justificativa, então a alteração será registrada.
- Dado chamado Aberto, quando solicitante ou Administrador sem papel Técnico tentar alterar prioridade, então a operação será recusada.
- Dado chamado Em atendimento ou Aguardando usuário, quando responsável ativo e não solicitante alterar prioridade com justificativa, então a alteração será registrada.
- Dado chamado atribuído, quando outro Técnico que não seja responsável tentar alterar prioridade, então a operação será recusada, mesmo que possua papel Técnico.
- Dado chamado Resolvido ou Fechado, quando qualquer ator tentar alterar prioridade, então a operação será recusada.
- Dado justificativa ausente ou em branco, então a alteração será recusada.
- Dado alteração válida, então o histórico registrará valor anterior, novo valor, autor, instante e justificativa.
RF-16 — Ordenar fila
Descrição: ordenar chamados Abertos por prioridade oficial Alta, Média e Baixa; em empate, pelo mais antigo.
Regras: RN-10.
Critérios de aceitação:
- Dado chamados Abertos com prioridades diferentes, quando fila for exibida, então Alta precederá Média e Baixa.
- Dado dois chamados com mesma prioridade, então o mais antigo aparecerá primeiro.
3.7 Distribuição e atendimento
RF-17 — Assumir chamado
Descrição: permitir que Técnico ativo assuma chamado Aberto, desde que não seja seu solicitante.
Regras: RN-11, RN-12.
Critérios de aceitação:
- Dado chamado Aberto e Técnico ativo elegível, quando assumir, então passará a Em atendimento e o Técnico será responsável.
- Dado dois Técnicos tentando assumir simultaneamente, então apenas uma operação será concluída.
- Dado Técnico que seja solicitante, quando tentar assumir, então será recusado.
RF-18 — Atribuir e reatribuir chamado
Descrição: permitir que Administradores atribuam ou reatribuam chamados a Técnicos ativos elegíveis.
Regras: RN-11, RN-12, RN-19, RN-21.
Critérios de aceitação:
- Dado Administrador ativo, quando atribuir chamado a Técnico ativo que não seja solicitante, então atribuição será registrada.
- Dado destino inativo, sem papel Técnico ou que seja solicitante do chamado, então atribuição será recusada.
- Dado Administrador que também seja solicitante, quando atribuir a outro Técnico elegível, então poderá realizar a ação administrativa; não poderá atribuir a si mesmo.
- Dado reatribuição em massa com um chamado inválido, então toda a operação será revertida e o sistema identificará o chamado inválido.
RF-19 — Devolver chamado à fila
Descrição: permitir que responsável devolva chamado ativo à fila mediante justificativa.
Regras: RN-13, RN-24.
Critérios de aceitação:
- Dado chamado Em atendimento ou Aguardando usuário, quando responsável devolver com motivo, então status será Aberto, responsável ficará vazio e prioridade oficial será mantida.
- Dado justificativa ausente, então a operação será recusada.
- Dado Técnico que não seja responsável, então a operação será recusada.
RF-20 — Devolver ou reatribuir chamados durante desativação
Descrição: oferecer ao Administrador reatribuição em massa ou devolução em massa à fila antes de desativar Técnico ou remover seu papel.
Regras: RN-19, RN-21, RN-25.
Critérios de aceitação:
- Dado Técnico com chamados ativos, quando Administrador escolher reatribuir, então todos serão transferidos em uma única operação válida.
- Dado Técnico com chamados ativos, quando Administrador escolher devolver à fila e informar motivo, então todos passarão para Aberto sem responsável.
- Dado falha em qualquer etapa, então nenhuma alteração da operação em massa será confirmada.
- Dado chamados Resolvidos ou Fechados atribuídos ao Técnico, então não bloquearão a desativação.
- Dado destino que seja solicitante de qualquer chamado afetado, então a reatribuição em massa inteira será recusada e identificará o chamado inválido.
RF-21 — Exibir carga de trabalho
Descrição: exibir contagens simples de chamados por Técnico, distinguindo chamados ativos e Resolvidos.
Regras: RN-10, RN-11, RN-22.
Critérios de aceitação:
- Dado Técnico, quando painel for consultado, então mostrará separadamente Em atendimento, Aguardando usuário e Resolvido.
- Dado chamado Fechado, então não será contado como ativo.
- Dado chamado Aberto, então será contado na fila geral, não como carga atribuída a Técnico.
3.8 Comentários e histórico
RF-22 — Registrar comentários públicos e internos
Descrição: permitir comentários públicos e internos conforme permissões.
Regras: RN-23, RN-24.
Critérios de aceitação:
- Dado usuário autorizado, quando criar comentário público, então ficará visível ao solicitante.
- Dado Técnico que não seja solicitante, quando criar comentário interno, então ficará visível apenas a atores internos autorizados.
- Dado Administrador sem papel Técnico, quando tentar criar comentário interno, então será recusado.
- Dado solicitante, quando consultar chamado ou endpoint de comentários, então comentários internos não serão retornados.
- Dado solicitante que também possua Técnico ou Administrador, então continuará sem acesso aos comentários internos daquele chamado.
RF-23 — Enviar informações solicitadas
Descrição: oferecer ação explícita que registre resposta pública do solicitante e retorne chamado de Aguardando usuário para Em atendimento.
Regras: RN-14, RN-23, RN-24.
Critérios de aceitação:
- Dado chamado Aguardando usuário, quando solicitante enviar informações, então comentário público será registrado e status mudará para Em atendimento na mesma transação.
- Dado chamado em outro estado, quando tentar executar a ação, então será recusada.
- Dado falha ao registrar comentário ou alterar status, então nenhuma das duas alterações será confirmada.
- Dado usuário que não seja o solicitante, quando tentar executar a ação, então será recusada.
RF-24 — Consultar histórico conforme visibilidade
Descrição: apresentar histórico cronológico e filtrar eventos internos para solicitantes.
Regras: RN-23, RN-24, RN-26.
Critérios de aceitação:
- Dado solicitante, quando consultar histórico, então verá eventos públicos e comentários públicos.
- Dado Técnico ou Administrador que não seja solicitante, quando consultar histórico, então poderá ver comentários internos.
- Dado qualquer usuário, quando tentar editar ou excluir evento do histórico pela aplicação, então será recusado.
- Dado solicitante, quando consultar diretamente a API, então a resposta não conterá comentários ou metadados internos.
3.9 Resolução, contestação e fechamento
RF-25 — Resolver chamado
Descrição: permitir que Técnico responsável resolva chamado em atendimento ou aguardando usuário.
Regras: RN-15, RN-16, RN-24.
Critérios de aceitação:
- Dado chamado ativo e seu responsável, quando registrar solução, então status será Resolvido, instante da resolução será registrado e data-limite será resolução + 336 horas.
- Dado Técnico que não seja responsável ou seja solicitante, quando tentar resolver, então será recusado.
- Dado Administrador sem papel Técnico, quando tentar resolver, então será recusado.
RF-26 — Contestar resolução
Descrição: permitir que solicitante conteste chamado Resolvido antes do vencimento, com justificativa obrigatória.
Regras: RN-17, RN-22, RN-24.
Critérios de aceitação:
- Dado chamado Resolvido e instante atual menor que data-limite, quando solicitante contestar com motivo, então contestação será registrada.
- Dado Técnico anterior ainda ativo e com papel Técnico, então chamado voltará para Em atendimento com o mesmo responsável.
- Dado Técnico anterior inativo ou sem papel Técnico, então chamado voltará para Aberto, sem responsável.
- Dado instante atual maior ou igual à data-limite, quando solicitante tentar contestar, então operação será recusada.
- Dado motivo ausente ou em branco, então contestação será recusada.
RF-27 — Fechar chamados vencidos
Descrição: fechar automaticamente chamados Resolvidos cujo prazo tenha vencido.
Regras: RN-16, RN-18, RN-24.
Critérios de aceitação:
- Dado chamado Resolvido cuja data-limite seja menor ou igual ao instante atual, quando processo agendado executar, então passará para Fechado.
- Dado chamado contestado antes do fechamento, quando processo executar, então não será fechado.
- Dado execução duplicada, então haverá no máximo um fechamento e um evento correspondente.
- Dado indisponibilidade temporária, quando processo voltar, então localizará e processará chamados vencidos ainda Resolvidos.
- Dado contestação e fechamento concorrentes, então apenas uma transição válida será confirmada.
3.10 Auditoria administrativa
RF-28 — Registrar operações administrativas
Descrição: registrar ações administrativas em auditoria separada do histórico dos chamados.
Regras: RN-25.
Critérios de aceitação:
- Dado criação, edição, desativação ou reativação de usuário; mudança de papel; redefinição de senha; criação, edição ou desativação de categoria; ou operação em massa, quando ocorrer, então haverá evento administrativo com ator, ação, alvo, instante e metadados pertinentes.
- Dado operação em massa, então um evento administrativo identificará a operação geral e eventos individuais dos chamados estarão nos históricos correspondentes.
- Dado evento de auditoria, quando alguém tentar alterá-lo ou excluí-lo pela aplicação, então será recusado.
- Dado evento iniciado pelo procedimento de bootstrap, então o ator poderá ser identificado como Sistema, sem criar usuário fictício.
4. Requisitos não funcionais
- RNF-01 — Autorização: toda autorização será validada no backend em cada operação.
- RNF-02 — Desativação imediata: novas requisições de conta desativada serão recusadas imediatamente; sessões existentes serão invalidadas no servidor.
- RNF-03 — Senhas: senhas serão armazenadas com algoritmo adaptativo apropriado, nunca em texto claro ou criptografia reversível.
- RNF-04 — Sessões: sessões serão mantidas no servidor, com expiração por inatividade e absoluta, cookie protegido e invalidação server-side.
- RNF-05 — Concorrência: assumir, atribuir, reatribuir, desativar usuários, remover papéis e processar fechamento serão operações transacionais com validação do estado no momento da gravação.
- RNF-06 — Integridade: chaves estrangeiras, restrições únicas e validações de domínio protegerão a integridade dos dados.
- RNF-07 — Histórico: histórico e auditoria serão append-only pelo fluxo normal da aplicação.
- RNF-08 — Tempo: timestamps serão armazenados em UTC; a interface exibirá horários no fuso local. O prazo será calculado como 336 horas exatas.
- RNF-09 — Tarefa agendada: fechamento automático idempotente, recuperável após indisponibilidade e protegido contra corrida com contestação.
- RNF-10 — Validação: entradas serão validadas no backend antes de alteração persistente.
- RNF-11 — Banco: consultas parametrizadas; não concatenar dados externos em SQL.
- RNF-12 — Segredos: senhas, credenciais temporárias, tokens e segredos não serão registrados em logs nem versionados.
- RNF-13 — Transporte: tráfego autenticado usará HTTPS em produção.
- RNF-14 — Proteção de sessão: cookies HttpOnly, Secure em HTTPS, SameSite adequado e proteção CSRF para operações mutáveis.
- RNF-15 — Limitação de tentativas: login terá limitação de tentativas e resposta genérica para falhas.
- RNF-16 — Acompanhamento: listas e detalhes apresentarão status, última atividade e prazo de contestação quando aplicável, substituindo notificações fora do MVP.
5. Transições de estado
Estado atual	Estado seguinte	Ator	Condições
Aberto	Em atendimento	Técnico	Assume; ativo, com papel Técnico e diferente do solicitante.
Aberto	Em atendimento	Administrador	Atribui a Técnico ativo elegível; pode atribuir a outro Técnico mesmo se for solicitante.
Em atendimento	Em atendimento	Administrador	Reatribui a Técnico ativo elegível; registra histórico.
Aguardando usuário	Aguardando usuário	Administrador	Pode reatribuir mantendo estado, desde que destino elegível.
Em atendimento	Aguardando usuário	Responsável	Solicita informações ao solicitante.
Aguardando usuário	Em atendimento	Solicitante	Ação Enviar informações; comentário e transição atômicos.
Em atendimento	Aberto	Responsável	Devolve à fila com justificativa.
Aguardando usuário	Aberto	Responsável	Devolve à fila com justificativa.
Em atendimento / Aguardando usuário	Aberto	Administrador	Devolução em massa durante desativação, com motivo.
Em atendimento	Resolvido	Responsável	Registra solução e prazo de 336 horas.
Aguardando usuário	Resolvido	Responsável	Pode resolver sem resposta; registra prazo de 336 horas.
Resolvido	Em atendimento	Solicitante	Contesta dentro do prazo; Técnico anterior ainda elegível.
Resolvido	Aberto	Solicitante	Contesta dentro do prazo; Técnico anterior não elegível.
Resolvido	Fechado	Sistema	Instante atual maior ou igual à data-limite.


Estado Fechado: terminal. Não há transição de saída. Um novo chamado pode referenciar o chamado Fechado anterior.
6. Matriz de permissões
Ação	Solicitante comum	Técnico	Administrador	Técnico + Administrador
Abrir chamado	Sim	Sim	Sim	Sim
Ver próprios chamados	Sim	Sim	Sim	Sim
Ver todos os chamados	Não	Sim	Sim	Sim
Ver comentários internos de chamado alheio	Não	Sim	Sim	Sim
Ver comentários internos do próprio chamado	Não	Não	Não	Não
Criar comentário público	Sim	Sim	Sim	Sim
Criar comentário interno	Não	Sim, se não solicitante	Não	Sim, se não solicitante
Assumir chamado Aberto	Não	Cond.	Não	Cond.
Alterar prioridade em Aberto	Não	Cond.	Não	Cond.
Alterar prioridade atribuído	Não	Só responsável	Não	Só responsável, se Técnico
Resolver/devolver chamado	Não	Só responsável	Não	Só responsável, se Técnico
Atribuir/reatribuir a outro Técnico	Não	Não	Sim	Sim
Gerenciar usuários e papéis	Não	Não	Sim	Sim
Gerenciar categorias	Não	Não	Sim	Sim
Consultar auditoria administrativa	Não	Não	Sim	Sim


Condições:
- Em qualquer ação técnica sobre um chamado, se o usuário for seu solicitante, ele não pode executar a ação.
- A condição de solicitante não impede um Administrador de realizar a ação administrativa de atribuir o chamado a outro Técnico elegível.
- Administrador sem papel Técnico não executa ações técnicas.
- Atribuição exige Técnico ativo e diferente do solicitante.
- Comentários internos nunca são retornados ao solicitante, inclusive por endpoints diretos da API.
7. Critérios de conclusão do MVP
O MVP será considerado concluído quando:
1. RF-01 a RF-28 estiverem implementados e tiverem evidência de teste.
2. Todas as transições permitidas e proibidas forem verificadas.
3. A matriz de permissões estiver coberta por testes de autorização.
4. Operações concorrentes e em massa preservarem invariantes e forem atômicas.
5. A tarefa de fechamento automático funcionar após atraso, duplicidade e reinício.
6. Histórico e auditoria não puderem ser alterados pelo fluxo normal da aplicação.
7. Não houver credenciais, senhas, tokens ou segredos no repositório.
8. O bootstrap do primeiro Administrador estiver documentado e testado.
9. O projeto puder ser instalado e executado a partir do README, com configuração de ambiente de exemplo.
10. Limitações conhecidas e funcionalidades fora do MVP estiverem documentadas.
8. Limitações conhecidas
- Sem notificações, o solicitante precisa acessar o sistema para verificar atualizações.
- Sem SLA ou envelhecimento de prioridade, chamados Baixos podem aguardar por períodos longos se houver fluxo contínuo de prioridades superiores.
- Sem prazo em Aguardando usuário, chamados podem permanecer nesse estado indefinidamente até resposta ou ação do Técnico.
- Se houver apenas um Técnico e ele for solicitante de um chamado, outro Técnico será necessário para atendê-lo.
- Sem e-mail, redefinição de senha depende de intervenção administrativa.
- O fechamento automático pode ocorrer instantes depois do prazo, conforme a frequência do processo agendado; a contestação será recusada a partir do instante exato da data-limite.
9. Referências
- OWASP Password Storage Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- OWASP Session Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- OWASP Authorization Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- Cucumber — Gherkin Reference: https://cucumber.io/docs/gherkin/reference/
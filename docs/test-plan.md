HelpDesk — Plano de Testes do MVP
Versão: 1.1
Objetivo: demonstrar que os requisitos funcionais, regras de negócio, permissões e invariantes são respeitados.
Documentos relacionados: requirements.md e architecture.md
1. Estratégia
Adotar três níveis:
1. Testes unitários: regras puras e serviços de domínio, sem HTTP e sem banco quando possível.
2. Testes de integração: API, autorização, transações, persistência e histórico usando banco de testes isolado.
3. Testes ponta a ponta (E2E): fluxos principais no navegador, cobrindo integração entre frontend e backend.
Não considerar a aplicação testada apenas porque caminhos felizes funcionam. Para cada ação protegida, testar também ator não autorizado, estado inválido, dados inválidos e acesso direto à API.
1.1 Rastreabilidade
- Cada teste deve referenciar pelo menos um RF ou RN.
- Testes de autorização devem indicar ator, recurso, estado e resultado esperado.
- Testes de concorrência devem registrar o cenário simultâneo e a invariante protegida.
- Os itens abaixo são cenários planejados; marcar como concluídos somente após implementação e execução.
2. Ambiente de testes
- Criar banco exclusivo para HelpDesk de testes, separado de qualquer banco de outros projetos.
- Aplicar migrations desde banco vazio.
- Usar dados fictícios e reinicializáveis.
- Não apontar testes para banco de produção ou banco de outro projeto.
- Controlar relógio nos testes de prazo, evitando depender do horário real.
- Executar testes de integração com transações e concorrência reais quando necessário.
- Nunca armazenar credenciais reais nos fixtures.
- Preparar usuários de teste: solicitante comum, Técnico, Administrador, Técnico + Administrador, usuário inativo, último Administrador.
- Preparar categorias ativas/inativas e chamados em todos os estados.
- Garantir limpeza de dados entre cenários sem apagar dados de outros projetos.
3. Testes unitários de domínio
3.1 Prioridade e fila — RF-11, RF-15, RF-16
- [ ] Prioridade oficial nasce igual à percebida.
- [ ] Prioridade percebida não muda depois da abertura.
- [ ] Ordenação: Alta antes de Média antes de Baixa.
- [ ] Empate de prioridade: chamado mais antigo primeiro.
- [ ] Alteração de prioridade exige justificativa não vazia.
- [ ] Chamado Resolvido ou Fechado não permite alteração.
- [ ] Em Aberto, Técnico ativo não solicitante pode alterar.
- [ ] Em Aberto, solicitante não pode alterar, mesmo possuindo papel Técnico.
- [ ] Em chamado atribuído, somente responsável elegível pode alterar.
- [ ] Técnico não responsável não altera prioridade de chamado atribuído.
- [ ] Administrador sem papel Técnico não altera prioridade.
- [ ] Prioridade Baixa não recebe aumento automático por tempo.
3.2 Regras de elegibilidade — RF-17 a RF-20, RF-25
- [ ] Usuário ativo com papel Técnico pode ser responsável.
- [ ] Usuário inativo não pode assumir nem receber atribuição.
- [ ] Usuário sem papel Técnico não pode ser responsável.
- [ ] Solicitante não pode ser responsável pelo próprio chamado.
- [ ] Técnico que também é solicitante não executa ações técnicas nesse chamado.
- [ ] Administrador sem papel Técnico não executa ações técnicas.
- [ ] Administrador solicitante pode atribuir a outro Técnico elegível, mas não a si mesmo.
- [ ] Responsável pode devolver chamado ativo com justificativa.
- [ ] Técnico não responsável não pode devolver ou resolver.
- [ ] Chamado Aberto não possui responsável.
- [ ] Chamados Em atendimento e Aguardando usuário possuem responsável elegível.
3.3 Prazos — RF-25 a RF-27
- [ ] Data-limite é exatamente resolução + 336 horas.
- [ ] Um instante anterior ao limite ainda permite contestação.
- [ ] No instante exato do limite, contestação é recusada.
- [ ] Após o limite, contestação é recusada.
- [ ] Nova resolução após contestação cria novo prazo.
- [ ] Chamado Resolvido não é contado como ativo.
- [ ] Chamado Fechado é terminal.
- [ ] Fechamento não ocorre antes da data-limite.
3.4 Relacionamento de chamados — RF-13
- [ ] Chamado Fechado pode ser referenciado por novo chamado.
- [ ] Chamado não Fechado não pode ser origem da ação de chamado relacionado.
- [ ] Chamado não pode relacionar-se a si mesmo.
- [ ] A relação aponta para chamado anterior e não forma ciclo.
- [ ] Novo chamado relacionado nasce Aberto e sem responsável.
4. Testes de integração da API
4.1 Autenticação e contas — RF-04 a RF-09
- [ ] Login válido cria sessão.
- [ ] Senha incorreta falha com mensagem genérica.
- [ ] Usuário inativo não autentica.
- [ ] Sessão de usuário desativado é recusada em requisição subsequente.
- [ ] Redefinição administrativa exige troca no próximo acesso.
- [ ] Usuário com troca obrigatória não acessa endpoints comuns.
- [ ] Usuário troca credencial temporária e passa a acessar funcionalidades permitidas.
- [ ] Reativação não restaura papéis antigos.
- [ ] E-mail duplicado é recusado.
- [ ] Usuário comum não cria contas nem altera papéis.
- [ ] Administrador pode criar conta e atribuir papel válido.
- [ ] Administrador não pode redefinir a própria senha pela função de redefinição de outra conta.
- [ ] Credencial temporária não aparece em logs ou auditoria.
- [ ] Bootstrap cria o primeiro Administrador em banco vazio.
- [ ] Bootstrap falha com segurança se configuração estiver ausente/inválida.
- [ ] Bootstrap repetido não cria nem substitui Administrador existente.
4.2 Último Administrador — RF-03, RF-07
- [ ] Não é possível desativar o último Administrador ativo.
- [ ] Não é possível remover o papel Administrador do último Administrador ativo.
- [ ] Não é possível desativar a própria conta.
- [ ] Duas tentativas concorrentes de remover/desativar Administradores não deixam sistema sem Administrador ativo.
- [ ] Administrador pode ser desativado quando existe outro Administrador ativo e demais regras são atendidas.
- [ ] Reativar Administrador sem papel não restaura automaticamente o papel.
4.3 Categorias — RF-10
- [ ] Administrador cria categoria válida.
- [ ] Usuário sem papel Administrador não cria categoria.
- [ ] Administrador edita nome e descrição.
- [ ] Administrador desativa categoria.
- [ ] Categoria inativa não pode ser escolhida em novo chamado.
- [ ] Categoria utilizada não é excluída fisicamente pelo fluxo normal.
- [ ] Chamados antigos preservam nome de categoria da abertura mesmo após renomeação.
- [ ] Ações de criação, edição e desativação geram auditoria.
4.4 Chamados — RF-11 a RF-14
- [ ] Solicitante cria chamado com campos obrigatórios.
- [ ] Campo obrigatório ausente ou inválido é recusado.
- [ ] Novo chamado nasce Aberto, sem responsável.
- [ ] Prioridade oficial nasce igual à percebida.
- [ ] Solicitante comum vê somente os próprios chamados.
- [ ] Técnico e Administrador ativos veem todos os chamados.
- [ ] Usuário inativo não consulta chamados.
- [ ] Chamado Fechado pode originar chamado relacionado.
- [ ] Chamado não Fechado não pode ser usado como origem.
- [ ] Relação consigo mesmo é recusada.
- [ ] Lista do solicitante exibe status e última atividade.
- [ ] Chamado Resolvido exibe prazo de contestação.
- [ ] Chamado Fechado indica terminalidade e oferece fluxo para abrir relacionado.
4.5 Atribuição e concorrência — RF-17, RF-18
- [ ] Técnico elegível assume chamado Aberto.
- [ ] Técnico solicitante não consegue assumir o próprio chamado.
- [ ] Técnico inativo não assume.
- [ ] Administrador atribui a Técnico elegível.
- [ ] Administrador não atribui a si mesmo quando é solicitante do chamado.
- [ ] Administrador solicitante pode atribuir a outro Técnico elegível.
- [ ] Dois Técnicos assumindo o mesmo chamado simultaneamente: exatamente um vence.
- [ ] Reatribuição registra responsável anterior e novo.
- [ ] Destino inativo, sem papel Técnico ou solicitante é recusado.
- [ ] Reatribuição em massa com destino inválido falha integralmente.
- [ ] Erro da operação em massa identifica chamado inválido e motivo.
- [ ] Validação de elegibilidade e gravação não possuem janela de corrida.
4.6 Desativação de Técnico — RF-07, RF-20
- [ ] Chamados Em atendimento bloqueiam desativação sem tratamento.
- [ ] Chamados Aguardando usuário bloqueiam desativação sem tratamento.
- [ ] Chamados Resolvidos não bloqueiam desativação.
- [ ] Chamados Fechados não bloqueiam desativação.
- [ ] Reatribuição em massa altera todos os chamados e registra histórico individual.
- [ ] Devolução em massa altera todos para Aberto, remove responsável e registra motivo.
- [ ] Falha durante operação em massa faz rollback de chamados, usuário, sessões, histórico e auditoria.
- [ ] Remover papel Técnico aplica mesma regra de chamados ativos.
- [ ] Destino solicitante de qualquer chamado afetado invalida a reatribuição em massa inteira.
- [ ] Duas operações concorrentes não deixam chamado ativo atribuído a usuário inativo ou sem papel Técnico.
- [ ] Desativação da conta revoga todas as sessões existentes.
4.7 Comunicação e visibilidade — RF-22 a RF-24
- [ ] Comentário público aparece para solicitante.
- [ ] Comentário interno não aparece para solicitante.
- [ ] Técnico vê comentários internos de chamados dos quais não é solicitante.
- [ ] Administrador vê comentários internos de chamados dos quais não é solicitante.
- [ ] Usuário solicitante não vê comentários internos mesmo possuindo Técnico e/ou Administrador.
- [ ] Administrador sem Técnico não cria comentário interno.
- [ ] Comentário comum não muda status.
- [ ] Enviar informações grava comentário público e muda Aguardando usuário para Em atendimento atomicamente.
- [ ] Falha parcial em Enviar informações faz rollback.
- [ ] Usuário que não é solicitante não executa Enviar informações em nome do solicitante.
- [ ] API de lista, detalhe, histórico e comentários nunca retorna comentário interno ao solicitante.
- [ ] Tentativa de consultar comentário interno por ID direto é recusada ou filtrada.
4.8 Resolução e fechamento — RF-25 a RF-27
- [ ] Responsável resolve chamado Em atendimento.
- [ ] Responsável resolve chamado Aguardando usuário.
- [ ] Técnico que não é responsável não resolve.
- [ ] Solicitante não resolve.
- [ ] Administrador sem papel Técnico não resolve.
- [ ] Contestação válida retorna ao responsável anterior quando continua elegível.
- [ ] Contestação válida retorna à fila quando Técnico anterior está inativo ou perdeu papel Técnico.
- [ ] Contestação exige motivo não vazio.
- [ ] Contestação no instante exato do limite é recusada.
- [ ] Job fecha apenas chamados Resolvidos vencidos.
- [ ] Job não fecha chamados contestados ou que mudaram de estado.
- [ ] Job repetido não cria eventos duplicados.
- [ ] Job após reinício processa chamados vencidos durante indisponibilidade.
- [ ] Corrida entre contestação e fechamento preserva uma única transição válida.
- [ ] Chamado fechado não pode ser reaberto; deve ser criado novo chamado relacionado.
4.9 Auditoria e histórico — RF-24, RF-28
- [ ] Criação, edição, desativação e reativação de usuário geram auditoria.
- [ ] Mudança de papel é auditada.
- [ ] Redefinição de senha é auditada sem incluir credencial temporária.
- [ ] Criação, edição e desativação de categoria são auditadas.
- [ ] Operação em massa gera um evento administrativo e eventos individuais nos históricos dos chamados.
- [ ] Histórico e auditoria não possuem endpoint normal de edição ou exclusão.
- [ ] Eventos do Sistema não são associados a usuário fictício.
- [ ] Bootstrap registra ator Sistema quando houver registro de auditoria.
- [ ] Correlação da operação em massa permite relacionar auditoria geral e eventos individuais.
5. Testes E2E essenciais
1. Fluxo principal: solicitante abre chamado → Técnico assume → solicita informações → solicitante envia informações → Técnico resolve → chamado permanece Resolvido → job fecha após 336 horas.
2. Contestação: Técnico resolve → solicitante contesta dentro do prazo → chamado retorna ao Técnico elegível ou à fila.
3. Atribuição administrativa: Administrador atribui e depois reatribui chamado, com histórico visível.
4. Desativação por reatribuição: Administrador desativa Técnico com chamados ativos usando reatribuição em massa.
5. Devolução em massa: Administrador devolve chamados à fila com motivo e desativa Técnico.
6. Visibilidade: solicitante não consegue visualizar comentário interno, inclusive quando possui papel Técnico ou Administrador.
7. Senha temporária: Administrador redefine senha → usuário entra → sistema exige troca → usuário passa a acessar o sistema.
8. Chamado relacionado: solicitante abre novo chamado a partir de chamado Fechado e relação fica visível.
9. Categoria: Administrador cria, edita e desativa categoria; categoria inativa deixa de aparecer na abertura de chamados.
10. Bootstrap: primeiro Administrador é criado em ambiente vazio e nova execução não duplica a conta.
6. Critérios de aprovação
O MVP não deve ser considerado pronto se:
- qualquer teste de autorização permitir ação indevida;
- uma operação concorrente quebrar invariante;
- operação em massa puder confirmar parcialmente;
- solicitante visualizar comentário interno por qualquer endpoint;
- usuário desativado continuar autenticado;
- prazo de contestação aceitar ação no instante igual ou posterior ao limite;
- job fechar chamado fora de condição;
- histórico ou auditoria puderem ser alterados pelo fluxo normal;
- não houver cobertura de testes para RF-01 a RF-28;
- migrations não puderem ser aplicadas desde banco de testes vazio.
7. Evidências
Guardar:
- resultado automatizado dos testes;
- casos de teste ligados aos RFs e RNs;
- evidência dos testes E2E principais;
- versão do banco e migrations aplicadas;
- limitações conhecidas e falhas não corrigidas;
- relatório de cobertura de requisitos e cenários críticos.
A cobertura percentual de linhas pode ser acompanhada, mas não substitui a cobertura de regras e cenários críticos.
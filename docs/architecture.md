HelpDesk — Arquitetura e Modelo de Dados do MVP
Versão: 1.1
Status: proposta técnica revisada para validação
Estilo: monólito modular com API REST
Documento-base: requirements.md versão 1.1
Este documento propõe como implementar os requisitos. A stack é recomendada, não uma obrigação imutável. Nenhuma decisão técnica pode enfraquecer as regras de negócio ou os controles de segurança definidos em requirements.md.

1. Decisão arquitetural
Recomenda-se um monólito modular: frontend e backend separados no repositório, um backend de aplicação, um banco relacional e um processo agendado simples. Microserviços, mensageria distribuída e infraestrutura complexa não se justificam no MVP.

Separação de responsabilidades:
1. Apresentação: frontend.
2. Transporte HTTP, autenticação e autorização: API e middlewares.
3. Regras de negócio: serviços de domínio.
4. Persistência: camada de acesso a dados e MariaDB.
5. Tarefas agendadas: fechamento automático de chamados.
As regras de autorização, validação de transições e invariantes pertencem ao backend. Ocultar botões no frontend não é controle de segurança.
2. Stack recomendada
Camada	Tecnologia candidata	Justificativa
Frontend	React + TypeScript + Vite	Reaproveita React conhecido e acrescenta tipagem estática.
Backend	Node.js LTS + TypeScript + Express 5	Aproveita experiência anterior com Node/Express.
Banco	MariaDB	Relacional, adequado a chaves estrangeiras, transações e histórico.
ORM/migrations	Prisma ORM	Acesso tipado e migrations; versão e adapter devem ser confirmados antes da instalação.
Validação	Zod	Validação de payloads e configuração no backend.
Senhas	Argon2id	Hash adaptativo para armazenamento de senhas.
Sessões	Sessões server-side persistidas no banco	Permite revogação centralizada e desativação imediata.
Testes unitários	Vitest	Testes de regras e serviços.
Testes HTTP	Supertest + Vitest	Testar API, autorização e persistência.
E2E	Playwright	Testar fluxos completos no navegador.


2.1 Compatibilidade e versões
- Usar uma versão LTS de Node.js suportada no momento da implementação.
- Confirmar a versão instalada do MariaDB e a compatibilidade com a versão do Prisma escolhida.
- Se for adotado Prisma 7, seguir a documentação específica dessa versão, incluindo a configuração de driver adapter quando exigida.
- Não copiar tutoriais de Prisma 6 sem verificar diferenças.
- Não adotar release candidate ou versão prévia para o MVP.
- Registrar versões exatas no package-lock.json e no README.
- Criar banco exclusivo para HelpDesk; não reutilizar bancos de outros projetos.
Referências oficiais para validação antes da instalação:
- Prisma ORM: https://www.prisma.io/docs/orm
- Prisma — bancos MySQL/MariaDB: https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/mysql
- Prisma Quickstart: https://www.prisma.io/docs/v7/prisma-orm/quickstart/mysql
- React + TypeScript: https://react.dev/learn/typescript
- Vite: https://vite.dev/guide/
- Vitest: https://vitest.dev/guide/
- Playwright: https://playwright.dev/docs/intro
3. Organização sugerida do repositório
HelpDesk/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── src/
│   │   ├── config/
│   │   ├── middlewares/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── categories/
│   │   │   ├── tickets/
│   │   │   └── audit/
│   │   ├── jobs/
│   │   ├── shared/
│   │   └── server.ts
│   └── tests/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── tickets/
│   │   │   ├── users/
│   │   │   └── categories/
│   │   └── lib/
│   └── tests/
├── database/
├── docs/
│   ├── requirements.md
│   ├── architecture.md
│   └── test-plan.md
├── .env.example
├── .gitignore
└── README.md
Não é necessário criar todos os diretórios antecipadamente. A estrutura pode surgir conforme os módulos forem implementados.
4. Modelo Entidade-Relacionamento (DER)
4.1 Diagrama proposto
```mermaid
erDiagram
    USERS ||--o{ USER_ROLES : possui
    ROLES ||--o{ USER_ROLES : define
    USERS ||--o{ TICKETS : solicita
    USERS o|--o{ TICKETS : responsavel
    CATEGORIES ||--o{ TICKETS : classifica
    TICKETS ||--o{ TICKET_HISTORY : registra
    USERS o|--o{ TICKET_HISTORY : autor
    TICKETS o|--o{ TICKETS : relacionado
    USERS ||--o{ SESSIONS : autentica
    USERS o|--o{ ADMIN_AUDIT_EVENTS : ator
    USERS o|--o{ ADMIN_AUDIT_EVENTS : alvo_usuario
    CATEGORIES o|--o{ ADMIN_AUDIT_EVENTS : alvo_categoria

    USERS {
        bigint id PK
        varchar name
        varchar email UK
        varchar password_hash
        boolean is_active
        boolean must_change_password
        datetime created_at
        datetime updated_at
    }
    ROLES {
        int id PK
        varchar code UK
        varchar name
    }
    USER_ROLES {
        bigint user_id PK,FK
        int role_id PK,FK
        bigint assigned_by_user_id FK
        datetime assigned_at
    }
    CATEGORIES {
        bigint id PK
        varchar name
        text description
        boolean is_active
        bigint created_by_user_id FK
        datetime created_at
        datetime updated_at
    }
    TICKETS {
        bigint id PK
        bigint requester_id FK
        bigint category_id FK
        varchar category_name_snapshot
        bigint assigned_technician_id FK
        bigint related_ticket_id FK
        varchar title
        text description
        varchar perceived_priority
        varchar official_priority
        varchar status
        datetime created_at
        datetime updated_at
        datetime resolved_at
        datetime contest_deadline
        datetime closed_at
    }
    TICKET_HISTORY {
        bigint id PK
        bigint ticket_id FK
        bigint actor_user_id FK
        varchar actor_type
        varchar event_type
        varchar visibility
        text body
        json metadata
        datetime created_at
        uuid correlation_id
    }
    ADMIN_AUDIT_EVENTS {
        bigint id PK
        bigint actor_user_id FK
        varchar actor_type
        bigint target_user_id FK
        bigint target_category_id FK
        varchar action
        text reason
        json metadata
        datetime created_at
        uuid correlation_id
    }
    SESSIONS {
        bigint id PK
        bigint user_id FK
        varchar token_hash UK
        datetime created_at
        datetime last_seen_at
        datetime expires_at
        datetime revoked_at
    }
```
4.2 Entidades e responsabilidades
USERS
- Identidade, e-mail único, hash de senha, estado da conta e indicador de troca obrigatória.
- Não armazena papel diretamente.
- Usuários não são excluídos fisicamente pelo fluxo normal.
ROLES
- Catálogo fixo com os códigos TECHNICIAN e ADMIN.
- Não existe interface para criar papéis dinâmicos.
USER_ROLES
- Relação N:N entre usuários e papéis.
- Chave primária composta (user_id, role_id).
- assigned_by_user_id e assigned_at registram quem atribuiu o papel e quando.
- A auditoria administrativa registra também o evento da mudança.
CATEGORIES
- Nome, descrição e estado ativo/inativo.
- Categoria inativa não pode ser selecionada em novos chamados.
- Categoria utilizada não é excluída.
- category_name_snapshot em TICKETS preserva o nome no momento da abertura.
TICKETS
- Guarda dados atuais do chamado e sua atribuição.
- requester_id é obrigatório.
- assigned_technician_id é nulo em Aberto; preenchido em Em atendimento, Aguardando usuário, Resolvido e Fechado, preservando o último responsável.
- related_ticket_id é FK autorreferente. A aplicação só permite apontar para chamado anterior Fechado; não permite autorreferência nem ciclos.
- resolved_at e contest_deadline representam o ciclo de resolução atual. Ao contestar, os campos correntes são limpos; o histórico conserva ciclos anteriores.
- closed_at é preenchido pelo job de fechamento.
TICKET_HISTORY
- Tabela append-only para eventos e comentários.
- event_type identifica criação, mudança de estado, atribuição, prioridade, comentário, resolução, contestação e fechamento.
- visibility é PUBLIC ou INTERNAL.
- Comentários são eventos COMMENT; body contém o texto.
- actor_type distingue USER e SYSTEM. actor_user_id é nulo quando actor_type = SYSTEM; não criar usuário fictício para o Sistema.
- metadata guarda dados estruturados: valores anterior/novo, justificativa, responsável anterior/novo e prazo.
- correlation_id correlaciona eventos de uma operação em massa.
ADMIN_AUDIT_EVENTS
- Registra ações administrativas que não pertencem a um chamado.
- actor_type distingue USER e SYSTEM; actor_user_id pode ser nulo somente para ações de bootstrap/sistema.
- target_user_id ou target_category_id identifica o alvo.
- Para ações sem alvo individual (por exemplo, evento global de bootstrap), ambos os alvos podem ser nulos; o tipo de ação e os metadados explicam o evento.
- Quando houver alvo, exatamente um dos dois campos deve ser preenchido. Uma restrição CHECK pode impor: ambos nulos ou exatamente um preenchido.
- Não usar um único target_id polimórfico, pois isso elimina a integridade referencial.
- Operação em massa gera um evento administrativo geral e um evento de histórico por chamado afetado, unidos por correlation_id.
SESSIONS
- Sessões mantidas no servidor e associadas a usuário.
- Armazena hash do token de sessão, nunca o token bruto.
- Permite revogar sessões na desativação e redefinição de senha.
4.3 Cardinalidades
- Um usuário pode possuir zero, um ou dois papéis; cada papel pode estar associado a vários usuários.
- Um usuário pode solicitar muitos chamados; cada chamado tem exatamente um solicitante.
- Um Técnico pode ser responsável por muitos chamados; cada chamado tem zero ou um responsável atual.
- Uma categoria pode classificar muitos chamados; cada chamado tem exatamente uma categoria.
- Um chamado possui muitos eventos de histórico; cada evento pertence a um chamado.
- Um usuário pode ser autor de muitos eventos; eventos do Sistema não possuem usuário autor.
- Um chamado pode referenciar no máximo um chamado anterior; um chamado pode ser referenciado por vários chamados posteriores.
- Um usuário pode possuir várias sessões.
- Um evento administrativo pode ter ator usuário ou Sistema e, quando aplicável, um alvo usuário ou categoria.
5. Restrições e invariantes
As regras devem ser garantidas no serviço de domínio e, quando viável, também por restrições do banco.
1. users.email é único.
2. user_roles tem chave primária composta por user_id e role_id.
3. tickets.requester_id nunca é nulo.
4. Chamado OPEN não possui responsável.
5. Chamados IN_PROGRESS e WAITING_USER possuem responsável ativo com papel Técnico.
6. O responsável nunca pode ser o solicitante do mesmo chamado.
7. Chamados RESOLVED e CLOSED preservam o último responsável, que pode posteriormente ser desativado ou perder o papel Técnico.
8. Prioridades aceitam somente LOW, MEDIUM, HIGH.
9. Status aceita somente OPEN, IN_PROGRESS, WAITING_USER, RESOLVED, CLOSED.
10. contest_deadline = resolved_at + 336 horas no ciclo atual de resolução.
11. related_ticket_id não pode apontar para o próprio registro; a aplicação só permite relação com chamado anterior Fechado e impede ciclos.
12. Histórico e auditoria não são editáveis nem removíveis pelos endpoints normais da aplicação.
13. Evento de histórico com actor_type = SYSTEM possui actor_user_id nulo; evento USER possui autor válido.
14. Evento administrativo com alvo preenchido aponta para exatamente um tipo de entidade; evento global pode não ter alvo.
15. A remoção do último Administrador ativo é recusada sob transação e mecanismo comum de lock.
16. Reatribuição em massa valida todos os chamados antes de confirmar qualquer alteração.
17. Toda transição de estado valida ator, estado atual e elegibilidade no backend.
Observação importante: uma FK não consegue, sozinha, garantir que o usuário referenciado está ativo e possui papel Técnico. Essa regra exige validação transacional no serviço de domínio. CHECKs podem proteger combinações simples de campos, mas não substituem validações envolvendo outras tabelas.
6. Concorrência e transações críticas
6.1 Técnico assume chamado
- Executar atualização condicional: alterar somente se status ainda for OPEN e responsável ainda for nulo.
- Inserir evento de histórico na mesma transação.
- Se duas pessoas tentarem assumir simultaneamente, apenas uma operação terá sucesso; a outra recebe conflito.
- A elegibilidade do Técnico (ativo, papel Técnico, não solicitante) deve ser verificada dentro da transação ou protegida contra alteração concorrente.
6.2 Atribuição e reatribuição
- Validar no backend se o destino está ativo, possui papel Técnico e não é solicitante.
- A validação e a alteração da atribuição devem ocorrer na mesma transação.
- Registrar responsável anterior, novo responsável, ator e instante no histórico.
- A ação administrativa de atribuir a outro Técnico pode ser executada por Administrador mesmo se ele for solicitante; ele nunca pode ser o destino do próprio chamado.
6.3 Desativação ou remoção do papel Técnico
Em uma única transação:
1. Bloquear/serializar alterações relevantes do usuário e dos chamados atribuídos.
2. Buscar chamados IN_PROGRESS e WAITING_USER atribuídos ao Técnico.
3. Se houver chamados ativos, validar a opção escolhida.
4. Para reatribuição: validar o destino contra todos os chamados afetados.
5. Para devolução: exigir motivo e mover todos para OPEN, removendo responsável.
6. Inserir eventos individuais no histórico dos chamados.
7. Desativar usuário ou remover papel Técnico.
8. Revogar sessões se a conta for desativada.
9. Inserir evento de auditoria administrativa.
10. Confirmar a transação.
Se qualquer etapa falhar, fazer rollback integral. A operação em massa não pode confirmar parcialmente.
6.4 Preservação do último Administrador
- Toda operação que desativa conta com papel Administrador ou remove o papel Administrador deve usar o mesmo mecanismo de serialização.
- Uma opção é bloquear uma linha comum de sincronização associada ao papel ADMIN antes de contar Administradores ativos e executar a alteração.
- Todas as rotas que alteram esse vínculo devem usar o mesmo mecanismo.
- A verificação isolada fora da transação não é suficiente.
6.5 Contestação versus fechamento automático
- Contestação e job de fechamento competem pela mesma linha do chamado dentro de transação.
- Se contestação for aceita antes do vencimento, status deixa de ser RESOLVED e o job não fecha.
- A partir de now >= contest_deadline, contestação é recusada.
- O job fecha somente se chamado ainda estiver RESOLVED e vencido.
- A operação de fechamento deve ser condicional e gerar um único evento de histórico.
6.6 Último Administrador e concorrência
A contagem de Administradores ativos e a remoção/desativação devem estar protegidas por lock comum ou isolamento transacional adequado. Duas requisições simultâneas não podem ambas observar dois Administradores e remover cada um, deixando o sistema sem Administrador.
7. Autenticação e sessão
Recomendação:
- Sessão mantida no servidor e persistida no banco.
- Cookie com HttpOnly, Secure em produção e SameSite apropriado.
- Proteção CSRF para operações mutáveis.
- Regenerar identificador após login e mudança de privilégio.
- Verificar estado ativo do usuário em toda requisição autenticada.
- Revogar sessões existentes em desativação e redefinição de senha.
- Expiração por inatividade e absoluta; valores devem ser definidos antes da implantação.
- Nunca registrar senha, credencial temporária ou token bruto em logs.
- A credencial temporária só autoriza a troca de senha e logout.
A desativação imediata não pode depender apenas da expiração de token autocontido.
8. Tarefa agendada de fechamento
- Executar periodicamente; intervalo inicial de 1 minuto é uma proposta, não uma regra de negócio.
- Buscar chamados RESOLVED com contest_deadline <= instante atual UTC.
- Atualizar condicionalmente apenas os que ainda estiverem RESOLVED e vencidos.
- Inserir evento TICKET_CLOSED com ator Sistema.
- Ser idempotente: execução repetida não cria fechamento duplicado.
- Após reinício, processar todos os vencidos ainda Resolvidos.
- No MVP, manter um worker; se houver múltiplas instâncias, usar lock no banco.
- O prazo lógico termina exatamente em resolved_at + 336h; a interface pode refletir o fechamento no próximo ciclo do job, mas a contestação é recusada a partir do limite exato.
9. Segurança mínima
- Hash de senha com Argon2id e parâmetros adequados ao ambiente.
- Limitação de tentativas de login e mensagens genéricas.
- Validação de dados no backend.
- Consultas parametrizadas.
- Autorização no servidor para cada ação e leitura.
- Proteção CSRF e cookies seguros.
- HTTPS em produção.
- Segredos somente em variáveis de ambiente; .env fora do Git.
- Logs sem senhas, tokens ou credenciais temporárias.
- Histórico e auditoria protegidos contra alteração pela aplicação.
- Testes de autorização diretamente na API, não apenas na interface.
Referências:
- OWASP Password Storage: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- OWASP Session Management: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- OWASP Authorization: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
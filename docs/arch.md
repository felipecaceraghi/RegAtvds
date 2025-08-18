Arquitetura proposta - RegAtvds

Entidades principais (Postgres via Prisma):

- User
  - id: uuid
  - email: string
  - password: string (hash)
  - photoUrl: string | null
  - scheduledStartTime: string (HH:mm)
  - role: USER | ADMIN
  - createdAt: datetime

- Activity
  - id: uuid
  - timestamp: datetime
  - ip: string
  - txHash: string (hash único)
  - status: ON_TIME | LATE | REVOKED
  - justification: string | null
  - revokedBy: userId | null
  - revokedAt: datetime | null
  - userId: foreign key -> User
  - createdAt: datetime

EndPoints (por serviço):

Auth Service
- POST /auth/register
- POST /auth/login -> retorna JWT
- GET /users/me
- (admin) GET /users

Registrations Service
- POST /registrations -> registra início de atividade
- GET /registrations/me -> lista do usuário (filtros por data)
- (admin) GET /registrations -> lista com filtros
- (admin) PATCH /registrations/:id/revoke -> revoga com justificativa

Reports Service
- GET /reports/user/:id?start=&end=
- GET /reports/export?start=&end= (retorna Excel)

Regras de negócio importantes:
- Cada IP só pode enviar 1 registro por dia
- Cada usuário só pode registrar 1 vez por dia
- Bloquear acesso de dispositivos com touch
- Limitar acesso a malhas de IP (whitelist)

Segurança e Observabilidade:
- JWT para autenticação
- Logs e auditoria para cada registro
- Banco de dados: PostgreSQL

Deploy:
- Vercel para serviços serverless / gateway
- Banco hospedado em serviço gerenciado (ex: Supabase, Neon) ou container


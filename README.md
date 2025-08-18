# RegAtvds - Arquitetura de Microserviços

Este repositório contém a base para um sistema de registro de atividades em arquitetura de microserviços usando NestJS e PostgreSQL.

Estrutura inicial criada:

- `prisma/` - schema, migrations e seed
- `docker-compose.yml` - PostgreSQL local
- `services/` - esqueleto dos microserviços (auth, registrations, reports, gateway)

Próximos passos:

1. Implementar cada serviço NestJS dentro de `services/`.
2. Configurar CI/CD e deploy no Vercel (serverless) ou outra plataforma.
# RegAtvds
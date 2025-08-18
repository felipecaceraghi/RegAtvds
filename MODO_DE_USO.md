# Sistema de Registro de Atividades - Next.js

## 🚀 Modos de Execução

### 🔧 Modo de Teste
```bash
npm run dev:test    # Desenvolvimento em modo teste
npm run build:test  # Build em modo teste  
npm run start:test  # Produção em modo teste
```

**Características do Modo Teste:**
- ✅ Múltiplos logins por usuário permitidos
- ✅ Múltiplos logins por IP permitidos  
- ✅ Dispositivos touch permitidos
- ✅ Whitelist de IP desabilitado
- ✅ Interface mostra badge "TESTE"

### 🔒 Modo de Produção
```bash
npm run dev:prod    # Desenvolvimento em modo produção
npm run build:prod  # Build em modo produção
npm run start:prod  # Produção em modo produção
```

**Características do Modo Produção:**
- 🛡️ Máximo 1 registro por usuário por dia
- 🛡️ Máximo 1 registro por IP por dia
- 🛡️ Dispositivos touch bloqueados
- 🛡️ Whitelist de IP ativo
- 🛡️ Validações rigorosas

## 📋 Credenciais de Teste

- **Admin**: `admin@example.com` / `changeme`
- **Usuário**: `user1@example.com` / `changeme`

## 🌐 URLs

- **Teste**: http://localhost:3001
- **Produção**: http://localhost:3000

## ⚙️ Variáveis de Ambiente

### `.env` (Teste)
```
DATABASE_URL="postgresql://regatvds:regatvds@localhost:5432/regatvds?schema=public"
JWT_SECRET="changeme"
APP_ENV="test"
```

### `.env.production` (Produção)
```
DATABASE_URL="postgresql://regatvds:regatvds@localhost:5432/regatvds?schema=public"
JWT_SECRET="your-production-jwt-secret"
APP_ENV="production"
```

## 🎯 Funcionalidades

- ✅ Login com registro automático de atividade
- ✅ Dashboard do usuário com histórico
- ✅ Painel administrativo completo
- ✅ Revogação de atividades com justificativa
- ✅ Exportação para Excel
- ✅ Tracking completo (IP, User-Agent, timestamps, txHash)
- ✅ Validações configuráveis por ambiente

## 🚀 Deploy no Vercel

O projeto está configurado para deploy no Vercel com Next.js:

```bash
npm run build:prod  # Para produção
vercel deploy --prod
```

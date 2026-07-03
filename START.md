# Cómo iniciar JobFinder

## Prerequisitos
- Docker Desktop en ejecución
- Node.js 18+

## Paso 1 — Infraestructura (una sola vez)

```powershell
# Desde la raíz del proyecto
docker compose up -d
```

Esto levanta PostgreSQL en el puerto 5432 y Redis en el puerto 6379.

## Paso 2 — Base de datos (una sola vez)

```powershell
cd backend
npx prisma migrate dev --name init
npm run db:seed
```

## Paso 3 — Backend

```powershell
cd backend
npm run start:dev
```

API disponible en: http://localhost:3001/api/v1

## Paso 4 — Frontend (nueva terminal)

```powershell
cd frontend
npm run dev
```

App disponible en: http://localhost:5173

---

## Variables de entorno (backend/.env)

Edita `backend/.env` para configurar:
- `SMTP_USER` / `SMTP_PASS` → credenciales de email
- `DISCORD_WEBHOOK_URL` → webhook de Discord
- `TELEGRAM_BOT_TOKEN` → token del bot de Telegram
- `INFOJOBS_CLIENT_ID` / `INFOJOBS_CLIENT_SECRET` → API de InfoJobs

---

## Credenciales de demo

Después del seed, puedes registrarte en http://localhost:5173/register con cualquier email.

## Comandos útiles

```powershell
# Ver logs de la base de datos
cd backend && npx prisma studio

# Recrear la base de datos
cd backend && npx prisma migrate reset

# Parar Docker
docker compose down
```

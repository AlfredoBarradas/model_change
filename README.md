# 🏭 Cambio de Modelo — Estampado

Sistema de gestión de cambio de modelo para troquelado de lámina de aleación de aluminio.

**Stack:** Next.js 14 · Supabase (PostgreSQL) · JWT Auth · Vercel

---

## 🗂 Estructura del proyecto

```
cambio-modelo-app/
├── lib/
│   ├── supabase.js        ← Cliente Supabase (server-side)
│   ├── auth.js            ← JWT + bcrypt helpers
│   └── api.js             ← Fetch helpers para el frontend
├── pages/
│   ├── index.js           ← App completa (frontend React)
│   ├── _app.js
│   └── api/
│       ├── setup.js       ← Seed inicial (ejecutar 1 sola vez)
│       ├── auth/login.js  ← POST /api/auth/login
│       ├── users/         ← CRUD usuarios (solo admin)
│       ├── templates/     ← CRUD plantillas de tareas
│       ├── lines/         ← Líneas de prensa
│       └── changeovers/   ← Cambios de modelo
├── sql/
│   └── schema.sql         ← Schema para Supabase
└── styles/globals.css
```

---

## 🚀 Despliegue paso a paso

### PASO 1 — Crear proyecto en Supabase (gratis)

1. Ve a **[supabase.com](https://supabase.com)** → "Start your project" → Sign up con GitHub
2. Clic en **"New project"**
   - Name: `cambio-modelo`
   - Database password: guárdala en un lugar seguro
   - Region: `South America (São Paulo)` o `East US`
   - Plan: **Free**
3. Espera ~2 minutos mientras se crea el proyecto

### PASO 2 — Ejecutar el schema SQL

1. En tu proyecto Supabase → menú lateral **"SQL Editor"** → **"New query"**
2. Copia y pega el contenido de **`sql/schema.sql`**
3. Clic en **"Run"** (▶)
4. Verás: *"Success. No rows returned"*

### PASO 3 — Obtener las credenciales de Supabase

1. Menú lateral → **"Project Settings"** → **"API"**
2. Copia estos 2 valores:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **service_role secret** (sección *Project API keys*) → `SUPABASE_SERVICE_ROLE_KEY`
   
   ⚠️ Usa `service_role`, NO `anon`. La clave anon tiene restricciones RLS.

### PASO 4 — Subir el código a GitHub

```bash
# En la carpeta del proyecto:
git init
git add .
git commit -m "Initial commit — Cambio de Modelo app"

# Crea un repo en github.com, luego:
git remote add origin https://github.com/TU-USUARIO/cambio-modelo.git
git push -u origin main
```

### PASO 5 — Desplegar en Vercel

1. Ve a **[vercel.com](https://vercel.com)** → "Add New Project"
2. Importa tu repositorio de GitHub
3. En **"Environment Variables"** agrega estas 3 variables:

| Variable | Valor |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxx.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGciOi...` (service_role key) |
| `JWT_SECRET` | Una cadena larga aleatoria, ej: `mi-planta-estampado-2024-secreto-jwt` |

4. Clic en **"Deploy"** → espera ~1 minuto

### PASO 6 — Seed inicial (usuarios y plantillas)

Una vez desplegado, ejecuta el setup **una sola vez**:

```
POST https://tu-app.vercel.app/api/setup
```

Puedes hacerlo desde el navegador con este snippet en la consola (F12):
```javascript
fetch('/api/setup', { method: 'POST' })
  .then(r => r.json())
  .then(console.log)
```

O desde la terminal:
```bash
curl -X POST https://tu-app.vercel.app/api/setup
```

Verás la respuesta con las credenciales creadas.

---

## 🔑 Credenciales iniciales

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `Admin2024!` | Administrador |
| `produccion` | `Prod2024!` | Producción |
| `tooling` | `Tool2024!` | Tooling |
| `tecnicos` | `Tec2024!` | Técnicos de Proceso |
| `qm` | `QM2024!` | Quality Management |
| `keyposition` | `Key2024!` | Key Position |

⚠️ **Cambia las contraseñas desde el Panel de Admin después del primer login.**

---

## 💻 Desarrollo local

```bash
# 1. Clonar e instalar
git clone https://github.com/TU-USUARIO/cambio-modelo.git
cd cambio-modelo
npm install

# 2. Crear archivo de variables de entorno
cp .env.local.example .env.local
# Editar .env.local con tus credenciales de Supabase

# 3. Iniciar servidor de desarrollo
npm run dev
# → http://localhost:3000

# 4. Seed inicial (solo la primera vez)
curl -X POST http://localhost:3000/api/setup
```

---

## 📊 Flujo del sistema

```
PRODUCCIÓN → crea cambio, llena modelo IN/OUT → inicia cronómetro
     ↓
TOOLING    → completa checklist (tareas configuradas por Admin)
TÉCNICOS   → completa checklist setup
QM         → completa checklist calidad
     ↓
KEY POSITION → evaluación final → LIBERAR (OK) o registrar DEFECTOS
     ↓
CRONÓMETRO SE DETIENE → registro guardado en base de datos
```

---

## 🔧 Plan gratuito de Supabase — límites

| Recurso | Límite gratuito |
|---|---|
| Base de datos PostgreSQL | 500 MB |
| Requests | Ilimitados |
| Proyectos activos | 2 |
| Backups | 1 por día |
| Usuarios de la app | Sin límite (son registros en tabla) |

Para una planta industrial con uso normal (decenas de cambios por día) el plan gratuito es completamente suficiente.

---

## 🆘 Solución de problemas

**Error "Invalid API key"**
→ Verifica que estás usando `service_role`, no `anon`

**Error 401 en el frontend**
→ El token JWT expiró. Cierra sesión y vuelve a entrar.

**Setup dice "Ya inicializado"**
→ Normal. Los datos ya existen. No vuelvas a ejecutar setup.

**Las plantillas de tareas no aparecen en un cambio nuevo**
→ Las plantillas se cargan al CREAR el cambio. Si agregaste plantillas después, aplican a cambios futuros.

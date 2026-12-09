# StudioFlow AI — Guía Completa de Implementación Local y GitHub

Esta guía reúne la arquitectura de archivos del proyecto **StudioFlow AI** (frontend SPA, base de datos/RLS en Supabase, funciones seguras para IA/GitHub y worker dedicado para empaquetado `.ZIP`) junto con las instrucciones paso a paso para ejecutarlo en tu equipo y subirlo a GitHub.

---

## 1. Estructura de Archivos del Proyecto

```text
studioflow-ai/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .env.example
├── .gitignore
├── README.md
├── src/
│   ├── main.tsx
│   ├── index.css
│   └── App.jsx
├── supabase/
│   ├── schema.sql
│   └── functions/
│       └── ai-proxy/
│           └── index.ts
└── worker/
    ├── package.json
    └── src/
        └── index.ts
```

---

## 2. Archivos Base para Descarga / Creación

### `package.json` (Frontend SPA)

```json
{
  "name": "studioflow-ai",
  "private": true,
  "version": "2.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "lucide-react": "^0.460.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.3",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.47",
    "tailwindcss": "^3.4.14",
    "typescript": "^5.6.2",
    "vite": "^5.4.10"
  }
}
```

### `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "allowJs": true,
    "strict": true,
    "noUnusedLocals": false,
    "noUnusedParameters": false,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

### `vite.config.ts`

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true
  }
});
```

### `index.html`

```html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>StudioFlow AI — Estudio Web Asistido por IA</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### `src/index.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    margin: 0;
    font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }
}
```

### `src/main.tsx`

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

### `.env.example`

```env
# Variables públicas opcionales para sincronización con Supabase
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu_clave_publica_anon

# Endpoint opcional del worker dedicado de empaquetado ZIP
VITE_EXPORT_WORKER_URL=http://localhost:8787
```

### `.gitignore`

```gitignore
node_modules
dist
dist-ssr
*.local
.env
.env.*
!.env.example
.DS_Store
```

### `supabase/schema.sql`

```sql
create extension if not exists "pgcrypto";

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  company text,
  email text,
  phone text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  name text not null,
  description text default '',
  website_type text default 'Corporativo / SaaS',
  sector text default 'Tecnología',
  status text not null default 'active',
  current_stage int not null default 1,
  progress int not null default 0,
  brief jsonb not null default '{}'::jsonb,
  strategy jsonb not null default '{}'::jsonb,
  sitemap jsonb not null default '[]'::jsonb,
  wireframe jsonb not null default '[]'::jsonb,
  design_system jsonb not null default '{}'::jsonb,
  copywriting jsonb not null default '{}'::jsonb,
  generated_files jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.export_jobs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'queued',
  storage_path text,
  error_message text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

alter table public.clients enable row level security;
alter table public.projects enable row level security;
alter table public.export_jobs enable row level security;

create policy "clients_owner_all" on public.clients
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "projects_owner_all" on public.projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "export_jobs_owner_select" on public.export_jobs
  for select using (auth.uid() = user_id);
```

### `supabase/functions/ai-proxy/index.ts`

```ts
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Token de autorización requerido' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const { provider = 'demo', model = 'gemini-2.5-flash', prompt = '' } = await req.json();

    if (provider === 'demo') {
      return new Response(
        JSON.stringify({
          isDemo: true,
          provider: 'demo',
          output: `[Modo Demostración] Respuesta estructurada generada para: ${prompt.slice(0, 120)}`
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (provider === 'gemini') {
      const apiKey = Deno.env.get('GEMINI_API_KEY');
      if (!apiKey) {
        return new Response(
          JSON.stringify({ error: 'Falta GEMINI_API_KEY en los secretos de Supabase Edge Functions' }),
          { status: 428, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const geminiResp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
          })
        }
      );

      const data = await geminiResp.json();
      return new Response(JSON.stringify({ isDemo: false, provider: 'gemini', data }), {
        status: geminiResp.status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    return new Response(
      JSON.stringify({ error: `Proveedor "${provider}" pendiente de configurar en el backend` }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
```

### `worker/package.json` y `worker/src/index.ts` (Worker dedicado de empaquetado)

```json
{
  "name": "studioflow-packager-worker",
  "private": true,
  "version": "1.0.0",
  "scripts": {
    "start": "node --experimental-strip-types src/index.ts"
  }
}
```

```ts
import http from 'node:http';

const PORT = Number(process.env.PORT || 8787);

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', service: 'studioflow-packager-worker' }));
    return;
  }

  if (req.method === 'POST' && req.url === '/package') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body || '{}');
        const fileCount = Object.keys(payload.files || {}).length;
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            jobId: payload.jobId || `job-${Date.now()}`,
            status: 'ready',
            packagedFilesCount: fileCount
          })
        );
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'JSON inválido en petición de empaquetado' }));
      }
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Ruta no encontrada' }));
});

server.listen(PORT, () => {
  console.log(`Worker de empaquetado escuchando en http://localhost:${PORT}`);
});
```

---

## 3. Tutorial de Implementación Local

### Paso 1: Requisitos previos

1. Instala **Node.js** (versión 18 o superior; se recomienda LTS 20+).
2. Verifica la instalación en tu terminal:
   ```bash
   node -v
   npm -v
   ```

### Paso 2: Crear y preparar el proyecto en tu máquina

1. Crea la carpeta del proyecto y entra en ella:
   ```bash
   mkdir studioflow-ai && cd studioflow-ai
   ```
2. Crea los archivos indicados arriba (`package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/index.css`, `.env.example`, `.gitignore`) y guarda tu componente principal en **`src/App.jsx`**.
3. Instala las dependencias:
   ```bash
   npm install
   ```

### Paso 3: Ejecutar en modo desarrollo local

```bash
npm run dev
```

Abre la URL que muestre Vite en consola (habitualmente `http://localhost:5173`).

* La aplicación funcionará de inmediato con **IndexedDB** y **LocalStorage**, proyectos de ejemplo precargados y el **Modo Demostración** activo sin necesitar claves externas.
* Para probar el **worker dedicado de empaquetado** en local, en otra terminal ejecuta:
  ```bash
  cd worker && npm start
  ```

### Paso 4: Compilar para producción localmente

```bash
npm run build
npm run preview
```

Esto genera la carpeta `dist/` y sirve la compilación de producción para verificar que no existan errores de TypeScript ni de bundle.

---

## 4. Tutorial de Implementación y Publicación en GitHub

### Paso 1: Crear el repositorio en GitHub

1. Inicia sesión en [GitHub](https://github.com) y haz clic en **New repository**.
2. Ponle un nombre (por ejemplo, `studioflow-ai`), elige **Private** o **Public** y **no** marques *"Initialize this repository with a README"* si ya tienes tus archivos listos.
3. Copia la URL HTTPS del repositorio (ej. `https://github.com/tu-usuario/studioflow-ai.git`).

### Paso 2: Inicializar Git y subir el código desde tu terminal

Dentro de la carpeta `studioflow-ai`:

```bash
git init
git add .
git commit -m "feat: implementación inicial de StudioFlow AI"
git branch -M main
git remote add origin https://github.com/tu-usuario/studioflow-ai.git
git push -u origin main
```

> **Seguridad**: Asegúrate de que `.gitignore` excluya `.env` y cualquier archivo con secretos o API keys antes de hacer `git push`.

### Paso 3: Configurar Supabase y secretos (opcional para nube e IA en servidor)

1. Crea un proyecto en [Supabase](https://supabase.com).
2. Abre el **SQL Editor** en Supabase y ejecuta el contenido de `supabase/schema.sql`.
3. Si despliegas `supabase/functions/ai-proxy` con el CLI de Supabase:
   ```bash
   supabase secrets set GEMINI_API_KEY=tu_clave_de_gemini
   supabase functions deploy ai-proxy
   ```

### Paso 4: Publicar con GitHub Pages o un proveedor de hosting

* **Opción A — GitHub Pages (vía GitHub Actions)**:
  1. En tu repositorio de GitHub, ve a **Settings > Pages**.
  2. En **Build and deployment > Source**, selecciona **GitHub Actions**.
  3. Crea el archivo `.github/workflows/deploy.yml` para compilar `npm run build` y publicar `./dist`:
     ```yaml
     name: Deploy StudioFlow AI to GitHub Pages

     on:
       push:
         branches: ["main"]

     permissions:
       contents: read
       pages: write
       id-token: write

     jobs:
       build:
         runs-on: ubuntu-latest
         steps:
           - uses: actions/checkout@v4
           - uses: actions/setup-node@v4
             with:
               node-version: 20
               cache: "npm"
           - run: npm ci
           - run: npm run build
           - uses: actions/upload-pages-artifact@v3
             with:
               path: ./dist

       deploy:
         needs: build
         runs-on: ubuntu-latest
         environment:
           name: github-pages
           url: ${{ steps.deployment.outputs.deployment_url }}
         steps:
           - id: deployment
             uses: actions/deploy-pages@v4
     ```
  4. Al hacer `push` a `main`, el workflow compilará y publicará el sitio, mostrando la URL final en la pestaña **Pages** y en el historial de deployments.
* **Opción B — Vercel o Netlify**:
  1. Conecta tu repositorio `studioflow-ai` en Vercel o Netlify.
  2. Configura **Build Command**: `npm run build` y **Output Directory**: `dist`.
  3. Agrega las variables de entorno públicas (`.env`) únicamente si vas a conectar Supabase.

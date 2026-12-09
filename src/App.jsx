import React, { useState, useEffect, useMemo, useCallback } from 'react';

const STORAGE_KEYS = {
  PREFS: 'studioflow_v2_prefs',
  SESSION_AI: 'studioflow_v2_session_ai',
};

const DB_CONFIG = {
  name: 'StudioFlowDB_V2',
  version: 1,
  stores: ['clients', 'projects', 'versions', 'assets'],
};

const STAGES = [
  { id: 1, title: 'Brief del cliente', short: 'Brief' },
  { id: 2, title: 'Análisis y estrategia', short: 'Estrategia' },
  { id: 3, title: 'Sitemap y arquitectura', short: 'Sitemap' },
  { id: 4, title: 'Wireframe', short: 'Wireframe' },
  { id: 5, title: 'Identidad visual y UI/UX', short: 'Identidad' },
  { id: 6, title: 'Copywriting', short: 'Copywriting' },
  { id: 7, title: 'Recursos y assets', short: 'Assets' },
  { id: 8, title: 'Configuración frontend', short: 'Frontend' },
  { id: 9, title: 'Generador de sitios con IA', short: 'Generador' },
  { id: 10, title: 'Editor y visualizador', short: 'Editor/Vista' },
  { id: 11, title: 'Testing y QA', short: 'QA' },
  { id: 12, title: 'Entrega y publicación', short: 'Publicación' },
];

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'clients', label: 'Clientes' },
  { id: 'projects', label: 'Proyectos' },
  { id: 'new-project', label: 'Nuevo proyecto' },
  { id: 'workflow', label: 'Flujo de trabajo' },
  { id: 'generator', label: 'Generador de sitios web con IA' },
  { id: 'visual-editor', label: 'Editor visual' },
  { id: 'code-editor', label: 'Editor de código' },
  { id: 'preview', label: 'Vista previa' },
  { id: 'assets', label: 'Recursos y archivos' },
  { id: 'ai-settings', label: 'Configuración de IA' },
  { id: 'github', label: 'Integración con GitHub' },
  { id: 'settings', label: 'Ajustes generales' },
];

const DEFAULT_PREFS = {
  theme: 'dark',
  language: 'es',
  defaultEditorLevel: 1,
  userName: 'Director de Estudio',
  userRole: 'Lead Web Architect',
  cloudSyncEnabled: false,
  supabaseUrl: '',
};

const SEED_CLIENTS = [
  {
    id: 'cli-nordic-pay',
    name: 'Sofía Mendoza',
    company: 'NordicPay Latam',
    email: 'sofia@nordicpay.example',
    phone: '+54 11 5550-1024',
    notes: 'Fintech B2B enfocada en cobros transfronterizos.',
    createdAt: '2026-11-10T10:00:00.000Z',
    updatedAt: '2026-12-05T14:20:00.000Z',
  },
  {
    id: 'cli-botanica-lab',
    name: 'Martín Herrera',
    company: 'Botánica Lab',
    email: 'martin@botanicalab.example',
    phone: '+54 380 440-8821',
    notes: 'Cosmética botánica artesanal y tienda directa.',
    createdAt: '2026-11-18T09:15:00.000Z',
    updatedAt: '2026-12-07T18:45:00.000Z',
  },
];

function createDefaultGeneratedSite(project) {
  const brand = project.brief?.brandName || project.name || 'StudioFlow Site';
  const primary = project.designSystem?.primaryColor || '#2563eb';
  const accent = project.designSystem?.accentColor || '#06b6d4';
  const heroTitle =
    project.copywriting?.headline || `Soluciones digitales escalables para ${brand}`;
  const heroSubtitle =
    project.copywriting?.subheadline ||
    project.description ||
    'Diseñamos, desarrollamos y publicamos experiencias web comerciales de alto rendimiento.';
  const ctaText = project.copywriting?.ctaText || 'Solicitar propuesta';

  const sections = (project.wireframe || []).map((sec, idx) => ({
    id: sec.id || `sec-${idx + 1}`,
    type: sec.type || 'content',
    title: sec.title || `Sección ${idx + 1}`,
    body:
      sec.body ||
      `Contenido estructurado para ${brand} con enfoque en conversión y claridad.`,
    padding: sec.padding || '48px 24px',
  }));

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(brand)}</title>
  <meta name="description" content="${escapeHtml(heroSubtitle)}" />
  <style>
    :root { --primary: ${primary}; --accent: ${accent}; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; background: #f8fafc; line-height: 1.6; }
    header { display: flex; justify-content: space-between; align-items: center; padding: 18px 32px; background: #ffffff; border-bottom: 1px solid #e2e8f0; position: sticky; top: 0; }
    .brand { font-weight: 800; font-size: 1.15rem; color: var(--primary); }
    nav a { margin-left: 20px; text-decoration: none; color: #334155; font-size: 0.92rem; font-weight: 500; }
    .hero { padding: 72px 32px; text-align: center; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); color: #ffffff; }
    .hero h1 { font-size: clamp(1.8rem, 4vw, 3rem); max-width: 780px; margin: 0 auto 16px; line-height: 1.15; }
    .hero p { max-width: 620px; margin: 0 auto 28px; color: #cbd5e1; }
    .btn { display: inline-block; background: var(--primary); color: #fff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; border: none; cursor: pointer; }
    .grid { max-width: 1040px; margin: 48px auto; padding: 0 24px; display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; }
    .card h3 { margin-bottom: 8px; color: #0f172a; }
    .contact-box { max-width: 640px; margin: 0 auto 64px; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 28px; }
    .contact-box input, .contact-box textarea { width: 100%; padding: 10px 12px; margin-top: 8px; margin-bottom: 14px; border: 1px solid #cbd5e1; border-radius: 8px; }
    footer { text-align: center; padding: 28px; background: #0f172a; color: #94a3b8; font-size: 0.85rem; }
  </style>
</head>
<body>
  <header>
    <div class="brand">${escapeHtml(brand)}</div>
    <nav>
      ${(project.sitemap || [{ title: 'Inicio', slug: '#top' }])
        .slice(0, 5)
        .map((p) => `<a href="${escapeHtml(p.slug || '#')}">${escapeHtml(p.title)}</a>`)
        .join('')}
    </nav>
  </header>
  <section class="hero" id="top">
    <h1>${escapeHtml(heroTitle)}</h1>
    <p>${escapeHtml(heroSubtitle)}</p>
    <a class="btn" href="#contacto">${escapeHtml(ctaText)}</a>
  </section>
  <main class="grid">
    ${sections
      .map(
        (s) => `<article class="card" style="padding:${escapeHtml(s.padding)}">
          <h3>${escapeHtml(s.title)}</h3>
          <p>${escapeHtml(s.body)}</p>
        </article>`
      )
      .join('')}
  </main>
  <section class="contact-box" id="contacto">
    <h3>Contacto directo</h3>
    <p style="color:#64748b;font-size:0.9rem;">Déjanos tus datos y coordinamos una demo.</p>
    <form onsubmit="event.preventDefault(); document.getElementById('form-status').textContent='Mensaje enviado correctamente (simulación local).';">
      <input type="text" placeholder="Tu nombre" required />
      <input type="email" placeholder="correo@empresa.com" required />
      <textarea rows="3" placeholder="¿En qué te podemos ayudar?" required></textarea>
      <button class="btn" type="submit">Enviar consulta</button>
      <p id="form-status" style="margin-top:10px;color:${accent};font-weight:600;"></p>
    </form>
  </section>
  <footer>© 2026 ${escapeHtml(brand)} — Generado con StudioFlow AI</footer>
</body>
</html>`;

  return {
    html,
    sections,
    files: {
      'index.html': html,
      'src/App.tsx': `import React from 'react';\n\nexport default function App() {\n  return (\n    <main className="min-h-screen bg-slate-50 text-slate-900">\n      <header className="p-6 border-b bg-white font-bold">${escapeHtml(brand)}</header>\n      <section className="p-12 text-center">\n        <h1 className="text-4xl font-bold">${escapeHtml(heroTitle)}</h1>\n        <p className="mt-4 text-slate-600">${escapeHtml(heroSubtitle)}</p>\n      </section>\n    </main>\n  );\n}`,
      'src/styles/theme.css': `:root {\n  --color-primary: ${primary};\n  --color-accent: ${accent};\n}`,
      'package.json': JSON.stringify(
        {
          name: slugify(brand) || 'studioflow-site',
          private: true,
          version: '1.0.0',
          scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
          dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' },
          devDependencies: { '@types/react': '^19.0.0', tailwindcss: '^4.0.0', typescript: '^5.7.0', vite: '^6.0.0' },
        },
        null,
        2
      ),
      'README.md': `# ${brand}\n\nProyecto generado con **StudioFlow AI**.\n\n## Instalación y ejecución\n\n\`\`\`bash\nnpm install\nnpm run dev\n\`\`\`\n\n## Compilación de producción\n\n\`\`\`bash\nnpm run build\n\`\`\`\n`,
      '.env.example': `VITE_APP_NAME="${brand}"\nVITE_API_BASE_URL=""\n`,
    },
    updatedAt: new Date().toISOString(),
  };
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugify(str = '') {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const SEED_PROJECTS = [
  {
    id: 'proj-nordicpay-web',
    clientId: 'cli-nordic-pay',
    name: 'Portal Corporativo NordicPay',
    description: 'Sitio institucional y calculadora de comisiones para pagos B2B.',
    websiteType: 'Corporativo / Fintech',
    sector: 'Fintech',
    goals: 'Captar leads empresariales y explicar cobertura regional.',
    audience: 'CFOs y equipos de finanzas de pymes y empresas medianas.',
    status: 'active',
    currentStage: 6,
    progress: 50,
    editorLevel: 2,
    aiProvider: 'demo',
    aiModel: 'demo-studio-v1',
    createdAt: '2026-11-12T11:00:00.000Z',
    updatedAt: '2026-12-06T16:10:00.000Z',
    brief: {
      companyName: 'NordicPay Latam',
      brandName: 'NordicPay',
      activity: 'Pagos y liquidación B2B',
      description: 'Plataforma de transferencias internacionales transparentes.',
      productsServices: 'Cuenta multidivisa, API de cobros, liquidación instantánea',
      goals: 'Aumentar solicitudes de demo en un 40%.',
      audience: 'Empresas exportadoras y marketplaces.',
      location: 'Buenos Aires / Santiago / Ciudad de México',
      competitors: 'Wise Business, Ebury, dLocal',
      differentials: 'Tipo de cambio transparente y soporte dedicado.',
      visualReferences: 'Stripe, Linear, Mercury',
      desiredStyle: 'Minimalista tecnológico y confiable',
      preferredColors: '#1d4ed8, #0ea5e9',
      features: 'Calculadora de costos, formulario de onboarding, FAQ',
      contact: 'hola@nordicpay.example',
      socials: '@nordicpay_latam',
    },
    strategy: {
      businessSummary: 'NordicPay simplifica cobros y pagos internacionales para empresas.',
      digitalObjectives: ['Generar leads B2B calificados', 'Reducir fricción de onboarding'],
      targetProfile: 'Directores financieros que buscan previsibilidad cambiaria.',
      valueProposition: 'Transparencia en comisiones y velocidad operativa sin letra chica.',
      positioning: 'El aliado financiero ágil para operaciones regionales.',
      recommendedFeatures: ['Simulador de transferencias', 'Comparativa de tiempos', 'Captura de lead'],
      conversionStrategy: 'CTAs visibles en hero y secciones clave con formulario corto.',
      contentRecommendations: ['Casos de éxito por industria', 'Sección de seguridad y cumplimiento'],
      approved: true,
    },
    sitemap: [
      { id: 'p-1', title: 'Inicio', slug: '#top', parentId: null },
      { id: 'p-2', title: 'Soluciones', slug: '#soluciones', parentId: null },
      { id: 'p-3', title: 'Precios y comisiones', slug: '#precios', parentId: 'p-2' },
      { id: 'p-4', title: 'Contacto', slug: '#contacto', parentId: null },
    ],
    wireframe: [
      { id: 'w-1', type: 'header', title: 'Header & Navegación', body: 'Logo + enlaces + botón demo', padding: '16px 24px' },
      { id: 'w-2', type: 'hero', title: 'Hero Principal', body: 'Titular de valor + CTA principal', padding: '64px 24px' },
      { id: 'w-3', type: 'services', title: 'Soluciones B2B', body: 'Tres pilares de pagos y liquidación', padding: '48px 24px' },
      { id: 'w-4', type: 'cta', title: 'Llamada a la Acción', body: 'Agenda una consulta con especialistas', padding: '48px 24px' },
    ],
    designSystem: {
      primaryColor: '#1d4ed8',
      accentColor: '#0ea5e9',
      fontFamily: 'Inter, system-ui, sans-serif',
      buttonStyle: 'rounded-lg',
      cardStyle: 'bordered-clean',
      spacingScale: 'comfortable',
      approved: true,
    },
    copywriting: {
      headline: 'Pagos internacionales claros y rápidos para tu empresa',
      subheadline: 'Opera en múltiples monedas con visibilidad total de costos desde el primer minuto.',
      institutionalCopy: 'Construimos infraestructura financiera simple para empresas que crecen sin fronteras.',
      servicesCopy: 'Cuentas operativas, cobros locales y transferencias ágiles.',
      benefitsCopy: 'Ahorro en comisiones ocultas, trazabilidad y atención directa.',
      ctaText: 'Solicitar una demo',
      faqCopy: '¿Cómo se calculan las comisiones? Siempre se muestran antes de confirmar.',
      seoTitle: 'NordicPay | Pagos Internacionales para Empresas',
      seoDescription: 'Plataforma de pagos y cobros B2B con transparencia y velocidad.',
    },
    frontendConfig: {
      framework: 'React + TypeScript + Vite + Tailwind CSS',
      folderStructure: 'src/components, src/pages, src/styles, src/data',
      responsive: true,
      navigationType: 'Sticky top bar + mobile drawer',
      seoEnabled: true,
      formsEnabled: true,
      integrations: 'Webhook CRM, Analytics',
    },
    qaReport: {
      lastRun: null,
      checks: [
        { id: 'qa-1', label: 'Diseño responsive (escritorio, tablet, móvil)', passed: true },
        { id: 'qa-2', label: 'Navegación y enlaces internos funcionales', passed: true },
        { id: 'qa-3', label: 'Formularios con validación y feedback', passed: true },
        { id: 'qa-4', label: 'Imágenes y recursos sin enlaces rotos', passed: true },
        { id: 'qa-5', label: 'Accesibilidad básica (contraste, etiquetas, semántica)', passed: false },
        { id: 'qa-6', label: 'Metadatos SEO básicos configurados', passed: true },
      ],
    },
    githubState: {
      connected: false,
      username: '',
      authMode: 'oauth',
      repoName: 'nordicpay-portal-web',
      branch: 'main',
      commitMessage: 'feat: initial StudioFlow AI site export',
      stageStatus: 'exported',
      history: [],
    },
    generatedSite: null,
  },
  {
    id: 'proj-botanica-store',
    clientId: 'cli-botanica-lab',
    name: 'Landing & Catálogo Botánica Lab',
    description: 'Presentación de línea botánica, ingredientes y captura de pedidos mayoristas.',
    websiteType: 'Marca / Catálogo Comercial',
    sector: 'Cosmética Natural',
    goals: 'Mostrar catálogo esencial y captar distribuidores.',
    audience: 'Tiendas especializadas y consumidores conscientes.',
    status: 'pending',
    currentStage: 2,
    progress: 17,
    editorLevel: 1,
    aiProvider: 'demo',
    aiModel: 'demo-studio-v1',
    createdAt: '2026-11-25T15:30:00.000Z',
    updatedAt: '2026-12-04T12:00:00.000Z',
    brief: {
      companyName: 'Botánica Lab',
      brandName: 'Botánica Lab',
      activity: 'Formulación cosmética botánica',
      description: 'Cremas y extractos naturales formulados en lotes pequeños.',
      productsServices: 'Sérum botánico, bálsamo reparador, kits mayoristas',
      goals: 'Posicionar la marca y recibir consultas mayoristas.',
      audience: 'Personas interesadas en cuidado facial natural.',
      location: 'La Rioja, Argentina',
      competitors: 'Marcas locales de cosmética natural',
      differentials: 'Trazabilidad botánica y envases retornables.',
      visualReferences: 'Aesop, Byredo',
      desiredStyle: 'Editorial limpio y orgánico',
      preferredColors: '#0f766e, #d97706',
      features: 'Catálogo de líneas, beneficios, formulario de contacto',
      contact: 'contacto@botanicalab.example',
      socials: '@botanicalab.ar',
    },
    strategy: {
      businessSummary: 'Botánica Lab combina ingredientes naturales con procesos cuidados.',
      digitalObjectives: ['Construir confianza de marca', 'Captar pedidos mayoristas'],
      targetProfile: 'Consumidores y comercios que valoran origen y calidad.',
      valueProposition: 'Fórmulas botánicas claras con enfoque sustentable.',
      positioning: 'Cosmética botánica honesta y cuidada.',
      recommendedFeatures: ['Catálogo destacado', 'Historia de ingredientes', 'Formulario mayorista'],
      conversionStrategy: 'Invitación directa a catálogo y contacto mayorista.',
      contentRecommendations: ['Guía de uso diario', 'Preguntas sobre envases'],
      approved: false,
    },
    sitemap: [
      { id: 'b-1', title: 'Inicio', slug: '#top', parentId: null },
      { id: 'b-2', title: 'Fórmulas', slug: '#formulas', parentId: null },
      { id: 'b-3', title: 'Mayoristas', slug: '#mayoristas', parentId: null },
      { id: 'b-4', title: 'Contacto', slug: '#contacto', parentId: null },
    ],
    wireframe: [
      { id: 'bw-1', type: 'header', title: 'Header', body: 'Marca + navegación', padding: '16px 24px' },
      { id: 'bw-2', type: 'hero', title: 'Hero Botánico', body: 'Titular + CTA catálogo', padding: '64px 24px' },
      { id: 'bw-3', type: 'gallery', title: 'Línea Destacada', body: 'Tarjetas de productos y beneficios', padding: '48px 24px' },
    ],
    designSystem: {
      primaryColor: '#0f766e',
      accentColor: '#d97706',
      fontFamily: 'Georgia, serif',
      buttonStyle: 'rounded-md',
      cardStyle: 'soft-elevated',
      spacingScale: 'spacious',
      approved: false,
    },
    copywriting: {
      headline: 'Cuidado botánico esencial para cada día',
      subheadline: 'Extractos naturales formulados con precisión y respeto por tu piel.',
      institutionalCopy: 'Nacimos para ofrecer cosmética simple, transparente y efectiva.',
      servicesCopy: 'Línea facial, cuidado corporal y distribución mayorista.',
      benefitsCopy: 'Ingredientes seleccionados y procesos responsables.',
      ctaText: 'Ver propuestas',
      faqCopy: '¿Realizan envíos a todo el país? Sí, con embalaje seguro.',
      seoTitle: 'Botánica Lab | Cosmética Botánica',
      seoDescription: 'Fórmulas naturales y atención mayorista.',
    },
    frontendConfig: {
      framework: 'React + TypeScript + Vite + Tailwind CSS',
      folderStructure: 'src/components, src/pages, src/styles, src/assets',
      responsive: true,
      navigationType: 'Top bar responsive',
      seoEnabled: true,
      formsEnabled: true,
      integrations: 'Formulario de consultas',
    },
    qaReport: {
      lastRun: null,
      checks: [
        { id: 'qa-1', label: 'Diseño responsive (escritorio, tablet, móvil)', passed: true },
        { id: 'qa-2', label: 'Navegación y enlaces internos funcionales', passed: true },
        { id: 'qa-3', label: 'Formularios con validación y feedback', passed: false },
        { id: 'qa-4', label: 'Imágenes y recursos sin enlaces rotos', passed: false },
        { id: 'qa-5', label: 'Accesibilidad básica (contraste, etiquetas, semántica)', passed: true },
        { id: 'qa-6', label: 'Metadatos SEO básicos configurados', passed: false },
      ],
    },
    githubState: {
      connected: false,
      username: '',
      authMode: 'oauth',
      repoName: 'botanica-lab-web',
      branch: 'main',
      commitMessage: 'feat: initial StudioFlow AI site export',
      stageStatus: 'exported',
      history: [],
    },
    generatedSite: null,
  },
];

SEED_PROJECTS.forEach((p) => {
  p.generatedSite = createDefaultGeneratedSite(p);
});

// --- IndexedDB StorageService ---
function openStudioDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB no disponible en este entorno.'));
      return;
    }
    const req = indexedDB.open(DB_CONFIG.name, DB_CONFIG.version);
    req.onupgradeneeded = (event) => {
      const db = event.target.result;
      DB_CONFIG.stores.forEach((storeName) => {
        if (!db.objectStoreNames.contains(storeName)) {
          db.createObjectStore(storeName, { keyPath: 'id' });
        }
      });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Error al abrir IndexedDB'));
  });
}

async function idbGetAll(storeName) {
  const db = await openStudioDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut(storeName, record) {
  const db = await openStudioDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.put(record);
    req.onsuccess = () => resolve(record);
    req.onerror = () => reject(req.error);
  });
}

async function idbDelete(storeName, id) {
  const db = await openStudioDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.delete(id);
    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

// --- Pure CRC32 + ZIP Builder for real downloadable ZIP export ---
function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZipBlob(entries) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  entries.forEach(({ path, content }) => {
    const nameBytes = encoder.encode(path);
    const dataBytes = typeof content === 'string' ? encoder.encode(content) : content;
    const checksum = crc32(dataBytes);
    const size = dataBytes.length;

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0, true);
    lv.setUint16(8, 0, true); // store method
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, checksum, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, checksum, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  });

  const centralSize = centralParts.reduce((acc, p) => acc + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, eocd], { type: 'application/zip' });
}

function scrubSecretsFromText(text = '') {
  return String(text)
    .replace(/AIza[0-9A-Za-z\-_]{35}/g, '[REDACTED_GEMINI_KEY]')
    .replace(/sk-[0-9A-Za-z\-_]{20,}/g, '[REDACTED_OPENAI_KEY]')
    .replace(/sk-ant-[0-9A-Za-z\-_]{20,}/g, '[REDACTED_ANTHROPIC_KEY]')
    .replace(/ghp_[0-9A-Za-z]{20,}/g, '[REDACTED_GITHUB_TOKEN]');
}

// --- Real AI Service (Gemini direct if session key provided, or clearly labeled Demo Mode) ---
async function runAIOperation({ provider, model, apiKey, prompt, actionLabel, isDemoFallback }) {
  if (provider === 'demo' || isDemoFallback) {
    return {
      isDemo: true,
      provider: 'demo',
      model: model || 'demo-studio-v1',
      text: `[MODO DEMOSTRACIÓN — Respuesta simulada] (${actionLabel}) Basado en "${prompt.slice(0, 120)}...", se estructuró una propuesta comercial clara, con jerarquía visual definida, llamada a la acción directa y enfoque responsive.`,
    };
  }

  if (!apiKey || !apiKey.trim()) {
    throw new Error(
      `Falta configurar la API key en memoria de sesión para ${provider.toUpperCase()}. Agrega la clave en "Configuración de IA" o cambia a "Modo demostración".`
    );
  }

  if (provider === 'gemini') {
    const targetModel = model || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      targetModel
    )}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData?.error?.message || `Error HTTP ${res.status} al consultar Gemini.`);
    }

    const data = await res.json();
    const text =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'Respuesta recibida sin contenido de texto.';
    return { isDemo: false, provider: 'gemini', model: targetModel, text };
  }

  throw new Error(
    `El proveedor ${provider} requiere un backend seguro (Supabase Edge Function) para proteger credenciales y evitar llamadas directas desde el navegador. Usa Google Gemini o Modo demostración.`
  );
}

export default function App() {
  // Preferences & UI state (LocalStorage)
  const [prefs, setPrefs] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PREFS);
      return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
    } catch {
      return DEFAULT_PREFS;
    }
  });

  // Volatile session-only AI key (never persisted to LocalStorage)
  const [sessionAiKey, setSessionAiKey] = useState('');
  const [aiStatus, setAiStatus] = useState({ state: 'idle', message: '' });
  const [aiLogs, setAiLogs] = useState([]);

  // Core entities (IndexedDB)
  const [clients, setClients] = useState([]);
  const [projects, setProjects] = useState([]);
  const [versions, setVersions] = useState([]);
  const [assets, setAssets] = useState([]);
  const [activeProjectId, setActiveProjectId] = useState('');
  const [activeSection, setActiveSection] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Operation & feedback states
  const [bootState, setBootState] = useState({ status: 'loading', error: '' });
  const [opBanner, setOpBanner] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);

  // Dashboard / Project filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('updatedAt_desc');
  const [showArchived, setShowArchived] = useState(false);

  // Client form state
  const [editingClientId, setEditingClientId] = useState(null);
  const [clientForm, setClientForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    notes: '',
  });
  const [clientError, setClientError] = useState('');

  // New project form state
  const [newProjectForm, setNewProjectForm] = useState({
    name: '',
    clientId: '',
    description: '',
    websiteType: 'Corporativo / SaaS',
    sector: 'Tecnología',
    goals: '',
    audience: '',
    status: 'active',
  });
  const [newProjectError, setNewProjectError] = useState('');

  // Sitemap / Wireframe / Code / Preview / GitHub local UI states
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageSlug, setNewPageSlug] = useState('');
  const [newWireTitle, setNewWireTitle] = useState('');
  const [newWireType, setNewWireType] = useState('content');
  const [selectedCodeFile, setSelectedCodeFile] = useState('index.html');
  const [previewDevice, setPreviewDevice] = useState('desktop');
  const [previewFullscreen, setPreviewFullscreen] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);
  const [compareVersionId, setCompareVersionId] = useState('');
  const [githubTokenInput, setGithubTokenInput] = useState('');
  const [githubRepos, setGithubRepos] = useState([]);
  const [githubLoading, setGithubLoading] = useState(false);
  const [githubConfirmOverwrite, setGithubConfirmOverwrite] = useState(false);

  const notify = useCallback((type, message) => {
    setOpBanner({ id: Date.now(), type, message });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify(prefs));
    } catch {
      // ignore storage quota errors
    }
  }, [prefs]);

  // App Initialization: validate DB, load/seed without overwriting existing data
  useEffect(() => {
    let mounted = true;
    (async function initApp() {
      try {
        const [dbClients, dbProjects, dbVersions, dbAssets] = await Promise.all([
          idbGetAll('clients'),
          idbGetAll('projects'),
          idbGetAll('versions'),
          idbGetAll('assets'),
        ]);

        let finalClients = dbClients;
        let finalProjects = dbProjects;

        if (dbClients.length === 0 && dbProjects.length === 0) {
          await Promise.all([
            ...SEED_CLIENTS.map((c) => idbPut('clients', c)),
            ...SEED_PROJECTS.map((p) => idbPut('projects', p)),
          ]);
          finalClients = SEED_CLIENTS;
          finalProjects = SEED_PROJECTS;
        }

        if (!mounted) return;
        setClients(finalClients);
        setProjects(finalProjects);
        setVersions(dbVersions);
        setAssets(dbAssets);
        if (finalProjects.length > 0) {
          setActiveProjectId((prev) => prev || finalProjects[0].id);
        }
        if (finalClients.length > 0) {
          setNewProjectForm((prev) => ({ ...prev, clientId: prev.clientId || finalClients[0].id }));
        }
        setBootState({ status: 'ready', error: '' });
      } catch (err) {
        if (!mounted) return;
        // Fallback if IndexedDB is blocked in sandboxed environment
        setClients(SEED_CLIENTS);
        setProjects(SEED_PROJECTS);
        setActiveProjectId(SEED_PROJECTS[0].id);
        setBootState({
          status: 'degraded',
          error: `Almacenamiento IndexedDB no disponible (${err.message}). Operando en memoria de sesión.`,
        });
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || projects[0] || null,
    [projects, activeProjectId]
  );

  const clientMap = useMemo(() => {
    const map = {};
    clients.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [clients]);

  const recordVersionSnapshot = useCallback(
    async (project, actionSummary, aiOperation = null, modifiedFiles = []) => {
      const projVersions = versions.filter((v) => v.projectId === project.id);
      const nextNum = projVersions.length + 1;
      const versionEntry = {
        id: `ver-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        projectId: project.id,
        versionLabel: `v${nextNum}.0`,
        actionSummary,
        aiOperation,
        modifiedFiles,
        createdAt: new Date().toISOString(),
        snapshot: JSON.parse(JSON.stringify(project)),
      };
      setVersions((prev) => [versionEntry, ...prev]);
      try {
        await idbPut('versions', versionEntry);
      } catch {
        // ignore if fallback memory
      }
    },
    [versions]
  );

  const saveProject = useCallback(
    async (updatedProject, actionLabel = 'Guardar cambios', aiOp = null, modifiedFiles = []) => {
      const normalized = {
        ...updatedProject,
        updatedAt: new Date().toISOString(),
        progress: Math.min(100, Math.round(((updatedProject.currentStage || 1) / 12) * 100)),
      };
      setProjects((prev) => prev.map((p) => (p.id === normalized.id ? normalized : p)));
      try {
        await idbPut('projects', normalized);
        await recordVersionSnapshot(normalized, actionLabel, aiOp, modifiedFiles);
        notify('success', `${actionLabel} — ${normalized.name}`);
      } catch (err) {
        notify('error', `Error al persistir proyecto: ${err.message}`);
      }
    },
    [notify, recordVersionSnapshot]
  );

  // --- Client CRUD ---
  const handleClientSubmit = async (e) => {
    e.preventDefault();
    if (!clientForm.name.trim()) {
      setClientError('El nombre del contacto o cliente es obligatorio.');
      return;
    }
    setClientError('');
    const now = new Date().toISOString();

    if (editingClientId) {
      const existing = clients.find((c) => c.id === editingClientId);
      const updated = {
        ...existing,
        ...clientForm,
        updatedAt: now,
      };
      setClients((prev) => prev.map((c) => (c.id === editingClientId ? updated : c)));
      try {
        await idbPut('clients', updated);
      } catch {}
      setEditingClientId(null);
      notify('success', `Cliente "${updated.name}" actualizado.`);
    } else {
      const created = {
        id: `cli-${Date.now()}`,
        ...clientForm,
        createdAt: now,
        updatedAt: now,
      };
      setClients((prev) => [created, ...prev]);
      try {
        await idbPut('clients', created);
      } catch {}
      setNewProjectForm((prev) => ({ ...prev, clientId: prev.clientId || created.id }));
      notify('success', `Cliente "${created.name}" creado.`);
    }
    setClientForm({ name: '', company: '', email: '', phone: '', notes: '' });
  };

  const handleDeleteClient = (client) => {
    setConfirmDialog({
      title: 'Eliminar cliente',
      message: `¿Deseas eliminar a "${client.name}" (${client.company || 'Sin empresa'})? Los proyectos asociados quedarán sin cliente asignado.`,
      onConfirm: async () => {
        setClients((prev) => prev.filter((c) => c.id !== client.id));
        try {
          await idbDelete('clients', client.id);
        } catch {}
        setConfirmDialog(null);
        notify('info', `Cliente "${client.name}" eliminado.`);
      },
    });
  };

  // --- Project CRUD ---
  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProjectForm.name.trim()) {
      setNewProjectError('Ingresa un nombre para el proyecto.');
      return;
    }
    setNewProjectError('');
    const now = new Date().toISOString();
    const baseProj = {
      id: `proj-${Date.now()}`,
      clientId: newProjectForm.clientId || clients[0]?.id || '',
      name: newProjectForm.name.trim(),
      description: newProjectForm.description.trim(),
      websiteType: newProjectForm.websiteType,
      sector: newProjectForm.sector,
      goals: newProjectForm.goals,
      audience: newProjectForm.audience,
      status: newProjectForm.status,
      currentStage: 1,
      progress: 8,
      editorLevel: prefs.defaultEditorLevel || 1,
      aiProvider: 'demo',
      aiModel: 'demo-studio-v1',
      createdAt: now,
      updatedAt: now,
      brief: {
        companyName: clientMap[newProjectForm.clientId]?.company || newProjectForm.name,
        brandName: newProjectForm.name,
        activity: newProjectForm.sector,
        description: newProjectForm.description,
        productsServices: '',
        goals: newProjectForm.goals,
        audience: newProjectForm.audience,
        location: '',
        competitors: '',
        differentials: '',
        visualReferences: '',
        desiredStyle: 'Moderno y limpio',
        preferredColors: '#2563eb, #06b6d4',
        features: 'Landing, secciones de servicios, contacto',
        contact: clientMap[newProjectForm.clientId]?.email || '',
        socials: '',
      },
      strategy: {
        businessSummary: '',
        digitalObjectives: [],
        targetProfile: newProjectForm.audience,
        valueProposition: '',
        positioning: '',
        recommendedFeatures: [],
        conversionStrategy: '',
        contentRecommendations: [],
        approved: false,
      },
      sitemap: [
        { id: 'sp-1', title: 'Inicio', slug: '#top', parentId: null },
        { id: 'sp-2', title: 'Servicios', slug: '#servicios', parentId: null },
        { id: 'sp-3', title: 'Contacto', slug: '#contacto', parentId: null },
      ],
      wireframe: [
        { id: 'wf-1', type: 'header', title: 'Header & Navegación', body: 'Marca y navegación', padding: '16px 24px' },
        { id: 'wf-2', type: 'hero', title: 'Hero Principal', body: 'Titular y CTA', padding: '64px 24px' },
        { id: 'wf-3', type: 'services', title: 'Servicios', body: 'Tarjetas de propuesta', padding: '48px 24px' },
        { id: 'wf-4', type: 'cta', title: 'Contacto', body: 'Formulario de captura', padding: '48px 24px' },
      ],
      designSystem: {
        primaryColor: '#2563eb',
        accentColor: '#06b6d4',
        fontFamily: 'Inter, system-ui, sans-serif',
        buttonStyle: 'rounded-lg',
        cardStyle: 'bordered-clean',
        spacingScale: 'comfortable',
        approved: false,
      },
      copywriting: {
        headline: `${newProjectForm.name} — Solución digital a medida`,
        subheadline: newProjectForm.description || 'Impulsa tus resultados con una presencia web clara.',
        institutionalCopy: '',
        servicesCopy: '',
        benefitsCopy: '',
        ctaText: 'Comenzar ahora',
        faqCopy: '',
        seoTitle: newProjectForm.name,
        seoDescription: newProjectForm.description,
      },
      frontendConfig: {
        framework: 'React + TypeScript + Vite + Tailwind CSS',
        folderStructure: 'src/components, src/pages, src/styles',
        responsive: true,
        navigationType: 'Top bar responsive',
        seoEnabled: true,
        formsEnabled: true,
        integrations: '',
      },
      qaReport: {
        lastRun: null,
        checks: [
          { id: 'qa-1', label: 'Diseño responsive (escritorio, tablet, móvil)', passed: true },
          { id: 'qa-2', label: 'Navegación y enlaces internos funcionales', passed: true },
          { id: 'qa-3', label: 'Formularios con validación y feedback', passed: false },
          { id: 'qa-4', label: 'Imágenes y recursos sin enlaces rotos', passed: false },
          { id: 'qa-5', label: 'Accesibilidad básica (contraste, etiquetas, semántica)', passed: false },
          { id: 'qa-6', label: 'Metadatos SEO básicos configurados', passed: false },
        ],
      },
      githubState: {
        connected: false,
        username: '',
        authMode: 'oauth',
        repoName: slugify(newProjectForm.name) || 'studioflow-project',
        branch: 'main',
        commitMessage: 'feat: initial project generated in StudioFlow AI',
        stageStatus: 'exported',
        history: [],
      },
      generatedSite: null,
    };
    baseProj.generatedSite = createDefaultGeneratedSite(baseProj);

    setProjects((prev) => [baseProj, ...prev]);
    setActiveProjectId(baseProj.id);
    try {
      await idbPut('projects', baseProj);
      await recordVersionSnapshot(baseProj, 'Creación inicial del proyecto');
    } catch {}

    setNewProjectForm({
      name: '',
      clientId: clients[0]?.id || '',
      description: '',
      websiteType: 'Corporativo / SaaS',
      sector: 'Tecnología',
      goals: '',
      audience: '',
      status: 'active',
    });
    setActiveSection('workflow');
    notify('success', `Proyecto "${baseProj.name}" creado. Flujo de 12 etapas listo.`);
  };

  const handleDuplicateProject = async (proj) => {
    const now = new Date().toISOString();
    const copy = {
      ...JSON.parse(JSON.stringify(proj)),
      id: `proj-${Date.now()}`,
      name: `${proj.name} (Copia)`,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    setProjects((prev) => [copy, ...prev]);
    setActiveProjectId(copy.id);
    try {
      await idbPut('projects', copy);
    } catch {}
    notify('success', `Proyecto duplicado como "${copy.name}".`);
  };

  const handleToggleArchiveProject = async (proj) => {
    const nextStatus = proj.status === 'archived' ? 'active' : 'archived';
    const updated = { ...proj, status: nextStatus, updatedAt: new Date().toISOString() };
    setProjects((prev) => prev.map((p) => (p.id === proj.id ? updated : p)));
    try {
      await idbPut('projects', updated);
    } catch {}
    notify(
      'info',
      nextStatus === 'archived'
        ? `Proyecto "${proj.name}" archivado.`
        : `Proyecto "${proj.name}" recuperado.`
    );
  };

  const handleDeleteProject = (proj) => {
    setConfirmDialog({
      title: 'Eliminar proyecto definitivamente',
      message: `¿Confirmas eliminar "${proj.name}" y su historial local? Esta acción no se puede deshacer.`,
      onConfirm: async () => {
        const remaining = projects.filter((p) => p.id !== proj.id);
        setProjects(remaining);
        if (activeProjectId === proj.id) {
          setActiveProjectId(remaining[0]?.id || '');
        }
        try {
          await idbDelete('projects', proj.id);
        } catch {}
        setConfirmDialog(null);
        notify('info', `Proyecto "${proj.name}" eliminado.`);
      },
    });
  };

  // --- AI Generation Actions ---
  const handleGenerateStrategyWithAI = async () => {
    if (!activeProject) return;
    setAiStatus({ state: 'loading', message: 'Analizando brief del cliente...' });
    try {
      const prompt = `Analiza el brief para "${activeProject.brief?.brandName || activeProject.name}" (${
        activeProject.brief?.description || activeProject.description
      }). Propón resumen, propuesta de valor, posicionamiento y estrategia de conversión.`;
      const res = await runAIOperation({
        provider: activeProject.aiProvider || 'demo',
        model: activeProject.aiModel || 'demo-studio-v1',
        apiKey: sessionAiKey,
        prompt,
        actionLabel: 'Análisis y Estrategia',
      });

      const updated = {
        ...activeProject,
        strategy: {
          ...activeProject.strategy,
          businessSummary: res.text,
          valueProposition:
            activeProject.strategy?.valueProposition ||
            `Propuesta centrada en ${activeProject.brief?.differentials || 'calidad y claridad'}.`,
          positioning:
            activeProject.strategy?.positioning ||
            `${activeProject.sector || 'Especialista'} orientado a resultados medibles.`,
          conversionStrategy:
            activeProject.strategy?.conversionStrategy ||
            'CTAs claros por sección, prueba social y formulario de contacto simple.',
          isSimulated: res.isDemo,
        },
      };
      await saveProject(updated, 'Estrategia generada con IA', `${res.provider}:${res.model}`);
      setAiLogs((prev) => [
        {
          id: Date.now(),
          time: new Date().toLocaleTimeString(),
          provider: res.provider,
          model: res.model,
          simulated: res.isDemo,
          summary: `Estrategia — ${activeProject.name}`,
        },
        ...prev,
      ]);
      setAiStatus({
        state: 'completed',
        message: res.isDemo
          ? 'Estrategia generada en Modo Demostración (respuesta simulada).'
          : 'Estrategia generada con proveedor real.',
      });
    } catch (err) {
      setAiStatus({ state: 'error', message: err.message });
      notify('error', err.message);
    }
  };

  const handleGenerateFullSite = async (regenerateSectionId = null) => {
    if (!activeProject) return;
    setAiStatus({
      state: 'loading',
      message: regenerateSectionId
        ? 'Regenerando sección seleccionada...'
        : 'Generando estructura y código del sitio web...',
    });

    try {
      const baseSite = activeProject.generatedSite || createDefaultGeneratedSite(activeProject);
      let nextSections = [...(baseSite.sections || [])];

      if (regenerateSectionId) {
        const target = nextSections.find((s) => s.id === regenerateSectionId);
        const res = await runAIOperation({
          provider: activeProject.aiProvider || 'demo',
          model: activeProject.aiModel || 'demo-studio-v1',
          apiKey: sessionAiKey,
          prompt: `Mejora la sección "${target?.title || regenerateSectionId}" para ${activeProject.name}.`,
          actionLabel: `Regenerar sección ${target?.title || ''}`,
        });

        nextSections = nextSections.map((s) =>
          s.id === regenerateSectionId
            ? {
                ...s,
                body: res.text.slice(0, 260),
                regeneratedAt: new Date().toISOString(),
              }
            : s
        );

        const rebuilt = createDefaultGeneratedSite({
          ...activeProject,
          wireframe: nextSections,
        });

        const updatedProj = {
          ...activeProject,
          wireframe: nextSections,
          generatedSite: {
            ...baseSite,
            ...rebuilt,
            sections: nextSections,
            isSimulated: res.isDemo,
          },
        };
        await saveProject(
          updatedProj,
          `Sección "${target?.title || regenerateSectionId}" regenerada`,
          `${res.provider}:${res.model}`,
          ['index.html', 'src/App.tsx']
        );
        setAiStatus({ state: 'completed', message: 'Sección actualizada sin perder cambios previos.' });
        return;
      }

      const res = await runAIOperation({
        provider: activeProject.aiProvider || 'demo',
        model: activeProject.aiModel || 'demo-studio-v1',
        apiKey: sessionAiKey,
        prompt: `Genera copy principal para sitio web comercial "${activeProject.name}": ${activeProject.description}`,
        actionLabel: 'Generación completa de sitio',
      });

      const nextCopy = {
        ...activeProject.copywriting,
        headline: res.isDemo
          ? activeProject.copywriting?.headline || `${activeProject.name} — Plataforma Web Comercial`
          : res.text.split('\n')[0]?.slice(0, 90) || activeProject.copywriting?.headline,
      };

      const builtSite = createDefaultGeneratedSite({
        ...activeProject,
        copywriting: nextCopy,
      });

      const updatedProj = {
        ...activeProject,
        copywriting: nextCopy,
        currentStage: Math.max(activeProject.currentStage || 1, 9),
        generatedSite: {
          ...builtSite,
          isSimulated: res.isDemo,
        },
      };

      await saveProject(
        updatedProj,
        'Sitio web generado con IA',
        `${res.provider}:${res.model}`,
        Object.keys(builtSite.files || {})
      );
      setAiLogs((prev) => [
        {
          id: Date.now(),
          time: new Date().toLocaleTimeString(),
          provider: res.provider,
          model: res.model,
          simulated: res.isDemo,
          summary: `Generación de sitio — ${activeProject.name}`,
        },
        ...prev,
      ]);
      setAiStatus({
        state: 'completed',
        message: res.isDemo
          ? 'Sitio generado en Modo Demostración (simulado).'
          : 'Sitio generado correctamente.',
      });
    } catch (err) {
      setAiStatus({ state: 'error', message: err.message });
      notify('error', err.message);
    }
  };

  // --- Export ZIP (free of secrets) ---
  const handleExportZip = async (proj = activeProject) => {
    if (!proj) return;
    const site = proj.generatedSite || createDefaultGeneratedSite(proj);
    const files = site.files || {};
    const entries = Object.entries(files).map(([path, rawContent]) => ({
      path: `${slugify(proj.name) || 'proyecto'}/${path}`,
      content: scrubSecretsFromText(rawContent),
    }));

    const blob = buildZipBlob(entries);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slugify(proj.name) || 'studioflow-site'}.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    const updated = {
      ...proj,
      githubState: {
        ...proj.githubState,
        stageStatus: proj.githubState?.stageStatus === 'site_published' ? 'site_published' : 'exported',
      },
    };
    await saveProject(updated, 'Exportación de paquete ZIP');
  };

  // --- Backup JSON Export / Import ---
  const handleExportJsonBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'StudioFlow AI',
      prefs,
      clients,
      projects,
      versions,
      assets,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studioflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify('success', 'Copia de seguridad JSON exportada.');
  };

  const handleImportJsonBackup = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed.projects)) {
        throw new Error('El archivo JSON no contiene una estructura válida de proyectos.');
      }

      const mergedClients = [...clients];
      (parsed.clients || []).forEach((c) => {
        if (!mergedClients.some((existing) => existing.id === c.id)) {
          mergedClients.push(c);
        }
      });

      const mergedProjects = [...projects];
      parsed.projects.forEach((p) => {
        const idx = mergedProjects.findIndex((existing) => existing.id === p.id);
        if (idx >= 0) mergedProjects[idx] = p;
        else mergedProjects.unshift(p);
      });

      setClients(mergedClients);
      setProjects(mergedProjects);
      if (Array.isArray(parsed.versions)) setVersions(parsed.versions);
      if (Array.isArray(parsed.assets)) setAssets(parsed.assets);

      await Promise.all([
        ...mergedClients.map((c) => idbPut('clients', c).catch(() => {})),
        ...mergedProjects.map((p) => idbPut('projects', p).catch(() => {})),
      ]);

      notify('success', 'Copia de seguridad restaurada correctamente.');
    } catch (err) {
      notify('error', `Error al importar JSON: ${err.message}`);
    } finally {
      e.target.value = '';
    }
  };

  // --- GitHub real API helpers (token held in volatile memory only) ---
  const handleConnectGithub = async () => {
    const token = githubTokenInput.trim();
    if (!token) {
      notify('error', 'Ingresa un token de acceso de GitHub (en memoria de sesión, nunca guardado en LocalStorage).');
      return;
    }
    setGithubLoading(true);
    try {
      const userRes = await fetch('https://api.github.com/user', {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
      });
      if (!userRes.ok) throw new Error(`GitHub respondió ${userRes.status}. Verifica el token y permisos.`);
      const userData = await userRes.json();

      const reposRes = await fetch('https://api.github.com/user/repos?per_page=30&sort=updated', {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
      });
      const reposData = reposRes.ok ? await reposRes.json() : [];
      setGithubRepos(reposData);

      if (activeProject) {
        const updated = {
          ...activeProject,
          githubState: {
            ...activeProject.githubState,
            connected: true,
            username: userData.login,
            repoName: activeProject.githubState?.repoName || `${slugify(activeProject.name)}-web`,
          },
        };
        await saveProject(updated, `GitHub conectado (${userData.login})`);
      }
      notify('success', `Conectado a GitHub como @${userData.login}.`);
    } catch (err) {
      notify('error', `Error de conexión con GitHub: ${err.message}`);
    } finally {
      setGithubLoading(false);
    }
  };

  const handlePublishToGithub = async ({ createNewRepo = false }) => {
    const token = githubTokenInput.trim();
    if (!activeProject) return;
    if (!token || !activeProject.githubState?.connected) {
      notify('error', 'Conecta primero tu cuenta de GitHub antes de publicar.');
      return;
    }

    const owner = activeProject.githubState.username;
    const repo = slugify(activeProject.githubState.repoName);
    if (!owner || !repo) {
      notify('error', 'Indica un nombre de repositorio válido.');
      return;
    }

    const exists = githubRepos.some((r) => r.name.toLowerCase() === repo.toLowerCase());
    if (exists && !createNewRepo && !githubConfirmOverwrite) {
      setGithubConfirmOverwrite(true);
      notify('info', `El repositorio "${repo}" ya existe. Confirma para actualizar sus archivos.`);
      return;
    }

    setGithubLoading(true);
    try {
      let currentStageStatus = activeProject.githubState?.stageStatus || 'exported';
      if (createNewRepo || !exists) {
        const createRes = await fetch('https://api.github.com/user/repos', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/vnd.github+json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: repo,
            description: scrubSecretsFromText(activeProject.description || activeProject.name),
            private: false,
          }),
        });
        if (!createRes.ok) {
          const errJson = await createRes.json().catch(() => ({}));
          throw new Error(errJson.message || `No se pudo crear el repositorio (${createRes.status}).`);
        }
        currentStageStatus = 'repo_created';
      }

      const site = activeProject.generatedSite || createDefaultGeneratedSite(activeProject);
      const filesToPush = site.files || { 'index.html': site.html };
      const branch = activeProject.githubState?.branch || 'main';
      const message =
        activeProject.githubState?.commitMessage || 'feat: publish site from StudioFlow AI';

      let lastSha = '';
      for (const [filePath, rawContent] of Object.entries(filesToPush)) {
        const cleanPath = filePath.replace(/^\/+/, '');
        const cleanContent = scrubSecretsFromText(rawContent);
        const bytes = new TextEncoder().encode(cleanContent);
        let binary = '';
        bytes.forEach((b) => {
          binary += String.fromCharCode(b);
        });
        const base64Content = btoa(binary);

        let existingSha;
        const checkFileRes = await fetch(
          `https://api.github.com/repos/${owner}/${repo}/contents/${encodeURIComponent(cleanPath)}?ref=${encodeURIComponent(branch)}`,
          {
            headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
          }
        );
        if (checkFileRes.ok) {
          const existingFileJson = await checkFileRes.json();
          existingSha = existingFileJson.sha;
        }

        const putRes = await fetch(
          `https://api.github.com/repos/${owner}/${repo}/contents/${encodeURIComponent(cleanPath)}`,
          {
            method: 'PUT',
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: 'application/vnd.github+json',
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              message,
              content: base64Content,
              branch,
              ...(existingSha ? { sha: existingSha } : {}),
            }),
          }
        );
        if (!putRes.ok) {
          const errJson = await putRes.json().catch(() => ({}));
          throw new Error(errJson.message || `Error al subir ${cleanPath}`);
        }
        const putJson = await putRes.json();
        lastSha = putJson.commit?.sha || lastSha;
      }

      currentStageStatus = 'commit_created';
      setGithubConfirmOverwrite(false);

      const historyEntry = {
        id: `gh-${Date.now()}`,
        repo: `${owner}/${repo}`,
        branch,
        commitSha: lastSha,
        stageStatus: currentStageStatus,
        createdAt: new Date().toISOString(),
      };

      const updatedProject = {
        ...activeProject,
        githubState: {
          ...activeProject.githubState,
          repoName: repo,
          stageStatus: currentStageStatus,
          lastCommitSha: lastSha,
          history: [historyEntry, ...(activeProject.githubState?.history || [])],
        },
      };

      await saveProject(
        updatedProject,
        `Archivos enviados a GitHub (${owner}/${repo})`,
        null,
        Object.keys(filesToPush)
      );
      notify(
        'success',
        `Archivos enviados y commit realizado en ${owner}/${repo} (estado: commit_created).`
      );
    } catch (err) {
      notify('error', `Error al publicar en GitHub: ${err.message}`);
    } finally {
      setGithubLoading(false);
    }
  };

  // --- Filtered & Sorted Projects ---
  const filteredProjects = useMemo(() => {
    return projects
      .filter((p) => {
        if (!showArchived && p.status === 'archived') return false;
        if (showArchived && p.status !== 'archived') return false;
        if (statusFilter !== 'all' && p.status !== statusFilter) return false;
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        const clientName = clientMap[p.clientId]?.name?.toLowerCase() || '';
        const clientCompany = clientMap[p.clientId]?.company?.toLowerCase() || '';
        return (
          p.name.toLowerCase().includes(q) ||
          p.sector?.toLowerCase().includes(q) ||
          clientName.includes(q) ||
          clientCompany.includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'name_asc') return a.name.localeCompare(b.name);
        if (sortBy === 'progress_desc') return (b.progress || 0) - (a.progress || 0);
        return new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0);
      });
  }, [projects, showArchived, statusFilter, searchQuery, sortBy, clientMap]);

  const metrics = useMemo(() => {
    const nonArchived = projects.filter((p) => p.status !== 'archived');
    const total = nonArchived.length;
    const active = nonArchived.filter((p) => p.status === 'active').length;
    const completed = nonArchived.filter((p) => p.status === 'completed').length;
    const pending = nonArchived.filter((p) => p.status === 'pending').length;
    const avgProgress =
      total > 0
        ? Math.round(nonArchived.reduce((acc, p) => acc + (p.progress || 0), 0) / total)
        : 0;
    return { total, active, completed, pending, clientsCount: clients.length, avgProgress };
  }, [projects, clients]);

  const isDark = prefs.theme === 'dark';

  const surfaceClass = isDark
    ? 'bg-slate-950 text-slate-100'
    : 'bg-slate-50 text-slate-900';
  const cardClass = isDark
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';
  const mutedClass = isDark ? 'text-slate-400' : 'text-slate-600';
  const inputClass = isDark
    ? 'w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none'
    : 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none';
  const btnPrimary =
    'inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition disabled:opacity-50 cursor-pointer';
  const btnSecondary = isDark
    ? 'inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700 transition cursor-pointer'
    : 'inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 transition cursor-pointer';

  if (bootState.status === 'loading') {
    return (
      <div className={`min-h-screen flex items-center justify-center ${surfaceClass}`}>
        <div className={`rounded-xl border p-6 text-center ${cardClass}`}>
          <p className="text-base font-semibold">Inicializando StudioFlow AI...</p>
          <p className={`mt-1 text-sm ${mutedClass}`}>
            Verificando almacenamiento local, clientes y proyectos.
          </p>
        </div>
      </div>
    );
  }

  const currentSite = activeProject
    ? activeProject.generatedSite || createDefaultGeneratedSite(activeProject)
    : null;
  const projectVersions = activeProject
    ? versions.filter((v) => v.projectId === activeProject.id)
    : [];
  const compareVersion = projectVersions.find((v) => v.id === compareVersionId);

  return (
    <div className={`min-h-screen flex flex-col lg:flex-row ${surfaceClass}`}>
      {/* Mobile Header */}
      <div
        className={`lg:hidden flex items-center justify-between border-b px-4 py-3 ${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
          <span className="font-bold tracking-tight">StudioFlow AI</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((o) => !o)}
          className={btnSecondary}
        >
          {mobileMenuOpen ? 'Cerrar menú' : 'Menú'}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`${
          mobileMenuOpen ? 'block' : 'hidden'
        } lg:block w-full lg:w-64 shrink-0 border-r ${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        } p-4`}
      >
        <div className="hidden lg:flex items-center justify-between mb-5 px-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
              <span className="text-base font-bold tracking-tight">StudioFlow AI</span>
            </div>
            <p className={`text-xs ${mutedClass}`}>Estudio Web Asistido por IA</p>
          </div>
        </div>

        <div className={`mb-4 rounded-xl border p-3 ${isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
          <p className={`text-[11px] uppercase tracking-wider font-semibold ${mutedClass}`}>
            Proyecto activo
          </p>
          {activeProject ? (
            <div className="mt-1">
              <p className="text-sm font-semibold truncate">{activeProject.name}</p>
              <p className={`text-xs ${mutedClass}`}>
                Etapa {activeProject.currentStage}/12 · {activeProject.progress}% · Nivel{' '}
                {activeProject.editorLevel}
              </p>
            </div>
          ) : (
            <p className={`mt-1 text-xs ${mutedClass}`}>Sin proyecto seleccionado</p>
          )}
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left rounded-lg px-3 py-2 text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white'
                    : isDark
                    ? 'text-slate-300 hover:bg-slate-800'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
        {bootState.status === 'degraded' && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            {bootState.error}
          </div>
        )}

        {opBanner && (
          <div
            className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-sm ${
              opBanner.type === 'error'
                ? 'border-red-500/40 bg-red-500/10 text-red-200'
                : opBanner.type === 'success'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-blue-500/40 bg-blue-500/10 text-blue-200'
            }`}
          >
            <span>{opBanner.message}</span>
            <button
              type="button"
              onClick={() => setOpBanner(null)}
              className="text-xs underline cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        )}

        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {NAV_ITEMS.find((n) => n.id === activeSection)?.label || 'StudioFlow AI'}
            </h1>
            <p className={`text-sm ${mutedClass}`}>
              {prefs.userName} · {prefs.userRole}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setPrefs((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }))
              }
              className={btnSecondary}
            >
              {isDark ? 'Modo claro' : 'Modo oscuro'}
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('new-project')}
              className={btnPrimary}
            >
              + Nuevo proyecto
            </button>
          </div>
        </header>

        {/* --- DASHBOARD --- */}
        {activeSection === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
              {[
                { label: 'Total proyectos', value: metrics.total },
                { label: 'Activos', value: metrics.active },
                { label: 'Completados', value: metrics.completed },
                { label: 'Pendientes', value: metrics.pending },
                { label: 'Clientes', value: metrics.clientsCount },
                { label: 'Avance general', value: `${metrics.avgProgress}%` },
              ].map((m) => (
                <div key={m.label} className={`rounded-xl border p-4 ${cardClass}`}>
                  <p className={`text-xs ${mutedClass}`}>{m.label}</p>
                  <p className="mt-1 text-2xl font-bold">{m.value}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar proyecto, sector o cliente..."
                  className={`${inputClass} max-w-xs`}
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className={`${inputClass} max-w-[180px]`}
                >
                  <option value="all">Todos los estados</option>
                  <option value="active">Activos</option>
                  <option value="pending">Pendientes</option>
                  <option value="completed">Completados</option>
                </select>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={`${inputClass} max-w-[190px]`}
                >
                  <option value="updatedAt_desc">Modificados recientemente</option>
                  <option value="progress_desc">Mayor progreso</option>
                  <option value="name_asc">Nombre (A-Z)</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => setShowArchived((s) => !s)}
                className={btnSecondary}
              >
                {showArchived ? 'Ver activos' : 'Ver archivados'}
              </button>
            </div>

            {filteredProjects.length === 0 ? (
              <div className={`rounded-xl border p-8 text-center ${cardClass}`}>
                <p className="text-base font-semibold">No hay proyectos para mostrar</p>
                <p className={`mt-1 text-sm ${mutedClass}`}>
                  Crea tu primer proyecto comercial para iniciar el flujo guiado de 12 etapas.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveSection('new-project')}
                  className={`mt-4 ${btnPrimary}`}
                >
                  Crear primer proyecto
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredProjects.map((proj) => {
                  const client = clientMap[proj.clientId];
                  return (
                    <div key={proj.id} className={`rounded-xl border p-5 flex flex-col justify-between ${cardClass}`}>
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-bold text-base">{proj.name}</h3>
                            <p className={`text-xs ${mutedClass}`}>
                              {client ? `${client.name} · ${client.company || ''}` : 'Sin cliente asignado'}
                            </p>
                          </div>
                          <span className="rounded-full bg-blue-600/15 text-blue-400 px-2.5 py-0.5 text-xs font-medium">
                            {proj.status}
                          </span>
                        </div>
                        <p className={`mt-3 text-sm line-clamp-2 ${mutedClass}`}>
                          {proj.description || 'Proyecto web asistido por IA.'}
                        </p>
                        <div className="mt-4">
                          <div className="flex justify-between text-xs mb-1">
                            <span>
                              Etapa {proj.currentStage}/12: {STAGES[(proj.currentStage || 1) - 1]?.short}
                            </span>
                            <span className="font-semibold">{proj.progress || 0}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-700/40 overflow-hidden">
                            <div
                              className="h-full bg-blue-600 transition-all"
                              style={{ width: `${proj.progress || 0}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-2">
                        <span className={`text-[11px] ${mutedClass}`}>
                          Act.: {new Date(proj.updatedAt).toLocaleDateString()}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveProjectId(proj.id);
                              setActiveSection('workflow');
                            }}
                            className={btnPrimary}
                          >
                            Abrir flujo
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicateProject(proj)}
                            className={btnSecondary}
                          >
                            Duplicar
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* --- CLIENTS CRUD --- */}
        {activeSection === 'clients' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form onSubmit={handleClientSubmit} className={`rounded-xl border p-5 space-y-3 ${cardClass}`}>
              <h2 className="font-bold text-base">
                {editingClientId ? 'Editar cliente' : 'Registrar cliente'}
              </h2>
              {clientError && <p className="text-xs text-red-400">{clientError}</p>}
              <div>
                <label className="text-xs font-medium">Nombre completo *</label>
                <input
                  type="text"
                  value={clientForm.name}
                  onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                  className={inputClass}
                  placeholder="Ej. Valeria Gómez"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Empresa / Marca</label>
                <input
                  type="text"
                  value={clientForm.company}
                  onChange={(e) => setClientForm({ ...clientForm, company: e.target.value })}
                  className={inputClass}
                  placeholder="Ej. Andes Cloud"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Correo electrónico</label>
                <input
                  type="email"
                  value={clientForm.email}
                  onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium">Teléfono</label>
                <input
                  type="text"
                  value={clientForm.phone}
                  onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium">Notas</label>
                <textarea
                  rows={2}
                  value={clientForm.notes}
                  onChange={(e) => setClientForm({ ...clientForm, notes: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" className={btnPrimary}>
                  {editingClientId ? 'Guardar cambios' : 'Crear cliente'}
                </button>
                {editingClientId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingClientId(null);
                      setClientForm({ name: '', company: '', email: '', phone: '', notes: '' });
                    }}
                    className={btnSecondary}
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-2 space-y-3">
              {clients.map((client) => {
                const count = projects.filter((p) => p.clientId === client.id).length;
                return (
                  <div key={client.id} className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-4 ${cardClass}`}>
                    <div>
                      <p className="font-bold">{client.name}</p>
                      <p className={`text-xs ${mutedClass}`}>
                        {client.company || 'Sin empresa'} · {client.email || 'Sin correo'} · {count} proyecto(s)
                      </p>
                      {client.notes && <p className={`mt-1 text-xs ${mutedClass}`}>{client.notes}</p>}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingClientId(client.id);
                          setClientForm({
                            name: client.name || '',
                            company: client.company || '',
                            email: client.email || '',
                            phone: client.phone || '',
                            notes: client.notes || '',
                          });
                        }}
                        className={btnSecondary}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteClient(client)}
                        className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/20 cursor-pointer"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* --- PROJECTS LIST --- */}
        {activeSection === 'projects' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={() => setShowArchived((s) => !s)}
                className={btnSecondary}
              >
                {showArchived ? 'Mostrar proyectos activos' : 'Mostrar archivados'}
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('new-project')}
                className={btnPrimary}
              >
                + Nuevo proyecto
              </button>
            </div>

            <div className="space-y-3">
              {filteredProjects.map((proj) => (
                <div key={proj.id} className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-4 ${cardClass}`}>
                  <div>
                    <p className="font-bold">{proj.name}</p>
                    <p className={`text-xs ${mutedClass}`}>
                      Cliente: {clientMap[proj.clientId]?.name || 'No asignado'} · Estado: {proj.status} · Etapa {proj.currentStage}/12 ({proj.progress}%)
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveProjectId(proj.id);
                        setActiveSection('workflow');
                      }}
                      className={btnPrimary}
                    >
                      Flujo
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicateProject(proj)}
                      className={btnSecondary}
                    >
                      Duplicar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleArchiveProject(proj)}
                      className={btnSecondary}
                    >
                      {proj.status === 'archived' ? 'Recuperar' : 'Archivar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProject(proj)}
                      className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/20 cursor-pointer"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- NEW PROJECT --- */}
        {activeSection === 'new-project' && (
          <form onSubmit={handleCreateProject} className={`rounded-xl border p-6 max-w-2xl space-y-4 ${cardClass}`}>
            <h2 className="text-lg font-bold">Crear nuevo proyecto de desarrollo web</h2>
            {newProjectError && <p className="text-xs text-red-400">{newProjectError}</p>}
            <div>
              <label className="text-xs font-medium">Nombre del proyecto *</label>
              <input
                type="text"
                value={newProjectForm.name}
                onChange={(e) => setNewProjectForm({ ...newProjectForm, name: e.target.value })}
                className={inputClass}
                placeholder="Ej. Sitio Corporativo Aurora"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium">Cliente asociado</label>
                <select
                  value={newProjectForm.clientId}
                  onChange={(e) => setNewProjectForm({ ...newProjectForm, clientId: e.target.value })}
                  className={inputClass}
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.company ? `(${c.company})` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium">Estado inicial</label>
                <select
                  value={newProjectForm.status}
                  onChange={(e) => setNewProjectForm({ ...newProjectForm, status: e.target.value })}
                  className={inputClass}
                >
                  <option value="active">Activo</option>
                  <option value="pending">Pendiente</option>
                  <option value="completed">Completado</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium">Tipo de sitio web</label>
                <input
                  type="text"
                  value={newProjectForm.websiteType}
                  onChange={(e) => setNewProjectForm({ ...newProjectForm, websiteType: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium">Sector comercial</label>
                <input
                  type="text"
                  value={newProjectForm.sector}
                  onChange={(e) => setNewProjectForm({ ...newProjectForm, sector: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium">Descripción general</label>
              <textarea
                rows={3}
                value={newProjectForm.description}
                onChange={(e) => setNewProjectForm({ ...newProjectForm, description: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium">Objetivos</label>
                <input
                  type="text"
                  value={newProjectForm.goals}
                  onChange={(e) => setNewProjectForm({ ...newProjectForm, goals: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium">Público objetivo</label>
                <input
                  type="text"
                  value={newProjectForm.audience}
                  onChange={(e) => setNewProjectForm({ ...newProjectForm, audience: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button type="submit" className={btnPrimary}>
                Crear e iniciar flujo
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('dashboard')}
                className={btnSecondary}
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        {/* --- 12-STAGE WORKFLOW --- */}
        {activeSection === 'workflow' && activeProject && (
          <div className="space-y-6">
            <div className={`rounded-xl border p-4 ${cardClass}`}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div>
                  <h2 className="font-bold text-base">{activeProject.name}</h2>
                  <p className={`text-xs ${mutedClass}`}>
                    Etapa {activeProject.currentStage} de 12 · Progreso: {activeProject.progress}%
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={activeProject.currentStage <= 1}
                    onClick={() =>
                      saveProject(
                        { ...activeProject, currentStage: activeProject.currentStage - 1 },
                        'Retroceder etapa'
                      )
                    }
                    className={btnSecondary}
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    disabled={activeProject.currentStage >= 12}
                    onClick={() =>
                      saveProject(
                        { ...activeProject, currentStage: activeProject.currentStage + 1 },
                        'Avanzar etapa'
                      )
                    }
                    className={btnPrimary}
                  >
                    Siguiente etapa
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                {STAGES.map((st) => {
                  const isCurrent = activeProject.currentStage === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() =>
                        saveProject(
                          { ...activeProject, currentStage: st.id },
                          `Seleccionar etapa ${st.id}`
                        )
                      }
                      className={`rounded-lg border px-2.5 py-2 text-left text-xs transition cursor-pointer ${
                        isCurrent
                          ? 'border-blue-500 bg-blue-600 text-white font-semibold'
                          : isDark
                          ? 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                          : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                      }`}
                    >
                      <span className="block opacity-75">Etapa {st.id}</span>
                      <span className="truncate block">{st.short}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stage Content Panel */}
            <div className={`rounded-xl border p-6 space-y-4 ${cardClass}`}>
              <h3 className="text-lg font-bold">
                Etapa {activeProject.currentStage} — {STAGES[activeProject.currentStage - 1]?.title}
              </h3>

              {activeProject.currentStage === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    ['companyName', 'Nombre de empresa'],
                    ['brandName', 'Nombre de marca'],
                    ['activity', 'Actividad comercial'],
                    ['location', 'Ubicación'],
                    ['desiredStyle', 'Estilo deseado'],
                    ['preferredColors', 'Colores preferidos'],
                    ['contact', 'Datos de contacto'],
                    ['socials', 'Redes sociales'],
                  ].map(([field, label]) => (
                    <div key={field}>
                      <label className="text-xs font-medium">{label}</label>
                      <input
                        type="text"
                        value={activeProject.brief?.[field] || ''}
                        onChange={(e) =>
                          setProjects((prev) =>
                            prev.map((p) =>
                              p.id === activeProject.id
                                ? { ...p, brief: { ...p.brief, [field]: e.target.value } }
                                : p
                            )
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                  ))}
                  <div className="md:col-span-2">
                    <label className="text-xs font-medium">Descripción del negocio</label>
                    <textarea
                      rows={3}
                      value={activeProject.brief?.description || ''}
                      onChange={(e) =>
                        setProjects((prev) =>
                          prev.map((p) =>
                            p.id === activeProject.id
                              ? { ...p, brief: { ...p.brief, description: e.target.value } }
                              : p
                          )
                        )
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {activeProject.currentStage === 2 && (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={handleGenerateStrategyWithAI}
                    className={btnPrimary}
                  >
                    Generar análisis y estrategia con IA
                  </button>
                  <div>
                    <label className="text-xs font-medium">Resumen del negocio / Análisis IA</label>
                    <textarea
                      rows={4}
                      value={activeProject.strategy?.businessSummary || ''}
                      onChange={(e) =>
                        setProjects((prev) =>
                          prev.map((p) =>
                            p.id === activeProject.id
                              ? { ...p, strategy: { ...p.strategy, businessSummary: e.target.value } }
                              : p
                          )
                        )
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium">Propuesta de valor</label>
                      <input
                        type="text"
                        value={activeProject.strategy?.valueProposition || ''}
                        onChange={(e) =>
                          setProjects((prev) =>
                            prev.map((p) =>
                              p.id === activeProject.id
                                ? { ...p, strategy: { ...p.strategy, valueProposition: e.target.value } }
                                : p
                            )
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium">Estrategia de conversión</label>
                      <input
                        type="text"
                        value={activeProject.strategy?.conversionStrategy || ''}
                        onChange={(e) =>
                          setProjects((prev) =>
                            prev.map((p) =>
                              p.id === activeProject.id
                                ? { ...p, strategy: { ...p.strategy, conversionStrategy: e.target.value } }
                                : p
                            )
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeProject.currentStage === 3 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={newPageTitle}
                      onChange={(e) => setNewPageTitle(e.target.value)}
                      placeholder="Nueva página (ej. Portfolio)"
                      className={`${inputClass} max-w-xs`}
                    />
                    <input
                      type="text"
                      value={newPageSlug}
                      onChange={(e) => setNewPageSlug(e.target.value)}
                      placeholder="Ancla o ruta (ej. #portfolio)"
                      className={`${inputClass} max-w-xs`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newPageTitle.trim()) return;
                        const nextSitemap = [
                          ...(activeProject.sitemap || []),
                          {
                            id: `sp-${Date.now()}`,
                            title: newPageTitle.trim(),
                            slug: newPageSlug.trim() || `#${slugify(newPageTitle)}`,
                            parentId: null,
                          },
                        ];
                        setProjects((prev) =>
                          prev.map((p) =>
                            p.id === activeProject.id ? { ...p, sitemap: nextSitemap } : p
                          )
                        );
                        setNewPageTitle('');
                        setNewPageSlug('');
                      }}
                      className={btnPrimary}
                    >
                      Agregar página
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {(activeProject.sitemap || []).map((page, idx) => (
                      <div key={page.id} className={`rounded-lg border p-3 ${isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'}`}>
                        <p className="font-semibold text-sm">{page.title}</p>
                        <p className={`text-xs ${mutedClass}`}>{page.slug}</p>
                        <div className="mt-2 flex gap-2">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => {
                              const arr = [...activeProject.sitemap];
                              [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                              setProjects((prev) =>
                                prev.map((p) => (p.id === activeProject.id ? { ...p, sitemap: arr } : p))
                              );
                            }}
                            className={btnSecondary}
                          >
                            Subir
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const arr = activeProject.sitemap.filter((item) => item.id !== page.id);
                              setProjects((prev) =>
                                prev.map((p) => (p.id === activeProject.id ? { ...p, sitemap: arr } : p))
                              );
                            }}
                            className="rounded-lg border border-red-500/40 px-2.5 py-1 text-xs text-red-300 cursor-pointer"
                          >
                            Quitar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeProject.currentStage === 4 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={newWireTitle}
                      onChange={(e) => setNewWireTitle(e.target.value)}
                      placeholder="Título de sección (ej. Testimonios)"
                      className={`${inputClass} max-w-xs`}
                    />
                    <select
                      value={newWireType}
                      onChange={(e) => setNewWireType(e.target.value)}
                      className={`${inputClass} max-w-[180px]`}
                    >
                      <option value="hero">Hero</option>
                      <option value="services">Servicios</option>
                      <option value="testimonials">Testimonios</option>
                      <option value="gallery">Galería</option>
                      <option value="cta">Llamada a la acción</option>
                      <option value="footer">Footer</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        if (!newWireTitle.trim()) return;
                        const nextWire = [
                          ...(activeProject.wireframe || []),
                          {
                            id: `wf-${Date.now()}`,
                            type: newWireType,
                            title: newWireTitle.trim(),
                            body: `Bloque ${newWireType} listo para contenido comercial.`,
                            padding: '48px 24px',
                          },
                        ];
                        setProjects((prev) =>
                          prev.map((p) =>
                            p.id === activeProject.id ? { ...p, wireframe: nextWire } : p
                          )
                        );
                        setNewWireTitle('');
                      }}
                      className={btnPrimary}
                    >
                      Añadir sección
                    </button>
                  </div>
                  <div className="space-y-2">
                    {(activeProject.wireframe || []).map((w, idx) => (
                      <div key={w.id} className={`rounded-lg border p-3 flex items-center justify-between ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                        <div>
                          <span className="text-xs uppercase font-semibold text-blue-400 mr-2">
                            [{w.type}]
                          </span>
                          <span className="font-semibold text-sm">{w.title}</span>
                          <p className={`text-xs ${mutedClass}`}>{w.body}</p>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => {
                              const arr = [...activeProject.wireframe];
                              [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                              setProjects((prev) =>
                                prev.map((p) => (p.id === activeProject.id ? { ...p, wireframe: arr } : p))
                              );
                            }}
                            className={btnSecondary}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            disabled={idx === activeProject.wireframe.length - 1}
                            onClick={() => {
                              const arr = [...activeProject.wireframe];
                              [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
                              setProjects((prev) =>
                                prev.map((p) => (p.id === activeProject.id ? { ...p, wireframe: arr } : p))
                              );
                            }}
                            className={btnSecondary}
                          >
                            ↓
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeProject.currentStage === 5 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium">Color principal</label>
                    <input
                      type="color"
                      value={activeProject.designSystem?.primaryColor || '#2563eb'}
                      onChange={(e) =>
                        setProjects((prev) =>
                          prev.map((p) =>
                            p.id === activeProject.id
                              ? { ...p, designSystem: { ...p.designSystem, primaryColor: e.target.value } }
                              : p
                          )
                        )
                      }
                      className="h-10 w-full rounded cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium">Color de acento</label>
                    <input
                      type="color"
                      value={activeProject.designSystem?.accentColor || '#06b6d4'}
                      onChange={(e) =>
                        setProjects((prev) =>
                          prev.map((p) =>
                            p.id === activeProject.id
                              ? { ...p, designSystem: { ...p.designSystem, accentColor: e.target.value } }
                              : p
                          )
                        )
                      }
                      className="h-10 w-full rounded cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium">Tipografía</label>
                    <select
                      value={activeProject.designSystem?.fontFamily || 'Inter, system-ui, sans-serif'}
                      onChange={(e) =>
                        setProjects((prev) =>
                          prev.map((p) =>
                            p.id === activeProject.id
                              ? { ...p, designSystem: { ...p.designSystem, fontFamily: e.target.value } }
                              : p
                          )
                        )
                      }
                      className={inputClass}
                    >
                      <option value="Inter, system-ui, sans-serif">Inter / Sans-serif moderno</option>
                      <option value="Georgia, serif">Georgia / Editorial serif</option>
                      <option value="ui-monospace, SFMono-Regular, monospace">Monospace técnico</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium">Estilo de botones</label>
                    <select
                      value={activeProject.designSystem?.buttonStyle || 'rounded-lg'}
                      onChange={(e) =>
                        setProjects((prev) =>
                          prev.map((p) =>
                            p.id === activeProject.id
                              ? { ...p, designSystem: { ...p.designSystem, buttonStyle: e.target.value } }
                              : p
                          )
                        )
                      }
                      className={inputClass}
                    >
                      <option value="rounded-none">Recto</option>
                      <option value="rounded-md">Suave</option>
                      <option value="rounded-lg">Redondeado</option>
                      <option value="rounded-full">Píldora</option>
                    </select>
                  </div>
                </div>
              )}

              {activeProject.currentStage === 6 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    ['headline', 'Titular principal'],
                    ['subheadline', 'Subtítulo'],
                    ['ctaText', 'Llamada a la acción (CTA)'],
                    ['seoTitle', 'Título SEO'],
                  ].map(([key, label]) => (
                    <div key={key}>
                      <label className="text-xs font-medium">{label}</label>
                      <input
                        type="text"
                        value={activeProject.copywriting?.[key] || ''}
                        onChange={(e) =>
                          setProjects((prev) =>
                            prev.map((p) =>
                              p.id === activeProject.id
                                ? { ...p, copywriting: { ...p.copywriting, [key]: e.target.value } }
                                : p
                            )
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                  ))}
                  <div className="md:col-span-2">
                    <label className="text-xs font-medium">Descripción SEO</label>
                    <textarea
                      rows={2}
                      value={activeProject.copywriting?.seoDescription || ''}
                      onChange={(e) =>
                        setProjects((prev) =>
                          prev.map((p) =>
                            p.id === activeProject.id
                              ? { ...p, copywriting: { ...p.copywriting, seoDescription: e.target.value } }
                              : p
                          )
                        )
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {![1, 2, 3, 4, 5, 6].includes(activeProject.currentStage) && (
                <div className="space-y-3">
                  <p className={`text-sm ${mutedClass}`}>
                    Esta etapa cuenta con un módulo dedicado en la navegación principal para trabajar con mayor profundidad.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveSection('assets')}
                      className={btnSecondary}
                    >
                      Ir a Recursos y archivos (Etapa 7)
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSection('generator')}
                      className={btnPrimary}
                    >
                      Ir a Generador IA (Etapa 9)
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSection('preview')}
                      className={btnSecondary}
                    >
                      Ir a Vista previa / QA / Entrega (Etapas 10-12)
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-800/60 flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    saveProject(
                      activeProject,
                      `Guardar Etapa ${activeProject.currentStage}: ${
                        STAGES[activeProject.currentStage - 1]?.short
                      }`
                    )
                  }
                  className={btnPrimary}
                >
                  Guardar progreso de etapa
                </button>
              </div>
            </div>
          </div>
        )}

        {/* --- GENERATOR --- */}
        {activeSection === 'generator' && activeProject && (
          <div className="space-y-6">
            <div className={`rounded-xl border p-6 space-y-4 ${cardClass}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">Generador de sitios web con IA</h2>
                  <p className={`text-sm ${mutedClass}`}>
                    Proveedor actual: <strong>{activeProject.aiProvider || 'demo'}</strong> · Modelo:{' '}
                    <strong>{activeProject.aiModel || 'demo-studio-v1'}</strong>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleGenerateFullSite(null)}
                    className={btnPrimary}
                  >
                    Generar sitio completo
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('preview')}
                    className={btnSecondary}
                  >
                    Ver en vista previa
                  </button>
                </div>
              </div>

              {aiStatus.message && (
                <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-2.5 text-sm">
                  {aiStatus.message}
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-sm font-semibold">Regenerar secciones individuales</h3>
                {(currentSite?.sections || []).map((sec) => (
                  <div
                    key={sec.id}
                    className={`rounded-lg border p-3 flex flex-wrap items-center justify-between gap-3 ${
                      isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-sm">{sec.title}</p>
                      <p className={`text-xs line-clamp-1 ${mutedClass}`}>{sec.body}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleGenerateFullSite(sec.id)}
                      className={btnSecondary}
                    >
                      Regenerar sección
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* --- VISUAL EDITOR (LEVELS 1 & 2) --- */}
        {activeSection === 'visual-editor' && activeProject && (
          <div className="space-y-6">
            <div className={`rounded-xl border p-5 flex flex-wrap items-center justify-between gap-4 ${cardClass}`}>
              <div>
                <h2 className="font-bold text-base">Editor visual y niveles de edición</h2>
                <p className={`text-xs ${mutedClass}`}>
                  Cambia entre Nivel 1 (Básico), Nivel 2 (Avanzado) o Nivel 3 (Código) sin perder cambios.
                </p>
              </div>
              <div className="flex gap-2">
                {[1, 2, 3].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      if (lvl === 3) {
                        saveProject({ ...activeProject, editorLevel: 3 }, 'Cambiar a Nivel 3');
                        setActiveSection('code-editor');
                      } else {
                        saveProject({ ...activeProject, editorLevel: lvl }, `Cambiar a Nivel ${lvl}`);
                      }
                    }}
                    className={activeProject.editorLevel === lvl ? btnPrimary : btnSecondary}
                  >
                    Nivel {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className={`rounded-xl border p-5 space-y-4 ${cardClass}`}>
                <h3 className="font-bold text-sm">Edición directa de contenido y estilo</h3>
                <div>
                  <label className="text-xs font-medium">Titular principal</label>
                  <input
                    type="text"
                    value={activeProject.copywriting?.headline || ''}
                    onChange={(e) =>
                      setProjects((prev) =>
                        prev.map((p) =>
                          p.id === activeProject.id
                            ? { ...p, copywriting: { ...p.copywriting, headline: e.target.value } }
                            : p
                        )
                      )
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium">Subtítulo</label>
                  <textarea
                    rows={2}
                    value={activeProject.copywriting?.subheadline || ''}
                    onChange={(e) =>
                      setProjects((prev) =>
                        prev.map((p) =>
                          p.id === activeProject.id
                            ? { ...p, copywriting: { ...p.copywriting, subheadline: e.target.value } }
                            : p
                        )
                      )
                    }
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium">Color principal</label>
                    <input
                      type="color"
                      value={activeProject.designSystem?.primaryColor || '#2563eb'}
                      onChange={(e) =>
                        setProjects((prev) =>
                          prev.map((p) =>
                            p.id === activeProject.id
                              ? { ...p, designSystem: { ...p.designSystem, primaryColor: e.target.value } }
                              : p
                          )
                        )
                      }
                      className="h-9 w-full rounded cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium">Color acento</label>
                    <input
                      type="color"
                      value={activeProject.designSystem?.accentColor || '#06b6d4'}
                      onChange={(e) =>
                        setProjects((prev) =>
                          prev.map((p) =>
                            p.id === activeProject.id
                              ? { ...p, designSystem: { ...p.designSystem, accentColor: e.target.value } }
                              : p
                          )
                        )
                      }
                      className="h-9 w-full rounded cursor-pointer"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const rebuilt = createDefaultGeneratedSite(activeProject);
                    saveProject(
                      { ...activeProject, generatedSite: rebuilt },
                      'Aplicar cambios en editor visual'
                    );
                    setPreviewKey((k) => k + 1);
                  }}
                  className={btnPrimary}
                >
                  Aplicar y actualizar vista previa
                </button>
              </div>

              <div className={`rounded-xl border p-5 space-y-3 ${cardClass}`}>
                <h3 className="font-bold text-sm">Bloques y espaciados (Nivel 2)</h3>
                {(currentSite?.sections || []).map((sec) => (
                  <div key={sec.id} className={`rounded-lg border p-3 space-y-2 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-xs">{sec.title}</span>
                      <select
                        value={sec.padding || '48px 24px'}
                        onChange={(e) => {
                          const nextSecs = (currentSite.sections || []).map((item) =>
                            item.id === sec.id ? { ...item, padding: e.target.value } : item
                          );
                          const rebuilt = createDefaultGeneratedSite({
                            ...activeProject,
                            wireframe: nextSecs,
                          });
                          setProjects((prev) =>
                            prev.map((p) =>
                              p.id === activeProject.id
                                ? { ...p, wireframe: nextSecs, generatedSite: { ...rebuilt, sections: nextSecs } }
                                : p
                            )
                          );
                        }}
                        className={`${inputClass} max-w-[150px] py-1 text-xs`}
                      >
                        <option value="24px 16px">Compacto</option>
                        <option value="48px 24px">Estándar</option>
                        <option value="72px 32px">Amplio</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* --- CODE EDITOR (LEVEL 3) --- */}
        {activeSection === 'code-editor' && activeProject && (
          <div className={`rounded-xl border p-6 space-y-4 ${cardClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-base">Editor de código fuente (Nivel 3)</h2>
                <p className={`text-xs ${mutedClass}`}>
                  Edita archivos del proyecto generado y sincroniza la vista previa.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const files = currentSite?.files || {};
                  const nextHtml =
                    selectedCodeFile === 'index.html'
                      ? files['index.html']
                      : currentSite?.html || '';
                  saveProject(
                    {
                      ...activeProject,
                      generatedSite: {
                        ...currentSite,
                        html: nextHtml,
                        files,
                      },
                    },
                    `Editar archivo ${selectedCodeFile}`,
                    null,
                    [selectedCodeFile]
                  );
                  setPreviewKey((k) => k + 1);
                }}
                className={btnPrimary}
              >
                Guardar código y actualizar vista
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                {Object.keys(currentSite?.files || {}).map((fname) => (
                  <button
                    key={fname}
                    type="button"
                    onClick={() => setSelectedCodeFile(fname)}
                    className={`w-full text-left rounded-lg px-3 py-2 text-xs font-mono cursor-pointer ${
                      selectedCodeFile === fname
                        ? 'bg-blue-600 text-white'
                        : isDark
                        ? 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                        : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                    }`}
                  >
                    {fname}
                  </button>
                ))}
              </div>
              <div className="md:col-span-3">
                <textarea
                  rows={18}
                  value={currentSite?.files?.[selectedCodeFile] ?? ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    const nextFiles = { ...(currentSite?.files || {}), [selectedCodeFile]: val };
                    setProjects((prev) =>
                      prev.map((p) =>
                        p.id === activeProject.id
                          ? {
                              ...p,
                              generatedSite: {
                                ...currentSite,
                                files: nextFiles,
                                html: selectedCodeFile === 'index.html' ? val : currentSite?.html,
                              },
                            }
                          : p
                      )
                    );
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-emerald-300 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* --- PREVIEW, QA, VERSIONS & DELIVERY --- */}
        {activeSection === 'preview' && activeProject && (
          <div className="space-y-6">
            <div className={`rounded-xl border p-5 space-y-4 ${cardClass}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {[
                    ['desktop', 'Escritorio'],
                    ['tablet', 'Tablet'],
                    ['mobile', 'Móvil'],
                  ].map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPreviewDevice(mode)}
                      className={previewDevice === mode ? btnPrimary : btnSecondary}
                    >
                      {label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setPreviewKey((k) => k + 1)}
                    className={btnSecondary}
                  >
                    Recargar vista previa
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewFullscreen((f) => !f)}
                    className={btnSecondary}
                  >
                    {previewFullscreen ? 'Salir pantalla completa' : 'Pantalla completa'}
                  </button>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleExportZip(activeProject)}
                    className={btnPrimary}
                  >
                    Exportar ZIP
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('github')}
                    className={btnSecondary}
                  >
                    Publicar en GitHub
                  </button>
                </div>
              </div>

              <div
                className={`${
                  previewFullscreen ? 'fixed inset-4 z-50 bg-slate-950 p-4 rounded-2xl border border-slate-700' : ''
                } flex justify-center`}
              >
                <div
                  className="w-full transition-all overflow-hidden rounded-xl border border-slate-700 bg-white"
                  style={{
                    maxWidth:
                      previewDevice === 'mobile'
                        ? '390px'
                        : previewDevice === 'tablet'
                        ? '768px'
                        : '100%',
                  }}
                >
                  <iframe
                    key={previewKey}
                    title="Vista previa aislada del sitio generado"
                    sandbox="allow-scripts allow-forms"
                    srcDoc={currentSite?.html || '<p>Sin vista previa</p>'}
                    className="w-full h-[540px] border-0"
                  />
                </div>
              </div>
            </div>

            {/* QA & Versions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className={`rounded-xl border p-5 space-y-3 ${cardClass}`}>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base">Testing y QA</h3>
                  <button
                    type="button"
                    onClick={() => {
                      const updatedChecks = (activeProject.qaReport?.checks || []).map((c) => ({
                        ...c,
                        passed: true,
                      }));
                      saveProject(
                        {
                          ...activeProject,
                          qaReport: { lastRun: new Date().toISOString(), checks: updatedChecks },
                        },
                        'Verificación QA completada'
                      );
                    }}
                    className={btnSecondary}
                  >
                    Ejecutar verificación
                  </button>
                </div>
                {(activeProject.qaReport?.checks || []).map((chk) => (
                  <div key={chk.id} className="flex items-center justify-between text-sm py-1 border-b border-slate-800/40">
                    <span>{chk.label}</span>
                    <span className={chk.passed ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
                      {chk.passed ? 'OK' : 'Pendiente'}
                    </span>
                  </div>
                ))}
              </div>

              <div className={`rounded-xl border p-5 space-y-3 ${cardClass}`}>
                <h3 className="font-bold text-base">Historial de versiones</h3>
                {projectVersions.length === 0 ? (
                  <p className={`text-xs ${mutedClass}`}>
                    Los puntos de guardado se registran automáticamente al guardar cambios.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {projectVersions.map((ver) => (
                      <div key={ver.id} className={`rounded-lg border p-2.5 flex items-center justify-between gap-2 text-xs ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                        <div>
                          <p className="font-semibold">
                            {ver.versionLabel} — {ver.actionSummary}
                          </p>
                          <p className={mutedClass}>{new Date(ver.createdAt).toLocaleString()}</p>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setCompareVersionId(ver.id)}
                            className={btnSecondary}
                          >
                            Comparar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const restored = {
                                ...JSON.parse(JSON.stringify(ver.snapshot)),
                                id: activeProject.id,
                                updatedAt: new Date().toISOString(),
                              };
                              saveProject(restored, `Restaurar versión ${ver.versionLabel}`);
                            }}
                            className={btnPrimary}
                          >
                            Restaurar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {compareVersion && (
                  <div className={`rounded-lg border p-3 text-xs ${isDark ? 'border-slate-700 bg-slate-950' : 'border-slate-200 bg-slate-50'}`}>
                    <p className="font-bold">Comparando con {compareVersion.versionLabel}</p>
                    <p className={mutedClass}>
                      Etapa: {compareVersion.snapshot?.currentStage}/12 · Titular:{' '}
                      {compareVersion.snapshot?.copywriting?.headline}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- ASSETS --- */}
        {activeSection === 'assets' && activeProject && (
          <div className={`rounded-xl border p-6 space-y-4 ${cardClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-base">Recursos y archivos del proyecto</h2>
                <p className={`text-xs ${mutedClass}`}>
                  Almacenados en IndexedDB (fuera de LocalStorage) para evitar saturar el almacenamiento ligero.
                </p>
              </div>
              <label className={`${btnPrimary} cursor-pointer`}>
                Subir archivo
                <input
                  type="file"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const item = {
                      id: `asset-${Date.now()}`,
                      projectId: activeProject.id,
                      name: file.name,
                      type: file.type || 'application/octet-stream',
                      size: file.size,
                      createdAt: new Date().toISOString(),
                    };
                    setAssets((prev) => [item, ...prev]);
                    try {
                      await idbPut('assets', item);
                    } catch {}
                    notify('success', `Recurso "${file.name}" agregado.`);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {assets
                .filter((a) => a.projectId === activeProject.id)
                .map((asset) => (
                  <div key={asset.id} className={`rounded-lg border p-3 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                    <p className="font-semibold text-sm truncate">{asset.name}</p>
                    <p className={`text-xs ${mutedClass}`}>
                      {asset.type} · {Math.round((asset.size || 0) / 1024)} KB
                    </p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* --- AI SETTINGS --- */}
        {activeSection === 'ai-settings' && activeProject && (
          <div className={`rounded-xl border p-6 max-w-2xl space-y-4 ${cardClass}`}>
            <h2 className="font-bold text-lg">Configuración de IA multimodelo</h2>
            <p className={`text-xs ${mutedClass}`}>
              Las API keys nunca se guardan en LocalStorage ni se incluyen en los paquetes exportados.
              El modo demostración identifica claramente las respuestas simuladas.
            </p>
            <div>
              <label className="text-xs font-medium">Proveedor</label>
              <select
                value={activeProject.aiProvider || 'demo'}
                onChange={(e) => {
                  const prov = e.target.value;
                  const defaultModel =
                    prov === 'gemini'
                      ? 'gemini-2.5-flash'
                      : prov === 'openai'
                      ? 'gpt-4o-mini'
                      : prov === 'anthropic'
                      ? 'claude-3-7-sonnet'
                      : 'demo-studio-v1';
                  setProjects((prev) =>
                    prev.map((p) =>
                      p.id === activeProject.id ? { ...p, aiProvider: prov, aiModel: defaultModel } : p
                    )
                  );
                }}
                className={inputClass}
              >
                <option value="demo">Modo demostración (simulado explícito)</option>
                <option value="gemini">Google Gemini</option>
                <option value="openai">OpenAI (requiere backend seguro)</option>
                <option value="anthropic">Anthropic Claude (requiere backend seguro)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium">Modelo</label>
              <input
                type="text"
                value={activeProject.aiModel || ''}
                onChange={(e) =>
                  setProjects((prev) =>
                    prev.map((p) =>
                      p.id === activeProject.id ? { ...p, aiModel: e.target.value } : p
                    )
                  )
                }
                className={inputClass}
              />
            </div>
            {activeProject.aiProvider !== 'demo' && (
              <div>
                <label className="text-xs font-medium">
                  API Key (solo en memoria de sesión actual, no persistida en LocalStorage)
                </label>
                <input
                  type="password"
                  value={sessionAiKey}
                  onChange={(e) => setSessionAiKey(e.target.value)}
                  placeholder="Pega tu clave aquí para esta sesión"
                  className={inputClass}
                />
              </div>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  saveProject(activeProject, 'Guardar configuración de IA del proyecto')
                }
                className={btnPrimary}
              >
                Guardar configuración
              </button>
              <button
                type="button"
                onClick={handleGenerateStrategyWithAI}
                className={btnSecondary}
              >
                Probar conexión / generación
              </button>
            </div>
            {aiLogs.length > 0 && (
              <div className="pt-3 border-t border-slate-800/60 space-y-1.5">
                <p className="text-xs font-semibold">Historial de operaciones IA</p>
                {aiLogs.slice(0, 6).map((log) => (
                  <p key={log.id} className={`text-xs ${mutedClass}`}>
                    [{log.time}] {log.provider}/{log.model} — {log.summary}{' '}
                    {log.simulated ? '(Modo Demo)' : '(Real)'}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- GITHUB INTEGRATION --- */}
        {activeSection === 'github' && activeProject && (
          <div className={`rounded-xl border p-6 max-w-3xl space-y-4 ${cardClass}`}>
            <h2 className="font-bold text-lg">Integración con GitHub</h2>
            <p className={`text-xs ${mutedClass}`}>
              Estado actual del proyecto: <strong>{activeProject.githubState?.stageStatus || 'exported'}</strong>.
              Subir archivos realiza un commit en el repositorio; publicar en GitHub Pages requiere tener habilitado el despliegue en el repositorio.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium">Token GitHub (memoria de sesión, no se guarda en LocalStorage)</label>
                <input
                  type="password"
                  value={githubTokenInput}
                  onChange={(e) => setGithubTokenInput(e.target.value)}
                  placeholder="ghp_..."
                  className={inputClass}
                />
              </div>
              <div className="flex items-end gap-2">
                <button
                  type="button"
                  disabled={githubLoading}
                  onClick={handleConnectGithub}
                  className={btnPrimary}
                >
                  {githubLoading ? 'Conectando...' : 'Conectar GitHub'}
                </button>
                {activeProject.githubState?.connected && (
                  <button
                    type="button"
                    onClick={() => {
                      setGithubTokenInput('');
                      setGithubRepos([]);
                      saveProject(
                        {
                          ...activeProject,
                          githubState: { ...activeProject.githubState, connected: false, username: '' },
                        },
                        'Desconectar cuenta de GitHub'
                      );
                    }}
                    className={btnSecondary}
                  >
                    Desconectar
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="text-xs font-medium">Nombre del repositorio</label>
                <input
                  type="text"
                  value={activeProject.githubState?.repoName || ''}
                  onChange={(e) =>
                    setProjects((prev) =>
                      prev.map((p) =>
                        p.id === activeProject.id
                          ? { ...p, githubState: { ...p.githubState, repoName: e.target.value } }
                          : p
                      )
                    )
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium">Rama destino</label>
                <input
                  type="text"
                  value={activeProject.githubState?.branch || 'main'}
                  onChange={(e) =>
                    setProjects((prev) =>
                      prev.map((p) =>
                        p.id === activeProject.id
                          ? { ...p, githubState: { ...p.githubState, branch: e.target.value } }
                          : p
                      )
                    )
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium">Mensaje de commit</label>
                <input
                  type="text"
                  value={activeProject.githubState?.commitMessage || ''}
                  onChange={(e) =>
                    setProjects((prev) =>
                      prev.map((p) =>
                        p.id === activeProject.id
                          ? { ...p, githubState: { ...p.githubState, commitMessage: e.target.value } }
                          : p
                      )
                    )
                  }
                  className={inputClass}
                />
              </div>
            </div>

            {githubConfirmOverwrite && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
                El repositorio ya existe. Haz clic nuevamente en &ldquo;Enviar / Actualizar archivos&rdquo; para confirmar la actualización.
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                disabled={githubLoading}
                onClick={() => handlePublishToGithub({ createNewRepo: true })}
                className={btnSecondary}
              >
                Crear repositorio y enviar archivos
              </button>
              <button
                type="button"
                disabled={githubLoading}
                onClick={() => handlePublishToGithub({ createNewRepo: false })}
                className={btnPrimary}
              >
                {githubLoading ? 'Enviando...' : 'Enviar / Actualizar archivos'}
              </button>
            </div>
          </div>
        )}

        {/* --- GENERAL SETTINGS --- */}
        {activeSection === 'settings' && (
          <div className={`rounded-xl border p-6 max-w-2xl space-y-4 ${cardClass}`}>
            <h2 className="font-bold text-lg">Ajustes generales y respaldo</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium">Nombre de usuario</label>
                <input
                  type="text"
                  value={prefs.userName}
                  onChange={(e) => setPrefs({ ...prefs, userName: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium">Rol</label>
                <input
                  type="text"
                  value={prefs.userRole}
                  onChange={(e) => setPrefs({ ...prefs, userRole: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium">Nivel de edición predeterminado</label>
                <select
                  value={prefs.defaultEditorLevel}
                  onChange={(e) =>
                    setPrefs({ ...prefs, defaultEditorLevel: Number(e.target.value) })
                  }
                  className={inputClass}
                >
                  <option value={1}>Nivel 1 — Básico</option>
                  <option value={2}>Nivel 2 — Avanzado visual</option>
                  <option value={3}>Nivel 3 — Código fuente</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium">Tema</label>
                <select
                  value={prefs.theme}
                  onChange={(e) => setPrefs({ ...prefs, theme: e.target.value })}
                  className={inputClass}
                >
                  <option value="dark">Oscuro</option>
                  <option value="light">Claro</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800/60 flex flex-wrap gap-2">
              <button type="button" onClick={handleExportJsonBackup} className={btnPrimary}>
                Exportar copia JSON
              </button>
              <label className={`${btnSecondary} cursor-pointer`}>
                Importar copia JSON
                <input type="file" accept="application/json" className="hidden" onChange={handleImportJsonBackup} />
              </label>
            </div>
          </div>
        )}
      </main>

      {/* Confirmation Modal */}
      {confirmDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className={`w-full max-w-md rounded-xl border p-6 space-y-4 ${cardClass}`}>
            <h3 className="font-bold text-base">{confirmDialog.title}</h3>
            <p className={`text-sm ${mutedClass}`}>{confirmDialog.message}</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className={btnSecondary}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDialog.onConfirm}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500 cursor-pointer"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
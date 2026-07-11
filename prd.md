## PRD — Builders Hub

Marketplace de talento para AI Builders, Vibe Coders y AI Creators

Versión: v0.2

Estado: Draft

Owner: Mayckol Cruzado

Decisiones de producto (v0.2): Notion será el backend vía API (las bases de datos viven en Notion, la web las consume). Alcance Latinoamérica desde el día 1. Registro self-serve con cuenta.

## 1\. Resumen

AI Builders Hub será una plataforma donde cualquier persona que construya productos con IA pueda crear un perfil público mostrando quién es, qué sabe hacer y qué ha construido.

El objetivo es convertirse en el lugar donde las empresas encuentren talento AI-first y donde los builders ganen visibilidad.

No es un LinkedIn.

No es un portafolio.

Es un repositorio vivo de personas que realmente construyen con IA.

## 2\. Problema

Existe muchísimo talento construyendo con ChatGPT, Claude, Gemini, Cursor, Windsurf, Lovable, Replit, Bolt, n8n, Make, MCP y agentes de IA. Pero ese talento está disperso:

Un recruiter no sabe dónde buscar.

Las comunidades conocen builders increíbles, pero no hay dónde descubrirlos.

Los builders no tienen una forma sencilla de mostrar qué saben hacer, qué herramientas dominan, qué proyectos hicieron y si están disponibles para trabajar.

## 3\. Visión

Convertirse en el mayor directorio de AI Builders de Latinoamérica. Con el tiempo, cualquier empresa que quiera contratar talento AI-first buscará primero aquí.

Analogía: un Product Hunt + GitHub + LinkedIn para la nueva generación de AI Builders, validando primero el lado de la oferta (talento) antes de incorporar la demanda (empresas y vacantes).

## 4\. Objetivos

Para builders

Ganar visibilidad

Mostrar proyectos (prueba de trabajo)

Recibir oportunidades

Hacer networking

Para empresas

Descubrir talento AI-first

Encontrar perfiles específicos por stack y capacidades

Contratar freelancers o full-time

## 5\. Público objetivo

Builders: AI Engineers, AI Developers, Vibe Coders, Prompt Engineers, Automation Builders, Makers, No-code Builders, Indie Hackers, Founders, Product Builders.

Empresas: Startups, agencias, corporativos, recruiters, founders.

Alcance geográfico: Latinoamérica desde el día 1, con contenido en español (portugués como candidato para Fase 2 si Brasil tracciona).

## 6\. MVP (Fase 1)

Solo el directorio de talento. Sin ofertas laborales, sin mensajería interna, sin perfiles de empresa.

### Landing

Hero: "Encuentra los mejores AI Builders de Latinoamérica"

Subtítulo: "Explora perfiles de desarrolladores, makers, AI engineers y creadores que construyen productos reales usando inteligencia artificial."

CTAs: Explorar Builders / Agregar mi perfil

### Directorio

Grid de tarjetas: foto, nombre, país, especialidad, herramientas principales, status laboral, proyectos destacados.

Filtros: país, ciudad, especialidades, herramientas, idioma, seniority, disponibilidad (freelance / full-time), modalidad (remoto / presencial).

Buscador: por nombre, herramienta, proyecto o skill.

### Registro (self-serve con cuenta)

El builder crea cuenta (email + magic link u OAuth con Google/GitHub) y completa su perfil desde la app.

Importante: Notion no maneja autenticación de usuarios finales. La app gestiona las cuentas (ej. Supabase Auth, Clerk o NextAuth) y escribe/lee los perfiles en Notion vía API.

Moderación: todo perfil nuevo entra con estado "En revisión" y solo aparece en el directorio al pasar a "Publicado". Esto protege la calidad sin frenar el self-serve.

## 7\. Perfil Builder

Cada perfil tiene URL única:

/builder/mayckol-cruzado

(slug generado desde el nombre, con validación de unicidad en la app).

Información básica: foto, nombre, headline, bio, país, ciudad, idiomas, LinkedIn, GitHub, Twitter/X, web, email (opt-in explícito).

Estado laboral (badge visible): Disponible para freelance · Buscando trabajo · Abierto a conversar · No disponible.

Especialidades: AI Agents, AI Automation, Prompt Engineering, RAG, MCP, Vibe Coding, Product Design, Frontend, Backend, etc. (taxonomía cerrada, ver sección 9).

Herramientas: ChatGPT, Claude, Claude Code, Cursor, Windsurf, Lovable, Bolt, Replit, n8n, Make, Supabase, Vercel, etc.

Nivel: Junior / Mid / Senior / Expert.

Experiencia: años construyendo con IA.

Industrias: educación, salud, finanzas, marketing, legal, retail, etc.

Proyectos: lista de proyectos (nombre, descripción, stack, demo, GitHub, imágenes). Mínimo 1 proyecto para que el perfil se considere completo.

Video (opcional): demo en YouTube o Loom.

Logros: hackathons, premios, certificaciones, comunidades.

Disponibilidad: horas por semana; freelance, full-time, consultoría, mentoría.

### Frescura del status laboral

Un directorio con disponibilidad desactualizada pierde la confianza de las empresas. Regla del MVP:

Cada builder confirma su status cada 45 días (email automático de re-confirmación).

Si no confirma, el badge muestra "Status sin actualizar" hasta que lo renueve.

## 8\. Badges de reconocimiento

Verified · Top Builder · Community Leader · Hackathon Winner · Speaker · Mentor.

Criterios de "Verified" (MVP): perfil completo + al menos 1 proyecto con demo funcional o repo público + identidad validada (LinkedIn o GitHub activo). Lo otorga el equipo manualmente en Fase 1.

## 9\. Taxonomía controlada

Para evitar tags duplicados ("n8n", "N8N", "n8n automation"), las listas de especialidades, herramientas, industrias e idiomas son cerradas y viven como opciones de select/multi-select en Notion. Los builders eligen de la lista; pueden sugerir nuevas opciones y el equipo las agrega curadas.

## 10\. Flujos

Builder: Landing → Crear cuenta → Completar perfil → Revisión → Publicado → Compartir → Recibir visitas → Empresas contactan.

Empresa (sin cuenta en Fase 1): Landing → Buscar talento → Filtrar → Abrir perfil → Contactar.

## 11\. Contacto

Botón Contactar que abre LinkedIn, X o website del builder.

Email solo si el builder lo hizo opt-in explícito (por defecto oculto, para evitar scraping y spam).

Sin mensajería interna en el MVP.

Cada clic en "Contactar" se trackea como evento (es el proxy de demanda del MVP).

## 12\. Arquitectura y datos (Notion como backend)

Stack sugerido: Next.js (App Router) + Notion API como base de datos + Supabase/Clerk para auth + Vercel para hosting.

Consideraciones clave de usar Notion vía API:

Rate limits (~3 req/s): el directorio no debe consultar Notion en cada visita. Usar caché/ISR (revalidación cada 5–15 min) y regeneración bajo demanda al publicar/editar un perfil.

Escrituras: el formulario de perfil escribe en Notion vía API desde el servidor (nunca exponer el token en el cliente).

Imágenes: las URLs de archivos de Notion expiran; servirlas a través de un proxy/caché o subirlas a un storage propio (ej. Supabase Storage) y guardar la URL.

Búsqueda: la búsqueda full-text se resuelve en la app (índice en memoria o servicio tipo Typesense/Algolia si crece), no con la API de Notion.

Plan de migración: si el volumen supera lo cómodo para Notion (~miles de filas con tráfico alto), migrar a Postgres/Supabase manteniendo el mismo esquema.

Modelo de datos: 2 bases (ver al final de esta página):

Builders — una fila por perfil. Skills, herramientas, industrias e idiomas como multi-select (no hacen falta tablas intermedias en Notion).

Projects — una fila por proyecto, con relación al builder.

## 13\. Estrategia de lanzamiento (cold start)

Un directorio con 10 perfiles no le sirve a nadie. Criterio de launch:

Semilla curada: invitar directamente a 30–50 builders reconocidos de comunidades, hackathons y programas de builders de LatAm antes del lanzamiento público.

Masa crítica mínima: no lanzar públicamente hasta tener 50 perfiles completos (con proyecto publicado).

Loop de distribución: cada builder comparte su URL de perfil (open graph cards atractivas) → tráfico → nuevos registros.

Lanzamiento en comunidades de IA de LatAm + Product Hunt.

## 14\. Roadmap

Fase 1 — Directorio (MVP)

Landing, directorio con filtros y búsqueda, perfil builder con proyectos, registro self-serve con moderación, botón contactar con tracking.

Fase 2 — Empresas

Perfil de empresa, publicar vacantes, favoritos, Top Builders, programa Verified a escala, newsletter.

Fase 3 — Marketplace

Aplicaciones a vacantes, matching con IA, ranking, reviews, recomendaciones, analytics para builders, invitaciones.

## 15\. Métricas de éxito (KPIs)

North Star (Fase 1): % de perfiles completos con al menos 1 proyecto publicado. Proxy de demanda: clics en "Contactar".

Builders: perfiles creados · perfiles completos (%) · proyectos por builder · builders verificados · builders activos mensualmente · tasa de re-confirmación de status.

Plataforma: visitantes únicos · tiempo en el directorio · CTR hacia perfiles · conversión "Agregar mi perfil" · clics en Contactar.

Empresas (Fase 2): empresas registradas · búsquedas realizadas · contactos iniciados · vacantes publicadas.

## 16\. Diferenciadores

Enfoque AI-first: solo perfiles que construyen con IA, no un directorio generalista.

Prueba de trabajo: el valor principal son los proyectos publicados, no solo la experiencia laboral.

Disponibilidad visible y fresca: badge de status con re-confirmación periódica.

Descubrimiento por herramientas y capacidades: encontrar talento por stack de IA (Cursor, Claude Code, n8n, MCP, RAG), no solo por cargo.

Orientado a comunidad: hackathons, comunidades, speakers y programas de builders como parte del perfil.

## 17\. Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| Directorio vacío al lanzar | Semilla curada de 50 perfiles antes del launch público |
| Status de disponibilidad desactualizado | Re-confirmación cada 45 días + badge "sin actualizar" |
| Perfiles spam / baja calidad | Moderación "En revisión → Publicado" + criterios de Verified |
| Scraping de emails | Email opt-in y oculto por defecto |
| Límites de la API de Notion | Caché/ISR + plan de migración a Postgres si escala |
| Tags caóticos | Taxonomía cerrada con curaduría |

## Bases de datos

Las dos bases del MVP viven a continuación. Builders guarda los perfiles y Projects los proyectos, relacionados entre sí.[Builders](https://app.notion.com/p/mayckolcruzado/ec257e4f759a43baba4f60d15af1a954?v=ac14f93884eb46748cf78b40267b5b83&pvs=25)[Projects](https://app.notion.com/p/mayckolcruzado/e2b187b4bfe844a4b665c37bfdc8d999?v=c7a1d1726a65406a9ed777958693c38a&pvs=25)
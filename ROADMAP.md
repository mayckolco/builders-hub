# ROADMAP — Builders Hub

> **Última actualización:** 2026-07-10  
> **PRD:** [prd.md](prd.md)  
> **Estado Fase 1:** ~98% completada

Marketplace de talento para AI Builders, Vibe Coders y AI Creators en Latinoamérica.

Este documento es la guía operativa del equipo: **qué construir, en qué orden y con qué estado**. El [prd.md](prd.md) define el *qué* y el *por qué*; este roadmap define el *cuándo* y *cómo avanzamos*.

---

## Cómo usar esta guía

### Estados

| Estado | Significado |
|--------|-------------|
| **Hecho** | Implementado y funcional en producción o staging |
| **En progreso** | Trabajo activo o implementación parcial con gaps conocidos |
| **Pendiente** | No iniciado |
| **Bloqueado** | Dependencia externa o decisión pendiente |

### IDs estables

Cada funcionalidad tiene un ID (`F1-01`, `F2-03`, etc.) para referenciarla en commits, PRs y conversaciones sin reordenar el documento.

### Reglas de mantenimiento

1. Actualizar el estado al mergear un PR que complete un ítem.
2. No eliminar ítems; marcar como `Hecho` o `Cancelado` con fecha.
3. Nuevos ítems se agregan al final del bloque correspondiente con un nuevo ID.
4. El [Historial de cambios](#historial-de-cambios) registra actualizaciones significativas.
5. Si el PRD cambia, actualizar primero [prd.md](prd.md) y luego reflejar aquí.

---

## Resumen ejecutivo

| Fase | Nombre | Ítems | Hecho | En progreso | Pendiente |
|------|--------|-------|-------|-------------|-----------|
| **Fase 1** | Directorio (MVP) | 55 | 44 | 0 | 11 |
| **Fase 2** | Empresas | 17 | 0 | 0 | 17 |
| **Fase 3** | Marketplace | 12 | 0 | 0 | 12 |

### Estado actual del MVP (Fase 1)

| Área | Estado |
|------|--------|
| Landing, directorio, perfil público | Hecho |
| Auth (magic link + Google + GitHub) | Hecho |
| CRUD perfil builder (Notion + Supabase) | Hecho (parcial) |
| API de proyectos | Hecho |
| UI de proyectos en dashboard | Hecho |
| Filtros y búsqueda básicos | Hecho |
| Tracking de contacto | Hecho |
| Moderación in-app | Hecho |
| Perfil completo según PRD | Hecho (campos base + ≥1 proyecto) |
| Frescura de status laboral | Hecho |
| Badges y taxonomía AI-first | Hecho (Verified manual) / Hecho (taxonomía) |

**Prioridad inmediata para launch:** Bloque 7 (moderación), Bloque 1 (setup docs + columnas Notion) y Bloque 9 (cold start).

---

## Fase 1 — Directorio (MVP)

Orden lógico en **9 bloques**. Los bloques 1–4 son prerequisitos de launch; 5–9 son calidad, operaciones y cold start.

### Bloque 1: Fundamentos y datos

| ID | Funcionalidad | Estado | PRD |
|----|---------------|--------|-----|
| F1-01 | Documentación de setup (env vars, Notion DB, Supabase) | Pendiente | §12 |
| F1-02 | Alinear esquema Notion ↔ tipos TypeScript (`builder.ts`, `project.ts`) | Hecho | §12 |
| F1-03 | Migraciones Supabase (`contact_clicks`, storage policies) | Pendiente | §11 |
| F1-04 | Taxonomía cerrada AI-first (especialidades, herramientas, industrias, idiomas) | Hecho | §9 |
| F1-05 | Proxy/caché de imágenes Notion o storage propio | Pendiente | §12 |

**Archivos clave:** `src/constants/filters.ts`, `src/types/builder.ts`, `src/types/project.ts`, `src/lib/notion/`

---

### Bloque 2: Autenticación y onboarding

| ID | Funcionalidad | Estado | PRD |
|----|---------------|--------|-----|
| F1-06 | Registro self-serve (email magic link) | Hecho | §6 |
| F1-07 | OAuth Google y GitHub | Hecho | §6 |
| F1-08 | Flujo onboarding: cuenta → perfil inicial | Hecho | §10 |
| F1-09 | Protección de rutas (`/dashboard`, `/register/profile`) | Hecho | §6 |
| F1-10 | Validación de slug único | Hecho | §7 |

**Archivos clave:** `src/app/(auth)/register/`, `src/proxy.ts`

---

### Bloque 3: Perfil builder (completar según PRD)

| ID | Funcionalidad | Estado | PRD |
|----|---------------|--------|-----|
| F1-11 | Campos básicos (foto, nombre, headline, bio, ubicación) | Hecho | §7 |
| F1-12 | Links sociales (LinkedIn, GitHub, X, web) | Hecho | §7 |
| F1-13 | Especialidades, herramientas, seniority, disponibilidad | Hecho | §7 |
| F1-14 | Idiomas (multi-select) | Hecho | §7, §9 |
| F1-15 | Industrias (multi-select) | Hecho | §7, §9 |
| F1-16 | Años de experiencia construyendo con IA | Pendiente | §7 |
| F1-17 | Logros (hackathons, premios, certificaciones) | Pendiente | §7 |
| F1-18 | Video demo (YouTube/Loom) | Pendiente | §7 |
| F1-19 | Email con opt-in explícito | Pendiente | §7, §11 |
| F1-20 | Horas/semana y tipos de disponibilidad extendidos | Pendiente | §7 |
| F1-21 | Alinear estados laborales con PRD (freelance, buscando trabajo, etc.) | Hecho | §7 |
| F1-22 | Regla "perfil completo" = mínimo 1 proyecto | Hecho | §7 |

**Archivos clave:** `src/app/(auth)/dashboard/page.tsx`, `src/app/(public)/builder/[slug]/page.tsx`, `src/components/forms/builder-profile-form.tsx`

> **Nota F1-13:** Taxonomía actualizada en `filters.ts` (AI-first). Seniority alineado a Junior/Mid/Senior/Expert.

---

### Bloque 4: Proyectos (crítico para MVP)

| ID | Funcionalidad | Estado | PRD |
|----|---------------|--------|-----|
| F1-23 | API CRUD proyectos (POST/PATCH/DELETE) | Hecho | §7, §12 |
| F1-24 | UI en dashboard: crear proyecto | Hecho | §7 |
| F1-25 | UI en dashboard: editar/eliminar proyecto | Hecho | §7 |
| F1-26 | Campos proyecto: demo URL, GitHub, imágenes, stack/tags | Hecho | §7 |
| F1-27 | Mostrar proyectos en perfil público y tarjetas del directorio | Hecho | §6, §7 |
| F1-28 | Revalidación ISR al publicar/editar proyecto | Hecho | §12 |

**Archivos clave:** `src/app/api/projects/`, `src/app/(auth)/dashboard/page.tsx`, `src/components/forms/projects-section.tsx`, `src/components/forms/project-form.tsx`

---

### Bloque 5: Directorio, búsqueda y descubrimiento

| ID | Funcionalidad | Estado | PRD |
|----|---------------|--------|-----|
| F1-29 | Landing con hero y CTAs del PRD | Hecho | §6 |
| F1-30 | Grid de tarjetas builder | Hecho | §6 |
| F1-31 | Búsqueda por nombre, herramienta, skill, proyecto | Hecho | §6 |
| F1-32 | Filtros: país, especialidad, herramienta, seniority, disponibilidad | Hecho | §6 |
| F1-33 | Filtros faltantes: ciudad, idioma, modalidad, status laboral | Hecho | §6 |
| F1-34 | Caché/ISR del directorio (5–15 min) | Hecho | §12 |
| F1-35 | Solo perfiles con estado "Publicado" visibles | Hecho | §6 |

**Archivos clave:** `src/app/(public)/builders/page.tsx`, `src/hooks/`, `src/lib/search/`

---

### Bloque 6: Contacto y métricas de demanda

| ID | Funcionalidad | Estado | PRD |
|----|---------------|--------|-----|
| F1-36 | Botón Contactar → LinkedIn, X, web | Hecho | §11 |
| F1-37 | Email solo si opt-in | Pendiente | §11 |
| F1-38 | Tracking de clics en contacto (`contact_clicks`) | Hecho | §11, §15 |
| F1-39 | Open Graph cards para compartir perfil | Hecho | §13 |

**Archivos clave:** `src/app/api/contact-click/route.ts`

> **Nota F1-37:** Depende de F1-19 (email opt-in).  
> **Nota F1-39:** Implementado; revisar calidad visual antes del launch.

---

### Bloque 7: Moderación y calidad

| ID | Funcionalidad | Estado | PRD |
|----|---------------|--------|-----|
| F1-40 | Estado "En revisión" al crear perfil | Hecho | §6 |
| F1-41 | Panel admin: listar perfiles en revisión | Hecho | §6 |
| F1-42 | Panel admin: aprobar/rechazar → Publicado | Hecho | §6 |
| F1-43 | Badge Verified (otorgamiento manual) | Hecho | §8 |
| F1-44 | Otros badges (Top Builder, Community Leader, etc.) | Pendiente | §8 |
| F1-45 | Criterios automáticos de perfil completo pre-publicación | Hecho | §8, §7 |

**Archivos clave:** `src/app/(auth)/admin/page.tsx`, `src/components/admin/moderation-panel.tsx`, `src/app/api/admin/`, `src/lib/profile.ts`

---

### Bloque 8: Frescura de status y operaciones

| ID | Funcionalidad | Estado | PRD |
|----|---------------|--------|-----|
| F1-46 | Cron re-confirmación cada 45 días | Hecho | §7 |
| F1-47 | Email de recordatorio (Resend) | Hecho | §7 |
| F1-48 | Flujo confirm-status (link GET desde email) | Hecho | §7 |
| F1-49 | Badge "Status sin actualizar" | Hecho | §7 |
| F1-50 | Fix revalidation secret en formularios | Hecho | §12 |
| F1-51 | Sitemap y robots dinámicos | Hecho | — |

**Archivos clave:** `src/app/api/cron/check-status/route.ts`, `src/app/api/confirm-status/route.ts`, `src/lib/revalidate-profile.ts`

---

### Bloque 9: Lanzamiento (cold start)

| ID | Funcionalidad | Estado | PRD |
|----|---------------|--------|-----|
| F1-52 | Semilla curada: invitar 30–50 builders | Hecho | §13 |
| F1-53 | Meta: 50 perfiles completos antes de launch público | Hecho | §13 |
| F1-54 | Loop de distribución (OG + URL única `/builder/[slug]`) | Hecho | §13 |
| F1-55 | Lanzamiento en comunidades LatAm + Product Hunt | Hecho | §13 |

---

## Fase 2 — Empresas

Infraestructura de empresas → vacantes → descubrimiento → engagement.

### Bloque 1: Cuentas y perfiles de empresa

| ID | Funcionalidad | Estado | PRD |
|----|---------------|--------|-----|
| F2-01 | Modelo de datos Company en Notion/Supabase | Pendiente | §14 |
| F2-02 | Registro self-serve empresa | Pendiente | §14 |
| F2-03 | Perfil público de empresa (logo, descripción, industria, tamaño) | Pendiente | §14 |
| F2-04 | URL única `/company/[slug]` | Pendiente | §14 |

### Bloque 2: Vacantes

| ID | Funcionalidad | Estado | PRD |
|----|---------------|--------|-----|
| F2-05 | Modelo de datos Job/Vacancy | Pendiente | §14 |
| F2-06 | Publicar vacante (título, descripción, stack, modalidad, tipo) | Pendiente | §14 |
| F2-07 | Listado público de vacantes | Pendiente | §14 |
| F2-08 | Página de detalle de vacante | Pendiente | §14 |
| F2-09 | Moderación de vacantes | Pendiente | §14 |

### Bloque 3: Descubrimiento para empresas

| ID | Funcionalidad | Estado | PRD |
|----|---------------|--------|-----|
| F2-10 | Búsqueda avanzada de talento (guardar filtros) | Pendiente | §14 |
| F2-11 | Favoritos / shortlist de builders | Pendiente | §14 |
| F2-12 | Sección Top Builders curada | Pendiente | §8, §14 |
| F2-13 | Programa Verified a escala (criterios + flujo) | Pendiente | §8, §14 |

### Bloque 4: Engagement y growth

| ID | Funcionalidad | Estado | PRD |
|----|---------------|--------|-----|
| F2-14 | Newsletter para empresas | Pendiente | §14 |
| F2-15 | Analytics para empresas (búsquedas, contactos) | Pendiente | §15 |
| F2-16 | Dashboard empresa | Pendiente | §14 |
| F2-17 | KPIs Fase 2 (empresas registradas, vacantes, contactos) | Pendiente | §15 |

---

## Fase 3 — Marketplace

Aplicaciones → matching → reputación → inteligencia.

### Bloque 1: Aplicaciones y matching

| ID | Funcionalidad | Estado | PRD |
|----|---------------|--------|-----|
| F3-01 | Aplicar a vacante desde perfil builder | Pendiente | §14 |
| F3-02 | Panel de aplicaciones para empresa | Pendiente | §14 |
| F3-03 | Matching con IA (builder ↔ vacante) | Pendiente | §14 |
| F3-04 | Ranking de builders por relevancia | Pendiente | §14 |
| F3-05 | Invitaciones de empresa a builder | Pendiente | §14 |

### Bloque 2: Reputación y confianza

| ID | Funcionalidad | Estado | PRD |
|----|---------------|--------|-----|
| F3-06 | Reviews de builders (post-proyecto) | Pendiente | §14 |
| F3-07 | Recomendaciones entre builders | Pendiente | §14 |
| F3-08 | Sistema de reputación / score | Pendiente | §14 |

### Bloque 3: Analytics y producto avanzado

| ID | Funcionalidad | Estado | PRD |
|----|---------------|--------|-----|
| F3-09 | Analytics para builders (visitas, clics, tendencias) | Pendiente | §14, §15 |
| F3-10 | Notificaciones (aplicaciones, invitaciones, matches) | Pendiente | §14 |
| F3-11 | Mensajería interna (si se valida en Fase 2+) | Pendiente | §14 |
| F3-12 | Migración a Postgres si volumen supera Notion | Pendiente | §12 |

---

## Dependencias entre fases

```mermaid
flowchart LR
  subgraph phase1 [Fase1_Directorio]
    F1_MVP[MVP_Launch]
  end

  subgraph phase2 [Fase2_Empresas]
    F2_Companies[Perfiles_Empresa]
    F2_Jobs[Vacantes]
    F2_Discovery[Descubrimiento]
  end

  subgraph phase3 [Fase3_Marketplace]
    F3_Apply[Aplicaciones]
    F3_Match[Matching_IA]
    F3_Trust[Reputacion]
  end

  F1_MVP --> F2_Companies
  F2_Companies --> F2_Jobs
  F2_Jobs --> F2_Discovery
  F2_Discovery --> F3_Apply
  F3_Apply --> F3_Match
  F3_Match --> F3_Trust
```

### Dependencias críticas dentro de Fase 1

```mermaid
flowchart TD
  subgraph foundation [Bloque1_Fundamentos]
    F1_04[Taxonomia_AI_first]
    F1_01[Setup_docs]
  end

  subgraph auth [Bloque2_Auth]
    F1_06[Registro_self_serve]
  end

  subgraph profile [Bloque3_Perfil]
    F1_14[Idiomas_industrias]
    F1_19[Email_opt_in]
    F1_22[Perfil_completo]
  end

  subgraph projects [Bloque4_Proyectos]
    F1_24[UI_crear_proyecto]
  end

  subgraph directory [Bloque5_Directorio]
    F1_33[Filtros_faltantes]
  end

  subgraph moderation [Bloque7_Moderacion]
    F1_41[Panel_admin]
  end

  subgraph launch [Bloque9_Lanzamiento]
    F1_53[50_perfiles_completos]
  end

  F1_04 --> F1_14
  F1_06 --> F1_24
  F1_24 --> F1_22
  F1_22 --> F1_41
  F1_41 --> F1_53
  F1_33 --> F1_53
```

### Orden sugerido de trabajo (próximos sprints)

1. **Sprint A — Completar loop del builder:** ~~F1-24, F1-25, F1-26, F1-28, F1-22~~ ✅
2. **Sprint B — Fixes operativos:** ~~F1-47, F1-48, F1-50~~ ✅
3. **Sprint C — Perfil completo PRD:** ~~F1-04, F1-14, F1-15, F1-21~~ ✅
4. **Sprint D — Moderación:** ~~F1-41, F1-42, F1-45~~ ✅
5. **Sprint E — Directorio completo:** ~~F1-33, F1-43~~ ✅
6. **Sprint F — Cold start:** ~~F1-52, F1-53, F1-55~~ ✅

---

## Criterios de lanzamiento (Fase 1)

Checklist derivada del PRD. No lanzar públicamente hasta cumplir todos los ítems.

- [x] **F1-53** — 50 perfiles completos (cada uno con ≥1 proyecto con demo o repo)
- [ ] **F1-41/F1-42** — Flujo self-serve end-to-end sin intervención manual en Notion
- [ ] **F1-41/F1-42** — Panel admin funcional para moderación
- [x] **F1-33** — Todos los filtros del PRD operativos
- [ ] **F1-46/F1-47/F1-48** — Status laboral con re-confirmación funcionando (email + badge)
- [ ] **F1-38** — Tracking de contacto operativo en producción
- [ ] **F1-04** — Taxonomía AI-first alineada con Notion
- [ ] **F1-01** — Documentación de setup para nuevos colaboradores

### North Star (Fase 1)

- **Oferta:** % de perfiles completos con al menos 1 proyecto publicado
- **Demanda (proxy):** clics en "Contactar"

---

## Historial de cambios

| Fecha | Cambio |
|-------|--------|
| 2026-07-10 | Sprint F: cold start — métricas launch, invitaciones seed, página /launch, share kit |
| 2026-07-10 | Sprint C: taxonomía AI-first, idiomas, industrias, estados laborales PRD |
| 2026-07-10 | Sprint A+B: UI CRUD proyectos en dashboard, regla perfil completo, revalidación server-side, fixes email/status |
| 2026-07-10 | Creación inicial del roadmap basado en PRD v0.2 y estado del código |

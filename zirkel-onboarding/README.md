# Seven Tangos · Onboarding

Diagnóstico por rubro que el cliente envía por WhatsApp. Corre 100% en el navegador: si no envía el mensaje, sus respuestas no llegan a ningún lado.

**Blueprint Técnico (Markdown / JSON):** el cliente no lo ve. Para generarlo, abrí el sitio con `?interno` al final de la dirección y completá el formulario. No es una clave: solo oculta la sección.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de producción
```

| Qué cambiar | Dónde |
| --- | --- |
| Número de WhatsApp que recibe los resúmenes | `src/config.ts` → `CONSULTANT_WHATSAPP` |
| Nombre y eslogan de la marca | `src/config.ts` → `BRAND` |
| Logo completo, isotipo y versión mínima (SVG) | `public/seven-tangos-*.svg` |
| Preguntas y rubros | `src/data/onboardingConfig.ts` |
| Módulos, tablas, permisos por rol, preguntas pendientes y notas del Blueprint | `src/data/blueprintRules.ts` |

**Vercel:** importá el repositorio y elegí `zirkel-onboarding` como *Root Directory*. No necesita variables de entorno.

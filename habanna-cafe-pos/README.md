# La Habana Café · Comandas

Comandas, catálogo, stock y personal. Sistema a medida por Seven Tangos.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de producción
```

**Datos:** se guardan en el `localStorage` del navegador: cada dispositivo tiene los suyos y no se sincronizan entre sí.

| Qué cambiar | Dónde |
| --- | --- |
| Tipos, acciones y persistencia (punto de migración a Supabase) | `src/lib/store.ts` |
| Logo (PNG de trazo claro con fondo transparente) | `public/logo-habana.png` |
| WhatsApp de soporte que muestra la guía | `src/config.ts` → `SUPPORT_WHATSAPP` |
| Textos de la guía de uso | `src/components/HelpModal.tsx` |
| Datos de ejemplo | `src/lib/seed.ts` |
| Colores y tipografía | `src/app/globals.css` |

**Vercel:** importá el repositorio como proyecto nuevo y elegí `habanna-cafe-pos` como *Root Directory*. No necesita variables de entorno.

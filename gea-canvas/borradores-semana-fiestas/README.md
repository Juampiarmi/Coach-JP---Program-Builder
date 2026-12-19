# Borradores · Semana de Fiestas (21–27 dic + 31 dic)

Las placas son PNG a su medida de publicación. Los videos son **borradores en 540p**: el 1080p se renderiza solo cuando se aprueban.
Todo se regenera con `npm run borradores:semana` (desde `remotion-studio/`).

| Día | Pieza | Archivo | Estado |
|---|---|---|---|
| 1 · Lun 21 | Reel "Salir de la rutina" (editorial) | `dia-1-reel-salir-rutina/salir-rutina-borrador-540p.mp4` | **Final 1080p entregado:** `remotion-studio/out/gea-salir-rutina-editorial-master.mp4` (no se versiona) |
| 2 · Mar 22 | Carrusel "Así funciona GEA" (1080×1350) | `dia-2-carrusel/placa-1…5.png` | Borrador |
| 3 · Mié 23 | Placa fija de Fiestas | `dia-3-fiestas/fiestas-{feed-1080x1350,story-1080x1920}.png` | Borrador |
| 4 · Jue 24 | Nochebuena: Reel 7.5 s + placa | `dia-4-nochebuena/` | Placa PNG final · **Reel final 1080p:** `remotion-studio/out/gea-nochebuena-master.mp4` (no se versiona) |
| 5 · Vie 25 | "Volvimos" | `dia-5-volvimos/volvimos-{feed,story}.png` | Borrador |
| 6 · Sáb 26 | Plantilla "Motos sin cargo" 9 s | `dia-6-motos/motos-reel-borrador-540p.mp4` | En pausa hasta el clip real. Plantilla con placeholder: al llegar el clip va a `media-raw/` y se renderiza con `--props='{"id":"Motos","clipMoto":"gea-moto-entrando.mp4"}'` |
| 7 · Dom 27 | Reel de preguntas en chat | `remotion-studio/out/gea-chat-qa-completo-master.mp4` (40 MB, no se versiona) | Ya publicado: fuera de esta tanda |
| Jue 31 | Año Nuevo | `dia-31-anio-nuevo/anio-nuevo-{feed,story}.png` | Borrador |

## v2 · dirección de arte

- **Mezcla de fondos** (estándar en `remotion-studio/CLAUDE.md` §1b):
  - foto real del hotel: P1, P3 y Volvimos;
  - detalle de bebida tratado a noche: P2 (cerveza) y Año Nuevo (espumante);
  - branding puro (mármol, líneas de 2 px e isotipo en relieve): P4, P5, Fiestas, la placa de Nochebuena y el cierre de su Reel.
- **Sin píldora "● Abierto 24 hs"** (§1c): identificador editorial `■ ABIERTO 24 HS · 365 DÍAS` sobre una divisoria de 2 px, en P5, Volvimos y el cierre del Reel del día 1. El Reel de Nochebuena cierra con la firma `— GEA SUITES · FELICES FIESTAS`.
- Las láminas de revisión están en `_laminas/` y se regeneran con el mismo comando.

Copys: `COPYS.md`.

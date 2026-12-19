# Borradores · Semana de Fiestas (21–27 dic + 31 dic)

Las placas son PNG a su medida de publicación. Los videos son **borradores en 540p**: el 1080p se renderiza solo cuando se aprueban.
Todo se regenera con `npm run borradores:semana` (desde `remotion-studio/`).

| Día | Pieza | Archivo | Estado |
|---|---|---|---|
| 1 · Lun 21 | Reel "Salir de la rutina" (editorial) | `dia-1-reel-salir-rutina/salir-rutina-borrador-540p.mp4` | Borrador. **El 1080p todavía no existe**: sale con `npm run render:rutina2` → `remotion-studio/out/gea-salir-rutina-editorial-master.mp4` |
| 2 · Mar 22 | Carrusel "Así funciona GEA" (1080×1350) | `dia-2-carrusel/placa-1…5.png` | Borrador |
| 3 · Mié 23 | Placa fija de Fiestas | `dia-3-fiestas/fiestas-{feed-1080x1350,story-1080x1920}.png` | Borrador |
| 4 · Jue 24 | Nochebuena: Reel 7.5 s + placa | `dia-4-nochebuena/` | Borrador (Reel en 540p) |
| 5 · Vie 25 | "Volvimos" | `dia-5-volvimos/volvimos-{feed,story}.png` | Borrador |
| 6 · Sáb 26 | Plantilla "Motos sin cargo" 9 s | `dia-6-motos/motos-reel-borrador-540p.mp4` | Plantilla con placeholder: al llegar el clip va a `media-raw/` y se renderiza con `--props='{"id":"Motos","clipMoto":"gea-moto-entrando.mp4"}'` |
| 7 · Dom 27 | Reel de preguntas en chat | `remotion-studio/out/gea-chat-qa-completo-master.mp4` (40 MB, no se versiona) | **Final entregado** |
| Jue 31 | Año Nuevo | `dia-31-anio-nuevo/anio-nuevo-{feed,story}.png` | Borrador |

Copys: `COPYS.md`.

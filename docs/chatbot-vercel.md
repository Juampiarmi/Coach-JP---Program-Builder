# Chat con IA: landing e Instagram

- `landing.html` (GitHub Pages) → `api/chat.js` (Vercel) → Gemini
- Instagram DM → webhook de Meta → `api/ig-webhook.js` (Vercel) → Gemini → DM de respuesta

Los dos comparten reglas, modelos y reintentos en `api/_gemini.js`. Las claves viven solo en Vercel.

## Puesta en marcha

1. **Clave:** en https://aistudio.google.com/apikey crear una API key y copiarla.
2. **Vercel:** en https://vercel.com/new entrar con GitHub e importar `Coach-JP---Program-Builder`.
   - Application Preset / Framework: **Other**. Root Directory: **`./`**. El resto lo define `vercel.json`.
   - Environment Variables: nombre `GEMINI_API_KEY`, valor la clave.
   - **Deploy**.
3. **Probar:** abrir `https://TU-PROYECTO.vercel.app/api/chat`. Tiene que decir `"ok":true`.
4. **Conectar:** en `landing.html`, buscar `CHAT_API_URL` y pegar esa URL entre las comillas. Mientras esté vacía, el chat no se muestra.

## Instagram con la API de Meta

### Variables en Vercel (Settings → Environment Variables)

| Variable | Valor |
|---|---|
| `GEMINI_API_KEY` | La que ya usa la landing |
| `IG_VERIFY_TOKEN` | Un texto inventado; el mismo que se carga en Meta |
| `IG_ACCESS_TOKEN` | Token de la cuenta de Instagram, generado en Meta |
| `META_APP_SECRET` | Secreto de la app. Sin esto, cualquiera puede simular mensajes |

Después de cargar o cambiar una variable hay que hacer Redeploy.

Meta muestra dos secretos (el de la app, en *App settings → Basic*, y el de Instagram, en *API setup with Instagram login*) y no aclara cuál firma. Se pueden cargar los dos separados por coma: `secreto1,secreto2`.

### Puesta en marcha

1. Cuenta de Instagram profesional (Empresa o Creador).
2. En https://developers.facebook.com crear una app con el caso de uso de Instagram y entrar a **API setup with Instagram login**.
3. **Generate access tokens:** agregar la cuenta, generar el token y activar su suscripción a webhooks.
4. Cargar las variables en Vercel y hacer Redeploy.
5. **Configure webhooks:** URL `https://coach-jp-program-builder.vercel.app/api/ig-webhook`, el mismo `IG_VERIFY_TOKEN`, **Verify and save**, y suscribirse al campo `messages`.
6. Pasar la app a **Live** (pide una URL de política de privacidad).
7. Mandar un DM desde otra cuenta.

### Si la app usa Facebook Login (Instagram vinculado a una página)

- `IG_ACCESS_TOKEN` tiene que ser el **token de la página** (empieza con `EAA`), generado en la configuración de Messenger de la app. También sirve uno de usuario que tenga acceso a la página, pero los del Graph API Explorer vencen en una o dos horas.
- El campo `messages` se suscribe en el objeto **Instagram**. Suscribirlo solo en la **página** trae los mensajes de Messenger, no los DM.

### Diagnóstico

Abrir `https://coach-jp-program-builder.vercel.app/api/ig-webhook?diagnostico=IG_VERIFY_TOKEN` (con el valor real). Muestra variables faltantes, vencimiento y permisos del token, páginas y suscripciones, sin mostrar claves.

Al mandar un DM, en Vercel → Logs tienen que aparecer, con el prefijo `[ig-webhook]`: `POST recibido` → `Texto recibido` → `Respuesta de Gemini` → `DM enviado`. El primero que falte indica dónde se cortó. Si no aparece `POST recibido`, Meta no está mandando el evento.

### Para tener en cuenta

- **El token vence a los 60 días** y, una vez vencido, no se puede renovar: hay que generar otro, cargarlo en Vercel y hacer Redeploy.
- Contesta todos los DM de texto, también los de amigos o alumnos, y sigue contestando aunque alguien responda a mano.
- Para apagarlo: desactivar la suscripción a webhooks en Meta.
- Cada DM se responde sin recordar los anteriores.
- Máximo 10 respuestas por persona cada 10 minutos, para no entrar en bucle con otros bots.

## Cambios frecuentes

| Quiero… | Dónde |
|---|---|
| Cambiar lo que sabe o cómo habla | `SYSTEM_INSTRUCTION` en `api/_gemini.js` (vale para los dos chats) |
| Cambiar de modelo | Variable `GEMINI_MODEL` en Vercel, y después Redeploy |
| Cambiar la clave | Variable `GEMINI_API_KEY` en Vercel, y después Redeploy |
| Permitir otro dominio | `ALLOWED_ORIGINS` en `api/chat.js` |
| Apagar el chat | Dejar `CHAT_API_URL = ''` en `landing.html` |

## Si algo falla

- `"ok":false`: falta la clave, o se cargó sin hacer Redeploy.
- 404 en `/api/chat`: Vercel publicó una rama que no tiene `api/chat.js`.
- El chat abre pero siempre da error: Vercel → proyecto → **Logs** muestra el motivo que devolvió Gemini.

- Meta no verifica la URL: `IG_VERIFY_TOKEN` no coincide o falta el Redeploy.
- Logs con `firma inválida`: `META_APP_SECRET` no es el correcto; probar con los dos secretos.
- Logs con `Meta rechazó el envío`: token vencido, mal copiado o sin permiso de mensajes.

Pruebas (no gastan cuota): `node --test tests/chat/*.test.js`

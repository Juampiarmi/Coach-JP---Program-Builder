# Chat con IA: landing e Instagram

- `landing.html` (GitHub Pages) → `api/chat.js` (Vercel) → Gemini
- Instagram DM → ManyChat → `api/ig-chat.js` (Vercel) → Gemini

Los dos comparten reglas, modelos y reintentos en `api/_gemini.js`. Las claves viven solo en Vercel.

## Puesta en marcha

1. **Clave:** en https://aistudio.google.com/apikey crear una API key y copiarla.
2. **Vercel:** en https://vercel.com/new entrar con GitHub e importar `Coach-JP---Program-Builder`.
   - Application Preset / Framework: **Other**. Root Directory: **`./`**. El resto lo define `vercel.json`.
   - Environment Variables: nombre `GEMINI_API_KEY`, valor la clave.
   - **Deploy**.
3. **Probar:** abrir `https://TU-PROYECTO.vercel.app/api/chat`. Tiene que decir `"ok":true`.
4. **Conectar:** en `landing.html`, buscar `CHAT_API_URL` y pegar esa URL entre las comillas. Mientras esté vacía, el chat no se muestra.

## Instagram con ManyChat

1. **Secreto:** en Vercel → Settings → Environment Variables, crear `MANYCHAT_SECRET` con un texto largo e inventado, y hacer Redeploy. Sin esa variable, cualquiera que conozca la URL puede gastar la cuota de Gemini.
2. **External Request** en ManyChat:
   - Método `POST`, URL `https://coach-jp-program-builder.vercel.app/api/ig-chat`
   - Header `x-ig-secret` con el mismo secreto (también se acepta como `secret` en el body)
   - Body: `{ "message": "<Last Text Input>" }`, insertando el campo desde el selector de ManyChat
3. **Response mapping:** `$.reply` → un campo de texto del contacto (por ejemplo `ia_reply`).
4. Mensaje siguiente del flujo: el contenido de ese campo.

ManyChat corta a los 10 segundos. Por eso este endpoint limita todos los intentos a 8 segundos en total y, si Gemini no contesta, devuelve un aviso con el link de WhatsApp.
Cada DM se responde sin recordar los anteriores.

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

- Instagram devuelve 401: el secreto de ManyChat no coincide con `MANYCHAT_SECRET`.

Pruebas (no gastan cuota): `node --test tests/chat/*.test.js`

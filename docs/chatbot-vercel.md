# Chat con IA de `landing.html`

`landing.html` (GitHub Pages) → `api/chat.js` (Vercel) → Gemini. La clave vive solo en Vercel.

## Puesta en marcha

1. **Clave:** en https://aistudio.google.com/apikey crear una API key y copiarla.
2. **Vercel:** en https://vercel.com/new entrar con GitHub e importar `Coach-JP---Program-Builder`.
   - Application Preset / Framework: **Other**. Root Directory: **`./`**. El resto lo define `vercel.json`.
   - Environment Variables: nombre `GEMINI_API_KEY`, valor la clave.
   - **Deploy**.
3. **Probar:** abrir `https://TU-PROYECTO.vercel.app/api/chat`. Tiene que decir `"ok":true`.
4. **Conectar:** en `landing.html`, buscar `CHAT_API_URL` y pegar esa URL entre las comillas. Mientras esté vacía, el chat no se muestra.

## Cambios frecuentes

| Quiero… | Dónde |
|---|---|
| Cambiar lo que sabe o cómo habla | `SYSTEM_INSTRUCTION` en `api/chat.js` |
| Cambiar de modelo | Variable `GEMINI_MODEL` en Vercel, y después Redeploy |
| Cambiar la clave | Variable `GEMINI_API_KEY` en Vercel, y después Redeploy |
| Permitir otro dominio | `ALLOWED_ORIGINS` en `api/chat.js` |
| Apagar el chat | Dejar `CHAT_API_URL = ''` en `landing.html` |

## Si algo falla

- `"ok":false`: falta la clave, o se cargó sin hacer Redeploy.
- 404 en `/api/chat`: Vercel publicó una rama que no tiene `api/chat.js`.
- El chat abre pero siempre da error: Vercel → proyecto → **Logs** muestra el motivo que devolvió Gemini.

Pruebas (no gastan cuota): `node --test tests/chat/chat-api.test.js`

# Frontend unificado (HU-1 a HU-5)

Base: el esqueleto de H4_FINAL (App, layouts, shared, HU-5). Sobre él:
- `features/hu1-cuenta`: HU-1 final (conectada a la API) + `SesionContext.js`; el login guarda `tipoCuenta`.
- `features/hu2-local`: HU-2 final (API). `App.jsx` envuelve `LayoutLocal` con `CartaProvider`; en `LayoutLocal.jsx` se usa `local.nombre` y se quitó "Restablecer datos de prueba".
- `features/hu3-catalogo`: el frontend nuevo de HU-3 (API). Las llamadas van a `/catalogo/...` y el carrito usa el id del usuario con sesión (sin sesión, el usuario 1 de prueba). Se quitaron sus rutas `/` y `*` (son de HU-1).
- `features/hu4-pedidos`: HU-4 final (zip `Campus-Pide-hu4-final`). Ya no manda productos: solo `usuarioId` y `franja`; tras confirmar vuelve a cargar el carrito de HU-3. Usa `VITE_API_URL`.
- `features/hu5-bandeja`: **conectada a la API** (`api.js` es su único archivo con `fetch`). `PanelLocal` toma el id del local de la sesión de HU-1 (cuenta de tipo local), pide `/bandeja/:localId` al entrar y cada 30 s, y llama a la API al preparar, marcar listo, retroceder, entregar, rechazar y marcar «no recogido». `ResumenDia` y el contador del menú también salen de la API; ya no se usa `seed.json` ni la hora fija 11:24. Las tarjetas abren el detalle al pulsar el código.
- HU-2: `CartaProvider` pide el contador de pedidos en curso a HU-5 (antes lo leía del `seed.json`).
- HU-4: entienden los estados nuevos `recibido` y `no_recogido`, y el comensal ve el motivo cuando el local rechaza su pedido.

`.env`: `VITE_API_URL=http://localhost:5000` (HU-2 a HU-5 lo usan). Opcional para la demo con los pedidos de ejemplo: `VITE_FECHA_DEMO=15/09/2026` y `VITE_HORA_DEMO=11:24` (ver `.env.example`).
`npm install && npm run dev`. No pude compilar aquí (sin red para instalar dependencias): se revisó que todos los imports resuelvan.

Pendiente: los `fetch` de HU-1 siguen con `http://localhost:5000` escrito a mano (no funcionará desplegado).

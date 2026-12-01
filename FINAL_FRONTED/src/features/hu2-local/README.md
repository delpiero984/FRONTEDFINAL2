# HU-2 — Local y carta (entrega final)

Panel del local: perfil y horario, categorías, productos, opciones y agregados, disponibilidad del día y estado del local (mockups 2.1 a 2.6).
**Todos los datos vienen de la API REST** (`campus-pide-api`) con `fetch` + `async/await`; nada sale del `seed.json` ni del `localStorage`.

## Cómo viajan los datos

```
Pantalla (pages/*.jsx)
   │  llama a una acción:  crearCategoria("Combos")
   ▼
useCarta.js   ── intentar(): try/catch, aviso de éxito o error
   │  await api.crearCategoria(local.id, "Combos")
   ▼
api.js        ── fetch(`${VITE_API_URL}/locales/1/categorias`, { method: "POST", body })
   │
   ▼  HTTP  →  Express (rutas → controlador → repositorio → Prisma → PostgreSQL)
   │
   ◄  201 Created  { id: 9, localId: 1, nombre: "Combos", orden: 7 }
useCarta.js   ── setCategorias([...lista, nueva])  → React vuelve a pintar
```

## Archivos

| Archivo | Qué hace |
|---|---|
| `api.js` | **Único archivo con `fetch`.** Una función por endpoint; lanza un `Error` con el mensaje del servidor si la respuesta no es `ok` |
| `CartaContext.js` | `createContext` de HU-2 |
| `CartaProvider.jsx` | Toma el id del local de la sesión (HU-1), pide local + categorías + productos con `Promise.all` en un `useEffect` y muestra *cargando* / *error con Reintentar* / *inicia sesión* |
| `useCarta.js` | Hook con los datos y las acciones `async`. Si la API responde bien actualiza el estado con lo que devolvió el servidor; si falla muestra el error y devuelve `null` |
| `validaciones.js` | Reglas de los formularios (la API repite las mismas en el servidor) |
| `rutas.jsx` | Rutas de la HU-2 (dentro de `layouts/LayoutLocal.jsx`) |
| `pages/PerfilLocal.jsx`, `pages/EditarPerfil.jsx` | 2.1 — perfil del local |
| `pages/Horario.jsx` | 2.2 — horario por día y vista previa de franjas |
| `pages/MiCarta.jsx` | 2.3 — categorías, búsqueda, filtro y paginación |
| `pages/ProductoForm.jsx` | 2.4 — nuevo / editar producto con vista previa |
| `pages/Opciones.jsx` | 2.5 — grupos de opciones y alternativas |
| `pages/Disponibilidad.jsx` | 2.6 — estado del local y agotados del día |

## Endpoints que usa

| Acción en pantalla | Verbo y ruta |
|---|---|
| Cargar el panel | `GET /locales/:id`, `GET /locales/:id/categorias`, `GET /locales/:id/productos` |
| Guardar perfil | `PUT /locales/:id` |
| Cambiar estado (cabecera y 2.6) | `PATCH /locales/:id/estado` |
| Guardar horario | `PUT /locales/:id/horario` |
| Nueva / renombrar / eliminar categoría | `POST /locales/:id/categorias`, `PUT /categorias/:id`, `DELETE /categorias/:id` |
| Nuevo / editar / quitar producto | `POST /locales/:id/productos`, `PUT /productos/:id`, `DELETE /productos/:id` |
| Marcar agotado / disponible | `PATCH /productos/:id/disponibilidad` |
| Restablecer todos los agotados | `PATCH /locales/:id/agotados` |
| Guardar / eliminar grupo de opciones | `POST /productos/:id/grupos`, `PUT /grupos/:id`, `DELETE /grupos/:id` |

## Configuración

Archivo `.env` en la raíz del front (no se sube; se sube `.env.example`):

```
VITE_API_URL=http://localhost:5000
```

En GitHub Pages el valor es la URL de la API en Render (sin `/` al final). Vite lo "pega" en el código al hacer `npm run build`, por eso hay que volver a desplegar el front si cambia.

## Supuestos y límites

- Entra al panel solo una cuenta con `tipoCuenta === "local"` (lo guarda el login de HU-1). Si se recarga la página, la sesión de HU-1 se pierde (está en `useState`) y hay que volver a iniciar sesión.
- Las fotos se reducen a 600 px en el navegador y se guardan como texto (data URL) en la base de datos; por eso la API acepta JSON de hasta 5 MB. En un sistema real irían a un almacenamiento de archivos y en la BD solo la URL.
- Las categorías solo se pueden eliminar si están vacías (el front desactiva el botón y la API responde 409).
- El contador "Bandeja del día" todavía lee los pedidos del seed (`useDatos`), porque los pedidos son de HU-4/HU-5.
- La API no tiene tokens (JWT): cualquiera que conozca las rutas podría llamarlas. Es un límite conocido del proyecto.

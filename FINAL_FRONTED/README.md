# Campus Pide — Proyecto del grupo · Programación Web 2026-2

Plataforma web para pedir con anticipación en las cafeterías del campus y recoger el pedido sin hacer cola (Tema 8).

**Entrega 1 (semana 9):** interfaz de usuario en React con los datos manejados íntegramente en el front. Los datos salen de `public/data/seed.json` y los cambios se guardan en el `localStorage` del navegador.

## Cómo ejecutar

Requisitos: Node.js LTS y Git.

```bash
npm install            # instala las dependencias
npm run dev            # abre la app en http://localhost:5173
npm run lint           # revisa el código (incluye las reglas de los Hooks)
npm run build          # comprueba que compila para producción
npm run validar-seed   # comprueba que el seed cumpla el contrato de datos
```

Rutas de entrada: `/` (visitante y comensal) y `/local/carta` (panel del local).

## Historias y responsables

| HU | Historia | Responsable | Carpeta | Estado |
|---|---|---|---|---|
| HU-1 | Cuenta y acceso | _(completar)_ | `src/features/hu1-cuenta` | Pantallas provisionales |
| HU-2 | Local y carta | _(completar)_ | `src/features/hu2-local` | Implementada |
| HU-3 | Catálogo y carrito | _(completar)_ | `src/features/hu3-catalogo` | Pantallas provisionales |
| HU-4 | Pedidos | _(completar)_ | `src/features/hu4-pedidos` | Pantallas provisionales |
| HU-5 | Bandeja del local | _(completar)_ | `src/features/hu5-bandeja` | Pantallas provisionales |

El grupo tiene 5 integrantes: HU-6 (valoraciones) y HU-7 (métricas y administración) no se desarrollan.

## Estructura

```
public/data/seed.json        Datos semilla del grupo (uno solo para todos)
docs/CONTRATO_DE_DATOS.md    Estructura de cada entidad y quién es su dueño
scripts/validar-seed.mjs     Valida el seed contra el contrato
src/
  App.jsx                    Junta las rutas de todas las HU, agrupadas por layout
  main.jsx                   Punto de entrada
  estilos/global.css         Estilos comunes (paleta y tipografía de los mockups)
  services/datosService.js   ÚNICO acceso a datos: fetch del seed + localStorage
  context/DatosProvider.jsx  Estado común con todos los datos + guardarCambio() + avisos
  hooks/useDatos.js          Lee los datos comunes
  hooks/useTituloPagina.js   Título de la pestaña
  layouts/
    LayoutComensal.jsx       Visitante y comensal (HU-1, HU-3, HU-4)
    LayoutLocal.jsx          Panel del local (HU-2, HU-5)
  shared/                    Módulo compartido: componentes y utilidades comunes
    components/              Badge, Campo, Modal, ConfirmDialog, EstadoVacio, Aviso, Imagen, Paginacion…
    utils/                   formato (soles, contar…), horario (franjas), estados, imágenes
  features/                  Una carpeta por historia
    hu1-cuenta/rutas.jsx
    hu2-local/               rutas.jsx, useCarta.js, validaciones.js, pages/
    hu3-catalogo/rutas.jsx
    hu4-pedidos/rutas.jsx
    hu5-bandeja/rutas.jsx
```

## Cómo agregar tu historia

1. Crea tus pantallas en `src/features/huX-…/pages/`.
2. En `src/features/huX-…/rutas.jsx` reemplaza cada `<Pendiente />` por tu componente. Ya están las rutas de tus mockups.
3. Crea tu hook en tu carpeta (como `useCarta.js` de HU-2). Usa `useDatos()` para leer los datos y `guardarCambio()` para escribir:

```js
const { datos, guardarCambio } = useDatos();

// Leer: los datos de cualquier entidad
const locales = datos.locales;

// Escribir: SOLO en las entidades de tu HU, devolviendo una copia (nunca mutar)
guardarCambio((d) => ({ ...d, pedidos: [...d.pedidos, nuevoPedido] }), "Pedido confirmado.");
```

`guardarCambio` actualiza el estado, guarda en el navegador y muestra el aviso de resultado. Así se cumple el requisito «toda operación de escritura notifica su resultado».

## Reglas del grupo

- **Contrato de datos:** cada entidad tiene un dueño (`docs/CONTRATO_DE_DATOS.md`). Nadie escribe sobre las entidades de otra HU; para leerlas se usa `useDatos()`. Cambiar el contrato o el seed requiere acuerdo del grupo.
- **Componentes comunes:** antes de crear un botón, modal, etiqueta o campo, revisa `src/shared/`. Si algo común necesita cambiar, se acuerda con el grupo.
- **Capas:** las pantallas no leen el JSON ni el `localStorage`; eso lo hace solo `services/datosService.js`. En la entrega 2 se cambia ese archivo por llamadas a la API.
- **Requisitos de interfaz:** responsiva, en español, errores junto al campo, confirmación antes de acciones destructivas y estado vacío en vistas sin datos.
- **Antes de cada pull request:** `npm run lint` y `npm run build` sin errores.

## Cómo trabajamos con Git

Un solo repositorio, una rama por integrante e integración por *pull request* revisado por otro miembro. El historial de commits es la evidencia de la participación individual.

Primera vez:

```bash
git clone git@github.com:USUARIO/campus-pide.git
cd campus-pide
npm install
git switch -c hu3-catalogo        # tu rama: hu1-cuenta, hu3-catalogo, hu4-pedidos, hu5-bandeja
```

Mientras trabajas (commits pequeños, con mensajes en imperativo):

```bash
git add .
git commit -m "Agregar listado de locales abiertos"
git push -u origin hu3-catalogo   # la primera vez; después basta con git push
```

Para integrar: en GitHub abre un **Pull request** de tu rama hacia `main`, pide revisión a otro integrante y, cuando lo aprueben, haz *merge*.

Para traer lo que otros ya integraron:

```bash
git switch main
git pull
git switch hu3-catalogo
git merge main
```

Si aparece un conflicto, edita el archivo, decide qué conservar, borra las marcas `<<<<<<<`, `=======`, `>>>>>>>` y luego haz `git add` y `git commit`.

## Generar el archivo de entrega (uno por grupo)

Con todo integrado en `main` y comprobado (`npm install`, `npm run build`):

```bash
git switch main
git pull
git archive --format=zip -o entrega1-campus-pide.zip main
```

El zip contiene solo los archivos del repositorio, sin `node_modules`. También sirve **Code → Download ZIP** en GitHub.

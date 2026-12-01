import LandingPage from "./componentesHU1/LandingPage.jsx";
import RegistrarUsuario from "./componentesHU1/RegistrarUsuario.jsx";
import RegistrarLocal from "./componentesHU1/RegistrarLocal.jsx";
import RecuperarAcceso1 from "./componentesHU1/RecuperarAcceso1.jsx";
import AccesoDenegado from "./componentesHU1/AccesoDenegado.jsx";
import PaginaNoEncontrada from "./componentesHU1/PaginaNoEncontrada.jsx";
import { IniciarSesionConectado, ProfileConectado } from "./SesionHU1.jsx";

// HU-1 — Cuenta y acceso. Estas pantallas traen su propia barra y pie, por eso se muestran
// sin LayoutComensal (ver App.jsx).
// Cada pantalla tiene dos rutas: la del esqueleto del grupo (/login, /registro…) y la que ya
// usan los enlaces del código de HU-1 (/iniciarSesion, /crearCuenta…).
export const rutasHU1 = [
  { path: "/", element: <LandingPage /> },
  { path: "/login", element: <IniciarSesionConectado /> },
  { path: "/iniciarSesion", element: <IniciarSesionConectado /> },
  { path: "/registro", element: <RegistrarUsuario /> },
  { path: "/crearCuenta", element: <RegistrarUsuario /> },
  { path: "/registro-local", element: <RegistrarLocal /> },
  { path: "/registrarLocal", element: <RegistrarLocal /> },
  { path: "/recuperar", element: <RecuperarAcceso1 /> },
  { path: "/recuperarAcceso", element: <RecuperarAcceso1 /> },
  { path: "/mi-cuenta", element: <ProfileConectado /> },
  { path: "/profile", element: <ProfileConectado /> },
  { path: "/acceso-denegado", element: <AccesoDenegado /> },
  { path: "/noAcceso", element: <AccesoDenegado /> },
  // En la App original de HU-1 esta era la ruta "/*": sirve de página 404 para el lado comensal.
  { path: "*", element: <PaginaNoEncontrada /> },
];

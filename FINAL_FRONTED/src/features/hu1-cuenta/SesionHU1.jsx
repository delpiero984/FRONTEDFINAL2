import { useContext, useEffect, useState } from "react";
import IniciarSesion from "./componentesHU1/IniciarSesion.jsx";
import Profile from "./componentesHU1/Profile.jsx";
import { SesionContext } from "./SesionContext.js";

// UNIÓN: la App original de HU-1 guardaba `usuarioActual` con useState y se lo pasaba por props
// a IniciarSesion y Profile. Aquí se hace lo mismo con un Provider, porque las rutas ahora viven
// en rutas.jsx. Los componentes de HU-1 no se modificaron.
const CLAVE_SESION = "campus-pide:sesion";

// Lee la sesión guardada en esta pestaña (sessionStorage). Si no hay o el navegador no deja, devuelve null.
function leerSesion() {
  try {
    const texto = sessionStorage.getItem(CLAVE_SESION);
    return texto ? JSON.parse(texto) : null;
  } catch {
    return null;
  }
}

export function SesionProvider({ children }) {
  // Estado inicial perezoso: leerSesion solo se ejecuta al montar, así recargar la página (F5) no cierra la sesión.
  const [usuarioActual, setUsuarioActual] = useState(leerSesion);

  // Efecto: sincroniza el estado con sessionStorage (un sistema externo) cada vez que cambia la sesión.
  useEffect(() => {
    try {
      if (usuarioActual) sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuarioActual));
      else sessionStorage.removeItem(CLAVE_SESION);
    } catch {
      // Sin acceso a sessionStorage la sesión dura solo hasta recargar.
    }
  }, [usuarioActual]);
  return <SesionContext.Provider value={{ usuarioActual, setUsuarioActual }}>{children}</SesionContext.Provider>;
}

export function IniciarSesionConectado() {
  const { setUsuarioActual } = useContext(SesionContext);
  return <IniciarSesion setUsuarioActual={setUsuarioActual} />;
}

export function ProfileConectado() {
  const { usuarioActual, setUsuarioActual } = useContext(SesionContext);
  return <Profile usuarioActual={usuarioActual} setUsuarioActual={setUsuarioActual} />;
}

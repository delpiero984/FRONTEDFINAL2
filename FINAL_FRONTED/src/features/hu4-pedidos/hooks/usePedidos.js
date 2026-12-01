import { useEffect, useState } from "react";
import { API } from "../data/api.js";
import { useUsuarioId } from "./useUsuarioId.js";

// Mis pedidos: GET /pedidos/usuario/1
export function usePedidos() {
  const usuarioId = useUsuarioId();
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(API + "/pedidos/usuario/" + usuarioId)
      .then((res) => res.json())
      .then((datos) => {
        if (datos.message) {
          setError(datos.message);
        } else {
          setPedidos(datos);
        }
      })
      .catch(setError)
      .finally(() => setCargando(false));
  }, [usuarioId]);

  return { pedidos, cargando, error };
}

// Un pedido por su código: GET /pedidos/PED-4901?usuarioId=1
export function usePedido(codigo) {
  const usuarioId = useUsuarioId();
  const [pedido, setPedido] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(API + "/pedidos/" + codigo + "?usuarioId=" + usuarioId)
      .then((res) => res.json())
      .then((datos) => {
        if (datos.message) {
          setError(datos.message);
        } else {
          setPedido(datos);
        }
      })
      .catch(setError)
      .finally(() => setCargando(false));
  }, [codigo, usuarioId]);

  return { pedido, setPedido, cargando, error };
}

// Lo que se va a pedir (el carrito de la historia 3): GET /pedidos/resumen/1
export function useResumen(usuarioId) {
  const [resumen, setResumen] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(API + "/pedidos/resumen/" + usuarioId)
      .then((res) => res.json())
      .then((datos) => {
        if (datos.message) {
          setError(datos.message);
        } else {
          setResumen(datos);
        }
      })
      .catch(setError)
      .finally(() => setCargando(false));
  }, [usuarioId]);

  return { resumen, cargando, error };
}

// Franjas del local: GET /franjas?local=Cafetería Central
// errorConfirmar está en la lista para volver a pedir las franjas si falló al confirmar
export function useFranjas(local, errorConfirmar) {
  const [info, setInfo] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!local) {
      return;
    }
    fetch(API + "/franjas?local=" + encodeURIComponent(local))
      .then((res) => res.json())
      .then((datos) => {
        if (datos.message) {
          setError(datos.message);
        } else {
          setInfo(datos);
        }
      })
      .catch(setError)
      .finally(() => setCargando(false));
  }, [local, errorConfirmar]);

  return { info, cargando, error };
}

import { Link } from "react-router";
import { useCarta } from "../useCarta.js";
import { useTituloPagina } from "../../../hooks/useTituloPagina.js";
import { formatearTelefono } from "../../../shared/utils/formato.js";
import Badge, { BadgeEstadoLocal } from "../../../shared/components/Badge.jsx";
import EncabezadoPagina from "../../../shared/components/EncabezadoPagina.jsx";
import Imagen from "../../../shared/components/Imagen.jsx";

// Promedio de preparación de los productos disponibles (se calcula, no se guarda).
function preparacionPromedio(productos) {
  const disponibles = productos.filter((p) => p.disponibilidad === "disponible");
  if (disponibles.length === 0) return 0;
  const total = disponibles.reduce((suma, p) => suma + p.tiempoPreparacionMin, 0);
  return Math.round(total / disponibles.length);
}

// Mockup 2.1 — Perfil del local (lectura).
export default function PerfilLocal() {
  useTituloPagina("Perfil del local");
  const { local, productos } = useCarta();
  const enCarta = productos.filter((p) => p.disponibilidad !== "retirado").length;

  return (
    <>
      <EncabezadoPagina
        migas={["Local", "Perfil del local"]}
        titulo="Perfil del local"
        acciones={
          <Link to="/local/perfil/editar" className="boton boton--secundario">
            Editar perfil
          </Link>
        }
      />

      <article className="tarjeta perfil">
        <Imagen
          src={local.fotos[0]}
          alt={`Portada de ${local.nombre}`}
          etiqueta="foto de portada del local"
          className="perfil__portada"
        />

        <div className="perfil__cuerpo">
          <div className="perfil__identidad">
            <Imagen src={local.logoUrl} alt={`Logotipo de ${local.nombre}`} etiqueta="logo" className="perfil__logo" />
            <div>
              <h2 className="perfil__nombre">
                {local.nombre}
                <BadgeEstadoLocal estado={local.estado} />
                {/* Sin HU-7 (administrador), todo local registrado queda publicado (ver contrato de datos). */}
                <Badge tono="exito">Publicado en el directorio</Badge>
              </h2>
              <p className="texto-tenue">
                {local.ubicacion} · Sede {local.sede[0].toUpperCase() + local.sede.slice(1)} · RUC {local.ruc}
              </p>
              <p className="perfil__descripcion">{local.descripcion}</p>
            </div>
          </div>

          {local.fotos.length > 0 ? (
            <div className="perfil__galeria">
              {local.fotos.map((url, i) => (
                <Imagen key={url} src={url} alt={`Foto ${i + 1} del local`} etiqueta="galería del local" className="perfil__foto" />
              ))}
            </div>
          ) : (
            <p className="alerta alerta--info">
              Aún no agregas fotografías del local. <Link to="/local/perfil/editar">Agrégalas desde Editar perfil</Link>.
            </p>
          )}

          <dl className="perfil__datos">
            <div>
              <dt>Correo</dt>
              {/* Si el local aún no puso un correo de contacto, se muestra el de su cuenta (HU-1). */}
              <dd>{local.correoContacto || local.correo}</dd>
            </div>
            <div>
              <dt>Teléfono</dt>
              <dd>{formatearTelefono(local.telefono)}</dd>
            </div>
            <div>
              <dt>Preparación promedio</dt>
              <dd>{preparacionPromedio(productos)} minutos</dd>
            </div>
            <div>
              <dt>Productos en carta</dt>
              <dd>{enCarta}</dd>
            </div>
          </dl>
        </div>
      </article>
    </>
  );
}

import { useNombreUsuario } from "../../../hooks/useNombreUsuario.js";
import BotonCarrito from "../components/BotonCarrito";
import { textoHorario } from "../utils/horarioLocal.js";
import { useCarrito } from "../context/useCarrito.js";

import { useState, useEffect } from "react";
import { useNavigate} from "react-router";

export default function Locales() {
    const navigate = useNavigate();
  const usuarioVisible = useNombreUsuario();
    const { rutaDelLocal, consultarAPI } = useCarrito();
    const [locales, setLocales] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [busqueda, setBusqueda] = useState("");
    const [verCartas, setVerCartas] = useState(false);

    useEffect(() => {
        let activo = true;

        async function obtenerLocales() {
            try {
                const datos = await consultarAPI("/catalogo/locales");
                    if (activo) {
                    setLocales(datos);
                    setError("");
                }
            } catch {
                if (activo) {
                    setError("No se pudieron cargar los locales");
                }
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        }
        obtenerLocales();
        return function () {
            activo = false;
        };
    }, [consultarAPI]);


    const [soloAbiertos, setSoloAbiertos] = useState(false);
    const [orden, setOrden] = useState("espera");

    const cantidadAbiertos = locales.filter(local => local.abierto).length;
    const cantidadCerrados = locales.length - cantidadAbiertos;
    const todosCerrados = locales.length > 0 && cantidadAbiertos === 0;
    const pantallaCierre = !verCartas && todosCerrados;

    const localesFiltrados = locales.filter(local => {
        const coincide = local.nombre.toLowerCase().includes(busqueda.toLowerCase().trim());
        return coincide && (!soloAbiertos || local.abierto);
    });

    localesFiltrados.sort((a, b) => {
        if (a.abierto !== b.abierto) return a.abierto ? -1 : 1;
        if (orden === "espera") {
            return parseInt(a.preparacion) - parseInt(b.preparacion);
        } else {
            return parseFloat(b.calificacion) - parseFloat(a.calificacion);
        }
    });

    return (
        <div className="min-h-screen bg-[#FFFBF8] flex flex-col font-sans text-[#261915]">

            {/* Contenedor principal */}
            <div className="flex flex-1 flex-col rounded-t-xl border border-[#EFE2DC] bg-[#FFFBF8] overflow-hidden">

                {/* Barra de navegación */}
                <header className="border-b border-[#EFE2DC] bg-[#FFFFFF]">
                    <div className="flex flex-wrap items-center gap-3 px-9 py-3">

                        <h2
                            onClick={() => navigate("/locales")}
                            className="text-xl font-bold text-[#D6402F] mr-1 cursor-pointer"
                        >
                            Campus Pide
                        </h2>

                        <select
                            onChange={(evento) => {
                                if (evento.target.value) {
                                    navigate(rutaDelLocal(evento.target.value));
                                }
                            }}
                            defaultValue=""
                            className="rounded-lg border border-[#EFE2DC] bg-[#FFFFFF] px-3 py-3 text-xs text-[#261915] outline-none"
                        >
                            <option value="" disabled>
                                Seleccionar local
                            </option>
                            {locales.map(local => (
                                <option key={local.id} value={local.id}>
                                    {local.nombre}
                                </option>
                            ))}
                        </select>

                        <input
                            type="text"
                            placeholder="Buscar local..."
                            value={busqueda}
                            onChange={evento => setBusqueda(evento.target.value)}
                            className="h-11 min-w-55 w-full flex-1 rounded-lg border border-[#EFE2DC] bg-white px-4 text-sm text-[#261915] outline-none focus:border-[#D6402F]"
                        />
                        <BotonCarrito />

                        <button
                            type="button"
                            className="flex items-center gap-2 rounded-lg border border-[#EFE2DC] bg-white px-3 py-2.5 text-xs text-[#261915]"
                        >
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FCEAE7] text-[10px] font-bold text-[#D6402F]">
                                {usuarioVisible.iniciales}
                            </span>
                            {usuarioVisible.nombre}
                            <span className="text-[10px] text-[#7C6960]">▼</span>
                        </button>
                    </div>

                    {/* Navegación */}
                    <nav className="flex gap-7 border-t border-[#EFE2DC] px-10">
                        <a
                            href="/locales"
                            className="border-b-2 border-[#D6402F] px-2 py-3 text-xs font-semibold text-[#D6402F]"
                        >
                            Locales
                        </a>

                        <a
                            href="#"
                            className="px-1 py-3 text-xs text-[#7C6960] hover:text-[#D6402F]"
                        >
                            Mis pedidos
                        </a>

                        <a
                            href="#"
                            className="px-1 py-3 text-xs text-[#7C6960] hover:text-[#D6402F]"
                        >
                            Mis calificaciones
                        </a>

                        <a
                            href="#"
                            className="px-1 py-3 text-xs text-[#7C6960] hover:text-[#D6402F]"
                        >
                            Mi cuenta
                        </a>
                    </nav>
                </header>

                {/* Contenido principal */}
                <div className="mx-auto w-full max-w-275 flex-1 px-4 pt-10 pb-7">

                    {/* Título */}
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-4">

                        <div>
                            <h2 className="text-2xl font-bold tracking-tight text-[#261915]">
                                Locales del campus
                            </h2>

                            <p className="mt-1 text-xs text-[#7C6960]">
                                {cargando ? "Cargando locales..." : error ? "Catálogo no disponible" : todosCerrados
                                    ? "Ningún local recibe pedidos en este momento"
                                    : `${cantidadAbiertos} locales abiertos ahora · ${cantidadCerrados} cerrados · sede Monterrico`}
                            </p>
                        </div>

                    </div>

                    {cargando ? (
                        <p className="py-10 text-center text-sm text-[#7C6960]">Cargando locales...</p>
                    ) : error ? (
                        <p className="py-10 text-center text-sm text-[#D6402F]">{error}</p>
                    ) : pantallaCierre ? (

                        /* Pantalla de cierre */
                        <div>

                            <div className="flex flex-col items-center rounded-xl border border-[#EFE2DC] bg-[#FFFFFF] px-6 py-10 text-center">

                                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#EFE2DC] text-xl text-[#7C6960]">
                                    ◷
                                </div>

                                <h2 className="text-xl font-bold text-[#261915]">
                                    Ningún local está abierto ahora
                                </h2>

                                <p className="mt-3 max-w-md text-xs text-[#7C6960]">
                                    Los locales del campus reciben pedidos desde las 07:00. Puedes revisar
                                    las cartas mientras tanto y pedir en cuanto abram.
                                </p>

                                <div className="mt-5 flex flex-wrap justify-center gap-2">

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setVerCartas(true);
                                            setSoloAbiertos(false);
                                        }}
                                        className="rounded-lg bg-[#D6402F] px-5 py-3 text-xs font-semibold text-[#FFFFFF] cursor-pointer hover:bg-[#AB3024] transition-all"
                                    >
                                        Ver cartas de todos los locales
                                    </button>

                                    <button
                                        type="button"
                                        disabled
                                        title="Notificaciones aún no implementadas"
                                        className="rounded-lg border border-[#EFE2DC] bg-[#FFFFFF] px-5 py-3 text-xs font-bold text-black cursor-not-allowed "
                                    >
                                        Avísame cuando abran
                                    </button>
                                </div>
                                <p className="mt-2 text-[10px] text-[#7C6960]">Notificaciones aún no disponibles.</p>
                            </div>

                            {/* Próximas aperturas */}
                            <p className="mb-2 mt-4 text-[10px] font-bold tracking-widest text-[#7C6960]">
                                PRÓXIMAS APERTURAS
                            </p>

                            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">

                                {locales.map(local => ({
                                    ...local,
                                    hora: local.horario?.match(/\d{2}:\d{2}/)?.[0]
                                })).filter(local => local.hora).sort((a, b) => a.hora.localeCompare(b.hora)).slice(0, 3).map((local) => (

                                    <div
                                        key={local.id}
                                        className="flex items-center gap-3 rounded-xl border border-[#EFE2DC] bg-[#FFFFFF] p-3"
                                    >
                                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[#FCEAE7]">
                                            {local.imagen && <img src={local.imagen} alt={local.nombre} className="h-full w-full object-cover" />}
                                        </div>

                                        <div>
                                            <p className="text-xs font-semibold text-[#261915]">
                                                {local.nombre}
                                            </p>

                                            <p className="mt-1 text-[10px] text-[#7C6960]">
                                                Horario de apertura: {local.hora}
                                            </p>
                                        </div>
                                    </div>

                                ))}
                            </div>
                        </div>

                    ) : (

                        <>
                            {/* Filtros */}
                            <div className="mb-3 flex flex-wrap items-center justify-end gap-2">

                                <select className="rounded-lg border border-[#EFE2DC] bg-[#FFFFFF] px-3 py-2 text-xs text-[#261915]">
                                    <option>Sede: Monterrico</option>
                                </select>

                                <button
                                    type="button"
                                    onClick={() => setSoloAbiertos(!soloAbiertos)}
                                    className={`rounded-full px-4 py-3 text-xs font-semibold cursor-pointer transition-all ${soloAbiertos
                                        ? "bg-[#D6402F] text-[#FFFFFF]"
                                        : "bg-[#FCEAE7] text-[#D6402F]"
                                        }`}
                                >
                                    Solo abiertos {soloAbiertos ? "×" : ""}
                                </button>

                                <select
                                    value={orden}
                                    onChange={(evento) => setOrden(evento.target.value)}
                                    className="rounded-lg border border-[#EFE2DC] bg-[#FFFFFF] px-3 py-3 text-xs text-[#261915]"
                                >
                                    <option value="espera">
                                        Ordenar: menor espera
                                    </option>

                                    <option value="calificacion">
                                        Mejores calificados
                                    </option>
                                </select>
                            </div>

                            {/* Tarjetas de locales */}
                            <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">

                                {localesFiltrados.length === 0 && (
                                    <p className="col-span-full py-10 text-center text-sm text-[#7C6960]">
                                        No se encontraron locales.
                                    </p>
                                )}
                                {localesFiltrados.map((local) => (

                                    <div
                                        key={local.id}
                                        className={`overflow-hidden rounded-xl border border-[#EFE2DC] bg-[#FFFFFF] shadow-sm ${!local.abierto
                                            ? "shadow-none"
                                            : ""
                                            }`}
                                    >

                                        {/* Imagen de referencia */}
                                        <div className="flex h-32 items-center justify-center bg-[#FCEAE7]">
                                            {local.imagen ? (
                                                <img
                                                    src={local.imagen}
                                                    alt={local.nombre}
                                                    className={`h-full w-full object-cover ${!local.abierto ? "opacity-70" : ""}`}
                                                />
                                            ) : (
                                                <span className="font-mono text-[10px] tracking-wider text-[#7C6960]">
                                                    foto local
                                                </span>
                                            )}
                                        </div>

                                        {/* Información */}
                                        <div className="p-4">

                                            <div className="mb-1 flex flex-wrap items-center gap-2">
                                                <h3 className="text-sm font-bold text-[#261915]">
                                                    {local.nombre}
                                                </h3>

                                                <span
                                                    className={`rounded-full px-2 py-0.5 text-[9px] font-semibold text-[#FFFFFF] ${local.abierto
                                                        ? "bg-[#5B9B2E]"
                                                        : "bg-[#7C6960]"
                                                        }`}
                                                >
                                                    {local.abierto ? "Abierto" : "Cerrado"}
                                                </span>
                                            </div>

                                            <p className="text-xs text-[#7C6960]">
                                                {local.ubicacion} · {textoHorario(local)}
                                            </p>

                                            <p className="mb-3 text-xs text-[#7C6960]">
                                                {local.preparacion} de preparación · {local.calificacion} ★
                                            </p>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    navigate(rutaDelLocal(local.id));
                                                }}
                                                className={`w-full rounded-lg py-3 text-xs font-semibold transition-all ${local.abierto
                                                    ? "bg-[#D6402F] text-[#FFFFFF] cursor-pointer hover:bg-[#AB3024] active:scale-95"
                                                    : "border border-[#EFE2DC] bg-[#FFFFFF] text-[#7C6960] cursor-pointer hover:bg-[#FCEAE7] active:scale-95"
                                                    }`}
                                            >
                                                Ver carta
                                            </button>
                                        </div>
                                    </div>
                                ))}

                            </div>
                        </>
                    )}
                </div>

                {/* Pie de página */}
                <footer className="flex flex-wrap items-center justify-between gap-3 bg-[#261915] px-10 py-4 text-[10px] text-[#FFFFFF]">

                    <div className="flex flex-wrap items-center gap-6">
                        <span className="font-bold">Campus Pide</span>

                        <a href="/locales">
                            Locales
                        </a>

                        <a href="#">
                            Cómo funciona
                        </a>

                        <a href="#">
                            Términos del servicio
                        </a>

                        <span>campuspide@ulima.edu.pe</span>
                    </div>

                    <span className="text-[#7C6960]">
                        © Universidad de Lima
                    </span>
                </footer>

            </div>
        </div>
    );
}

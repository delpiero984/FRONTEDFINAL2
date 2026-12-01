import { useNombreUsuario } from "../../../hooks/useNombreUsuario.js";
import { Link, useNavigate } from "react-router";
const rutas = {"Cafetería Central":"/carta-cafeteria","Sanguchería pabellón E":"/carta-sangucheria","Café de Biblioteca":"/carta-biblioteca","Menú Universitario O":"/carta-menu","Juguería La Fuente":"/carta-jugueria"};
export default function BarraNavUsuario({nombreUsuario}) { const navigate = useNavigate(); const usuarioVisible = useNombreUsuario(); return (<header className="border-b border-[#EFE2DC] bg-[#FFFFFF]">
                    <div className="flex flex-wrap items-center gap-3 px-9 py-3">

                        <h2
                            onClick={() => navigate("/")}
                            className="text-xl font-bold text-[#D6402F] mr-1 cursor-pointer"
                        >
                            Campus Pide
                        </h2>

                        <select
                            onChange={(evento) => {
                                if (evento.target.value !== "") {
                                    navigate(rutas[evento.target.value]);
                                }
                            }}
                            defaultValue=""
                            className="rounded-lg border border-[#EFE2DC] bg-[#FFFFFF] px-3 py-3 text-xs text-[#261915] outline-none"
                        >
                            <option value="" disabled>
                                Seleccionar local
                            </option>
                            <option value="Cafetería Central">
                                Cafetería Central
                            </option>
                            <option value="Sanguchería pabellón E">
                                Sanguchería pabellón E
                            </option>
                            <option value="Café de Biblioteca">
                                Café de Biblioteca
                            </option>
                            <option value="Menú Universitario O">
                                Menú Universitario O
                            </option>
                            <option value="Juguería La Fuente">
                                Juguería La Fuente
                            </option>
                        </select>

                        <input
                            type="text"
                            placeholder="Buscar producto o local..."
                            className="h-11 min-w-55 w-full flex-1 rounded-lg border border-[#EFE2DC] bg-white px-4 text-sm text-[#261915] outline-none focus:border-[#D6402F]"
                        />
                        <Link to="/carrito" className="rounded-lg border border-[#EFE2DC] bg-white px-4 py-3 text-xs font-semibold text-[#261915]">Carrito</Link>

                        <button
                            type="button"
                            className="flex items-center gap-2 rounded-lg border border-[#EFE2DC] bg-white px-3 py-2.5 text-xs text-[#261915]"
                        >
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FCEAE7] text-[10px] font-bold text-[#D6402F]">
                                {usuarioVisible.iniciales}
                            </span>
                            {nombreUsuario || usuarioVisible.nombre}
                            <span className="text-[10px] text-[#7C6960]">▼</span>
                        </button>
                    </div>

                    {/* Navegación */}
                    <nav className="flex gap-7 border-t border-[#EFE2DC] px-10">
                        <Link
                            to="/locales"
                            className="border-b-2 border-[#D6402F] px-2 py-3 text-xs font-semibold text-[#D6402F]"
                        >
                            Locales
                        </Link>

                        <Link
                            to="/mis-pedidos"
                            className="px-1 py-3 text-xs text-[#7C6960] hover:text-[#D6402F]"
                        >
                            Mis pedidos
                        </Link>

                        <span
                            aria-disabled="true"
                            className="px-1 py-3 text-xs text-[#7C6960] cursor-default select-none"
                        >
                            Mis calificaciones
                        </span>

                        <Link
                            to="/mi-cuenta"
                            className="px-1 py-3 text-xs text-[#7C6960] hover:text-[#D6402F]"
                        >
                            Mi cuenta
                        </Link>
                    </nav>
                </header>); }

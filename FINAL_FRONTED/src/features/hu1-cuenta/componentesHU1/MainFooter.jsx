import { Link } from "react-router";
export default function MainFooter() { return (<footer className="flex flex-wrap items-center justify-between gap-3 bg-[#261915] px-10 py-4 text-[10px] text-[#FFFFFF]">

                    <div className="flex flex-wrap items-center gap-6">
                        <span className="font-bold">Campus Pide</span>

                        <Link className="text-[#FFFFFF]" to="/locales">
                            Locales

                        </Link>
                        <a className="text-[#FFFFFF]" href="#">
                            Cómo funciona
                        </a>

                        <a className="text-[#FFFFFF]" href="#">
                            Términos del servicio
                        </a>

                        <span>campuspide@ulima.edu.pe</span>
                    </div>

                    <span className="text-[#7C6960]">
                        © Universidad de Lima
                    </span>
                </footer>); }

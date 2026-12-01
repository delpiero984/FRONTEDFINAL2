import BarraNav from "./BarraNav"
import { Link } from "react-router";

export default function LandingPage() {
return <div>
    <BarraNav />
        <main className="flex flex-col items-center justify-center bg-[#FFFBF8] pb-20">
            <div className="flex items-center bg-[#FCEAE7] justify-center w-[100%]">
                <div className="flex flex-col justify-left px-[100px] ">
                    <h1 className="text-[#261915] font-[Poppins] text-[28px] leading-[32px] font-semibold my-[20px]">Pide antes, recoge sin <br/> hacer cola</h1>
                    <p className="font-[Inter] text-[15px] leading-[22px] text-[#7C6960] mb-[20px]"> Elige un local del campus, arma tu pedido con sus opciones y <br/> escoge la hora de recojo. Pagas en el mostrador al recibirlo.</p>
                    <div className="flex w-[100%]">
                        <label className="w-[78%]"> <input className=" w-[100%] ml-[5px] border-2 bg-[#FFFBF8] border-[#EFE2DC] border-solid rounded-xl p-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none" placeholder="Buscar..."/> </label>

                        <button className=" w-[20%] ml-[10px]  border-2 border-[#D6402F] border-solid rounded-xl bg-[#D6402F] py-[12px] text-[#FFFFFF] font-bold hover:bg-[#AB3024] hover:border-[#AB3024]">Buscar</button>
                    </div>
                    <div className="flex justify-between">
                        <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] mr-[20px] my-[20px]">5 locales en el campus</p>
                        <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] m-[20px]">18 productos publicados</p>
                        <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] m-[20px]">Recojo desde las 07:00</p>
                    </div>
                </div>
                <img className="w-[400px] my-8" src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPnycU2Z15oiqjWi7KQ9t0cK4nDzemGFsywtr7q0q3kZXe1Xt99Uk6t7qY&s=10"/>
            </div>


            <div className="flex flex-col w-[85%] items-center justify-center bg-[#FFFBF8] ">

                <div className="flex w-[100%] justify-between items-center ">
                    <h2 className="text-[#261915] font-[Poppins] text-[20px] leading-[28px] font-semibold mt-[20px]">Locales del campus</h2>
                    <a className="mx-[10px] text-[#D6402F] font-bold hover:underline">Ver todos los locales ⮕</a>
                </div>

                <div className="flex h-60 my-4">

                    <div className="flex flex-col w-[40%] h-50 border-2 border-[#EFE2DC] border-solid rounded-xl shadow bg-[#FFFFFF] m-[15px] overflow-hidden">
                        <img className="w-full h-20 object-cover " src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPnycU2Z15oiqjWi7KQ9t0cK4nDzemGFsywtr7q0q3kZXe1Xt99Uk6t7qY&s=10"/>
                            <div className="flex items-center  py-[10px]">
                                <h3 className="font-[Poppins] text-[16px] leading-[24px] font-medium text-[#261915] px-[20px]">Cafetería central</h3>
                                <label className="text-[#FFFFFF] text-[13px] bg-[#5B9B2E] w-fit mx-[20px] px-[10px] rounded-full">Abierto</label>
                            </div>

                            <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] px-[20px] pb-[12px]">Pabellón A - 07:00 a 19:00 - 12 min</p>
                    </div>

                    <div className="flex flex-col w-[40%] h-50  border-2 border-[#EFE2DC] border-solid rounded-xl shadow bg-[#FFFFFF]  m-[15px]">
                        <img className="w-full h-20 object-cover " src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPnycU2Z15oiqjWi7KQ9t0cK4nDzemGFsywtr7q0q3kZXe1Xt99Uk6t7qY&s=10"/>
                            <div className="flex items-center py-[10px]">
                                <h3 className="font-[Poppins] text-[16px] leading-[24px] font-medium text-[#261915] px-[10px]">Sanguchería pabellón E</h3>
                                <label className="text-[#FFFFFF] text-[13px] bg-[#5B9B2E] w-fit mx-[20px] px-[10px] rounded-full">Abierto</label>
                            </div>
                            <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] ml-[20px] mb-[10px]">Pabellón E - 08:00 a 18:00 - 10 min</p>
                    </div>

                    <div className="flex flex-col w-[40%] h-50 border-2 border-[#EFE2DC] border-solid rounded-xl shadow bg-[#FFFFFF] m-[15px]">
                        <img className="w-full h-20 object-cover" src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPnycU2Z15oiqjWi7KQ9t0cK4nDzemGFsywtr7q0q3kZXe1Xt99Uk6t7qY&s=10"/>
                            <div className="flex items-center py-[10px]">
                                <h3 className="font-[Poppins] text-[16px] leading-[24px] font-medium text-[#261915] px-[20px]">Café de Biblioteca</h3>
                                <label className="text-[#FFFFFF] text-[13px] bg-[#5B9B2E] w-fit mx-[20px] px-[10px]  rounded-full">Abierto</label>
                            </div>

                            <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] ml-[20px] mb-[10px]">Biblioteca, piso 1 - 08:00 a 20:00 - 6 min</p>
                    </div>

                    <div className="flex flex-col  w-[40%] h-50 border-2 border-[#EFE2DC] border-solid rounded-xl shadow bg-[#FFFFFF] m-[15px] opacity-50">
                        <img className="w-full h-20 object-cover" src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPnycU2Z15oiqjWi7KQ9t0cK4nDzemGFsywtr7q0q3kZXe1Xt99Uk6t7qY&s=10"/>
                            <div className="flex items-center py-[10px]">
                                <h3 className="font-[Poppins] text-[16px] leading-[24px] font-medium text-[#261915] px-[20px]">Juguería la Fuente</h3>
                                <label className="text-[#7C6960] text-[13px] bg-[#EFE2DC] w-fit mx-[20px] px-[10px]  rounded-full">Cerrado</label>
                            </div>

                            <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] ml-[20px] mb-[10px]">Patio central - abre 09:00 - 8 min</p>
                    </div>


                </div>

                <div className="flex mx-[20px] w-[100%] ">
                    <div className=" w-[40%] flex flex-col border-2 border-[#EFE2DC] border-solid rounded-xl shadow bg-[#FFFFFF] mx-[10px] pr-[80px]">
                        <p className="text-[#FFFFFF] text-justify bg-[#D6402F] rounded-full m-[15px] w-[10px] px-[13px] pr-[20px] py-[4px]">1</p>
                        <h3 className="font-[Poppins] text-[16px] leading-[24px] font-medium text-[#261915] ml-[20px]">Elige tu local</h3>
                        <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] ml-[20px] mb-[20px]">Revisa la carta del día, el precio y el tiempo de preparación.</p>
                    </div>

                    <div className="  w-[40%] flex flex-col border-2 border-[#EFE2DC] border-solid rounded-xl shadow bg-[#FFFFFF] mx-[10px]  pr-[80px]">
                        <p className="text-[#FFFFFF] text-center bg-[#D6402F] rounded-full m-[15px] w-[10px]  px-[13px] pr-[20px] py-[4px]">2</p>
                        <h3 className="font-[Poppins] text-[16px] leading-[24px] font-medium text-[#261915] ml-[20px]">Arma tu pedido</h3>
                        <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] ml-[20px] mb-[20px]">Agrega productos con sus opciones, agregados y notas.</p>
                    </div>

                    <div className=" w-[40%] flex flex-col border-2 border-[#EFE2DC] border-solid rounded-xl shadow bg-[#FFFFFF] mx-[10px]  pr-[80px]">
                        <p className="text-[#FFFFFF] text-justify bg-[#D6402F] rounded-full m-[15px] w-[10px]  px-[13px] pr-[20px] py-[4px]">3</p>
                        <h3 className="font-[Poppins] text-[16px] leading-[24px] font-medium text-[#261915] ml-[20px]">Recoge con tu código</h3>
                        <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] ml-[20px] mb-[20px]">Dicta tu código en el mostrador y paga ahí mismo.</p>
                    </div>


                </div>

                <div className=" w-[100%] flex items-center justify-between bg-[#261915] text-[#FFFFFF] m-[30px] p-[15px] rounded-xl">
                    <div className="flex flex-col mx-[10px]">
                        <h2 className="font-[Poppins] text-[20px] leading-[28px] font-semibold">¿Atiendes un local en el campus?</h2>
                        <p className="font-[Inter] text-[15px] leading-[22px]">Publica tu carta y recibe pedidos anticipados con hora de recojo</p>
                    </div>
                    <Link to="/registrarLocal" className="font-bold bg-[#5B9B2E] rounded-lg  ml-[10px] mr-[40px] p-[10px] px-[20px] text-[#FFFFFF] border-2 border-[#5B9B2E] border-solid hover:bg-[#4A7E25] hover:border-[#4A7E25]">Registrar mi local</Link>
                </div>

            </div>



        </main>

        <footer className="bg-[#261915] h-30 flex justify-between text-[#FFFFFF] ">
            <ul className="flex ">
                <li className="flex flex-col mx-[40px] my-[20px]">
                    <h2 className="font-[Poppins] text-[20px] leading-[28px] font-semibold my-[10px]">Campus pide</h2>
                    <p className="font-[Inter] text-[13px] leading-[18px]">Pedidos anticipados en las cafeterías y <br/> concesionarios del campus</p>

                </li>

                <li className="flex flex-col mx-[40px] my-[20px]">
                    <h6 className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[10px]">PLATAFORMA</h6>
                    <p className="font-[Inter] text-[13px] leading-[18px]">Locales</p>
                    <p className="font-[Inter] text-[13px] leading-[18px]">Cómo funciona</p>
                    <p className="font-[Inter] text-[13px] leading-[18px]">Registrar mi local</p>
                </li>

                <li className="flex flex-col mx-[40px] my-[20px]">
                    <h6 className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[10px]">AYUDA</h6>
                    <p className="font-[Inter] text-[13px] leading-[18px]">Preguntas frecuentes</p>
                    <p className="font-[Inter] text-[13px] leading-[18px]">Términos del servicio</p>
                    <p className="font-[Inter] text-[13px] leading-[18px]">Privacidad de datos</p>
                </li>

                <li className="flex flex-col mx-[40px] my-[20px]">
                    <h6 className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[10px]">CONTACTO</h6>
                    <p className="font-[Inter] text-[13px] leading-[18px]">campuspide@ulima.edu.pe</p>
                    <p className="font-[Inter] text-[13px] leading-[18px]">Av. Javier Prado Este 4600</p>
                    <p className="font-[Inter] text-[13px] leading-[18px]">Sede Monterrico</p>
                </li>

            </ul>


            <li className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] mr-[50px] my-[20px]">Universidad de Lima</li>

        </footer>
    </div>
}
    

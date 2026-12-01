import { Link } from "react-router"

export default function AccesoDenegado() {
    return <div className="flex flex-col items-center justify-center bg-[#FFFBF8] h-screen">
        <h1 className="bg-[#FCEAE7] rounded-full px-[40px] py-[20px] text-[#AB3024] text-[32px] font-bold my-[10px]">!</h1>
        <p className="m-[10px] text-[#AB3024] font-[Inter] text-[12px] leading-[16px] font-bold">ERROR 403 - ACCESO DENEGADO</p>
        <h1 className="text-[#261915] font-[Poppins] text-[28px] leading-[32px] font-semibold">No tienes permiso para ver esta página</h1>
        <p className="font-[Inter] text-[15px] leading-[22px] text-[#7C6960] my-[20px] text-center" >Esta sección pertenece al panel del local. Si crees que es un error, escribe a
            campuspide@ulima.edu.pe indicando tu correo institucional.
        </p>

        <div className="flex">
            <Link to="/locales" className=" border-2 border-[#D6402F] border-solid rounded-xl bg-[#D6402F] py-[12px] px-[20px] mx-[10px] text-[#FFFFFF] font-bold hover:bg-[#AB3024] hover:border-[#AB3024]">Ver locales abiertos</Link>
            <Link to="/mis-pedidos" className="text-[#261915] font-bold bg-[#FFFFFF] rounded-xl  mx-[10px] p-[10px] px-[18px] border-2 border-[#EFE2DC] border-solid hover:bg-[#EFE2DC]">Ir a mis pedidos</Link>
        </div>
    </div>
}
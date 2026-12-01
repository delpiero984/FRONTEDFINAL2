import { Link } from "react-router";

export default function PaginaNoEncontrada(){
    return( <div class="flex flex-col items-center justify-center bg-[#FFFBF8] h-screen">
        <h1 class="bg-[#FCEAE7] rounded-full px-[40px] py-[20px] text-[#AB3024] text-[32px] font-bold my-[10px]">?</h1>
        <p class="m-[10px] text-[#AB3024] font-[Inter] text-[12px] leading-[16px] font-bold">ERROR 404 - PÁGINA NO ENCONTRADA</p>
        <h1 class="text-[#261915] font-[Poppins] text-[28px] leading-[32px] font-semibold">No encontramos esta página</h1>
        <p class="font-[Inter] text-[15px] leading-[22px] text-[#7C6960] my-[20px] text-center my-[20px]">El enlace pudo cambiar o el producto ya no está en la carta del local. Busca en el 
            directorio o vuelve al inicio.
        </p>
        

        <div class="flex">
            <Link to="/" class=" border-2 border-[#D6402F] border-solid rounded-xl bg-[#D6402F] py-[12px] px-[20px] mx-[10px] text-[#FFFFFF] font-bold hover:bg-[#AB3024] hover:border-[#AB3024]">Ir al inicio</Link>
            <Link to="/locales" class="text-[#261915] font-bold bg-[#FFFFFF] rounded-xl  mx-[10px] p-[10px] px-[18px] border-2 border-[#EFE2DC] border-solid hover:bg-[#EFE2DC]">Buscar un local</Link>
        </div>
    </div>)
}
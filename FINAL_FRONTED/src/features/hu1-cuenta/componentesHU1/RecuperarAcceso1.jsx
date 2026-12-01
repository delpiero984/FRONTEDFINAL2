import { API } from "../../../services/api.js";
import { Link } from "react-router";
import MainFooter from "./MainFooter";
import BarraNav from "./BarraNav";
import { useState } from 'react';

export default function RecuperarAcceso1() {
    const [paso, setPaso] = useState("0");
    const [correoIngresado, setCorreoIngresado] = useState('');
    const [error, setError] = useState(false);
    const [passwordIngresado, setPasswordIngresado] = useState('');
    const [confirmarPassword, setConfirmarPassword] = useState('');
    const [passwordRecuperado, setPasswordRecuperado] = useState('');

    const [errorTipoUno, setErrorTipoUno] = useState(false);
    const [errorTipoDos, setErrorTipoDos] = useState(false);

    const validarPasoUno = async (e) => {
        e.preventDefault();
        const dominioPermitido = "@aloe.ulima.edu.pe"
        const correoLimpio = correoIngresado.trim().toLowerCase();
        if (!correoLimpio.endsWith(dominioPermitido) ||
            correoLimpio.length <= dominioPermitido.length ||
            correoLimpio.includes(" ")
        ) {
            setError(true);
            return;
        }

        try {
            const respuesta = await fetch(API + "/validar/correo", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ correo: correoLimpio }),
            });

            if (!respuesta.ok) {
                setError(true);
                return;
            }
            setError(false);
            setPaso("1");

        } catch (error) {
            console.error("Error al validar correo:", error);
            setError(true);
        }
    }

    const validarPasoDos = (e) => {
        setPaso("2");
    }

    const validarPasoTres = async (e) => {
        e.preventDefault();
        let hayError = false;
        let e2 = false;
        let e1 = false;

        const tieneLongitud = passwordIngresado.length >= 8;
        const tieneMayuscula = /[A-Z]/.test(passwordIngresado);
        const tieneNumero = /\d/.test(passwordIngresado);

        if (!tieneLongitud || !tieneMayuscula || !tieneNumero) {
            hayError = true;
            e1 = true;
        }
        if (passwordIngresado !== confirmarPassword) {
            hayError = true;
            e2 = true;
        }
        setError(hayError);
        setErrorTipoDos(e2);
        setErrorTipoUno(e1);
        setPasswordRecuperado("");

        if(error){
            return;
        }

        try {
            const respuesta = await fetch(API + "/recuperarPassword", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    correo: correoIngresado,
                    contrasena: passwordIngresado,
                }),
            });

            if (!respuesta.ok) {
                setError(true);
                setErrorTipoUno(true);
                setErrorTipoDos(false);
                setPasswordRecuperado("");
                return;
            }

            setError(false);
            setErrorTipoUno(false);
            setErrorTipoDos(false);
            setPasswordRecuperado("1");
        } catch (error) {
            console.error(error);
            setError(true);
            setErrorTipoUno(false);
            setErrorTipoDos(false);
            setPasswordRecuperado("");
        }

    }

    return (<div>
        <BarraNav />
        <main className="flex items-center justify-center bg-[#FFFBF8] h-screen">
            {paso == 0 && <form onSubmit={validarPasoUno} className="flex flex-col items-left justify-center border-2 border-[#EFE2DC] border-solid rounded-xl shadow bg-[#FFFFFF] w-fit px-[20px] m-[50px] py-8">
                <h1 className="text-[#261915] font-[Poppins] text-[28px] leading-[32px] font-semibold ">Recupera tu acceso</h1>
                <p className="font-[Inter] text-[15px] leading-[22px] text-[#7C6960] my-4">Ingresa tu correo institucional y te enviaremos un enlace para crear <br />
                    una contraseña nueva. El enlace expira en 60 minutos.
                </p>

                <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] mb-[6px]">CORREO INSTITUCIONAL</label>
                <input className=" border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mb-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none"
                    value={correoIngresado}
                    onChange={(e) => setCorreoIngresado(e.target.value)}
                    type="text" placeholder="nombre@ulima.edu.pe" />
                {error && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold col-span-2 mb-4">Debe terminar en @aloe.ulima.edu.pe</p>}
                <button type="submit" className="text-center border-2 border-[#D6402F] border-solid rounded-xl bg-[#D6402F] py-[12px] px-[20px] text-[#FFFFFF] font-bold my-[10px] hover:bg-[#AB3024] hover:border-[#AB3024]">Enviar enlace</button>
                <Link to="/iniciarSesion" className="text-[13px]  text-[#D6402F] font-bold text-center my-[10px] hover:underline">Volver al inicio de sesión</Link>
            </form>
            }

            {paso == 1 && <form onSubmit={validarPasoDos} className="flex flex-col items-center border-2 border-[#EFE2DC] border-solid rounded-xl shadow bg-[#FFFFFF] w-fit px-[100px] pt-[10px]  m-[50px]">
                <h1 className="bg-[#FCEAE7] rounded-full px-[10px] py-[10px] text-[#AB3024] text-[32px] font-bold my-[10px]">✉️</h1>
                <h1 className="text-[#261915] font-[Poppins] text-[28px] leading-[32px] font-semibold ">Revisa tu correo</h1>
                <p className="font-[Inter] text-[15px] leading-[22px] text-[#7C6960] m-[10px] text-center">Enviamos el enlace a {correoIngresado} <br />
                    Expira en 60 minutos.
                </p>
                <button type="submit" className="text-[#7C6960] font-bold border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mt-[10px] w-[100%] hover:bg-[#EFE2DC]" >Reenviar enlace</button>
                <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] py-4">Podrás reenviarlo en ...</p>
            </form>}

            {paso == 2 && <form onSubmit={validarPasoTres} className="flex flex-col items-left border-2 border-[#EFE2DC] border-solid rounded-xl shadow bg-[#FFFFFF] w-fit px-[30px] pb-[10px] pt-8 m-[50px]">
                <h1 className="text-[#261915] font-[Poppins] text-[28px] leading-[32px] font-semibold">Crea una contraseña nueva</h1>
                <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] mb-[6px] mt-[10px]">NUEVA CONTRASEÑA</label>

                <input className=" border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mb-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none"
                    value={passwordIngresado}
                    onChange={(e) => setPasswordIngresado(e.target.value)}
                    disabled={passwordRecuperado}
                    type="password" placeholder="" />
                <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960]">Mínimo 8 caracteres, con una mayúscula y un número. </p>
                {errorTipoUno && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold">Contraseña inválida.</p>}
                <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] mb-[6px] mt-[10px]">CONFIRMAR CONTRASEÑA</label>

                <input className=" border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mb-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none"
                    value={confirmarPassword}
                    onChange={(e) => setConfirmarPassword(e.target.value)}
                    disabled={passwordRecuperado}
                    type="password" placeholder="" />
                {errorTipoDos && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold col-start-2 mx-[5px]" >Las contraseñas no coinciden.</p>}

                <button type="submit" className=" border-2 border-[#D6402F] border-solid rounded-xl bg-[#D6402F] py-[12px] px-[20px] text-[#FFFFFF] font-bold my-[10px] hover:bg-[#AB3024] hover:border-[#AB3024]" disabled={passwordRecuperado}>Guardar contraseña</button>
                {passwordRecuperado && <div className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] flex flex-col"> <p className="text-center">Contraseña guardada con éxito</p>
                    <Link to="/iniciarSesion" className="text-[13px]  text-[#D6402F] font-bold text-center my-[10px] hover:underline">Volver al inicio de sesión</Link>
                </div>}
            </form>}

        </main>
        <MainFooter />
    </div>)
}
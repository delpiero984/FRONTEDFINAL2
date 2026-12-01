import { API } from "../../../services/api.js";
import { Link } from "react-router"
import BarraNav from "./BarraNav"
import MainFooter from "./MainFooter"
import { useState } from 'react';
import { useNavigate } from 'react-router';


export default function IniciarSesion({ setUsuarioActual }) {
  const navigate = useNavigate();
  const [correoIngresado, setCorreoIngresado] = useState("");
  const [passwordIngresado, setPasswordIngresado] = useState("");
  const [mensajeError, setMensajeError] = useState("");
  const [cargando, setCargando] = useState(false);

  const estiloBorde = mensajeError
    ? "border-[#B4322B] border-2 border-solid"
    : "border-[#EFE2DC] border-2 border-solid";
  const estiloInputBloqueado = cargando ? "bg-[#EFE2DC]" : "bg-[#FFFFFF]";
  const estiloBotonBloqueado = cargando ? "bg-[#AB3024]" : "bg-[#D6402F]";

  const validar = async (e) => {
    e.preventDefault();
    if (cargando) return;

    setCargando(true);
    setMensajeError("");

    const correoLimpio = correoIngresado.trim().toLowerCase();

    if (!correoLimpio || !passwordIngresado) {
      setMensajeError("1");
      setCargando(false);
      return;
    }

    if (!correoLimpio.endsWith("@aloe.ulima.edu.pe")) {
      setMensajeError("1");
      setCargando(false);
      return;
    }

    try {
      const respuesta = await fetch(API + "/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          correo: correoLimpio,
          contrasena: passwordIngresado,
        }),
      });

      const data = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        setMensajeError(data.error || "1");
        setCargando(false);
        return;
      }

      const cuenta = data.cuenta ?? {};
      const tipoCuenta = data.tipoCuenta;

      setUsuarioActual({ ...cuenta, tipoCuenta });
      setCargando(false);

      if (tipoCuenta === "local") {
        navigate("/local");
      } else {
        navigate("/profile");
      }
    } catch (error) {
      console.error(error);
      setMensajeError("1");
      setCargando(false);
    }
  };

  return (<div>
    <BarraNav />
    <main className="flex min-h-[800px] h-[87%]">
      <div className="bg-[#FCEAE7] w-[50%] pl-[2%] max-h-[100%] flex items-left flex-col justify-center">
        <h1 className="text-[#261915] font-[Poppins] text-[28px] leading-[32px] font-semibold">Tu pedido listo a la hora <br /> que elijas</h1>
        <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] mb-[20px]">Ingresa con tu correo institucional para pedir en los locales <br /> del campus y seguir tus pedidos en curso.</p>
        <img className="w-[400px]" src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPnycU2Z15oiqjWi7KQ9t0cK4nDzemGFsywtr7q0q3kZXe1Xt99Uk6t7qY&s=10" />
      </div>

      <div className="w-[50%] flex items-center justify-center flex-col bg-[#FFFBF8] ">

        <form className="flex flex-col w-[50%] p-[30px] border-2 border-[#EFE2DC] border-solid rounded-xl shadow bg-[#FFFFFF]"
          onSubmit={validar}>
          <h2 className="text-[#261915] font-[Poppins] text-[20px] leading-[28px] font-semibold mb-[20px]">Inicia sesión</h2>
          {mensajeError && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold mb-4 bg-[#FCEAE7] border-[#EFE2DC] rounded-xl px-4 py-2">Correo o contraseña incorrectos.</p>}
          <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] ">CORREO INSTITUCIONAL</label>
          <input className={`border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none ${estiloInputBloqueado}`}
            type="text" placeholder=""
            value={correoIngresado}
            onChange={(e) => setCorreoIngresado(e.target.value)}
            disabled={cargando}
          />

          <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] mt-[20px]">CONTRASEÑA</label>
          <input className={`border-2 border-solid rounded-xl p-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none ${estiloBorde} ${estiloInputBloqueado}`}
            type="password" placeholder=""
            value={passwordIngresado}
            onChange={(e) => setPasswordIngresado(e.target.value)}
          />
          {mensajeError && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold mb-4">Verifica tus datos e inténtalo de nuevo.</p>}

          <div className="flex  justify-between my-[10px]">

            <label className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960]"> <input type="checkbox" /> Recordarme</label>
            <Link to="/recuperarAcceso" className="font-[Inter] text-[13px] text-[#D6402F] font-bold hover:underline">¿Olvidaste tu contraseña?</Link>
          </div>



          <button className={`text-center border-2 border-[#D6402F] border-solid rounded-xl py-[12px] text-[#FFFFFF] font-bold hover:bg-[#AB3024] hover:border-[#AB3024] ${estiloBotonBloqueado}`}>Ingresar</button>
          {cargando && <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960]">Campos y enlaces deshabilitados mientras se valida.</p>}

          <div className="flex justify-center mt-[10px]">
            <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960]">¿No tienes una cuenta?</p>
            <Link to="/crearCuenta" className="font-[Inter] text-[13px] text-[#D6402F] font-bold ml-[5px] hover:underline">Crear cuenta</Link>
          </div>

        </form>
      </div>
    </main>
    <MainFooter />
  </div>
  )
}
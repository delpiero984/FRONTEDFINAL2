import { API } from "../../../services/api.js";
import BarraNav from "./BarraNav"
import MainFooter from "./MainFooter"
import { useState } from 'react';
import { Link } from "react-router"

export default function RegistrarUsuario() {
    const [datosFormulario, setDatosFormulario] = useState({
        nombre: '',
        apellido: '',
        correo: '',
        Password: '',
        confirmarPassword: '',
        telefono: '',
    });

    const [errores, setErrores] = useState({
        nombre: '',
        apellido: '',
        correo: '',
        Password: '',
        confirmarPassword: '',
        telefono: '',
    });

    const registrarCambios = (e) => {
        const { name, value } = e.target;
        setDatosFormulario({ ...datosFormulario, [name]: value });
    };

    const [formularioEnviado, setFormularioEnviado] = useState(false);
    const [hayError, setHayError] = useState(false);
    const [enviando, setEnviando] = useState(false);

    const validar = async (e) => {
    e.preventDefault();
    if (enviando) return;

    let nuevosErrores = {
      nombre: "",
      apellido: "",
      correo: "",
      Password: "",
      confirmarPassword: "",
      telefono: "",
    };
    let error = false;

    const nombreLimpio = datosFormulario.nombre.trim();
    const apellidoLimpio = datosFormulario.apellido.trim();
    const correoLimpio = datosFormulario.correo.trim().toLowerCase();
    const telefonoLimpio = datosFormulario.telefono.trim();
    const password = datosFormulario.Password;
    const confirmarPassword = datosFormulario.confirmarPassword;
    const dominioPermitido = "@aloe.ulima.edu.pe";

    if (nombreLimpio === "") {
      nuevosErrores.nombre = "1";
      error = true;
    }

    if (apellidoLimpio === "") {
      nuevosErrores.apellido = "1";
      error = true;
    }

    if (
      !correoLimpio.endsWith(dominioPermitido) ||
      correoLimpio.length <= dominioPermitido.length ||
      correoLimpio.includes(" ")
    ) {
      nuevosErrores.correo = "1";
      error = true;
    }

    const passwordValida = password.length >= 8 && /[A-Z]/.test(password) && /\d/.test(password);

    if (!passwordValida) {
      nuevosErrores.Password = "1";
      error = true;
    }

    if (password !== confirmarPassword || confirmarPassword === "") {
      nuevosErrores.confirmarPassword = "1";
      error = true;
    }

    if (!/^\d{9}$/.test(telefonoLimpio)) {
      nuevosErrores.telefono = "1";
      error = true;
    }

    setErrores(nuevosErrores);

    if (error) {
      setHayError(true);
      setFormularioEnviado(false);
      return;
    }

    setEnviando(true);
    setHayError(false);

    try {
      const respuesta = await fetch(API + "/registrarUsuario", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombres: nombreLimpio,
          apellidos: apellidoLimpio,
          correo: correoLimpio,
          telefono: telefonoLimpio,
          contrasena: password,
        }),
      });

      if (!respuesta.ok) {
        setHayError(true);
        setFormularioEnviado(false);
        setEnviando(false);
        return;
      }

      setFormularioEnviado(true);
      setHayError(false);
      setEnviando(false);
    } catch (error) {
      console.error(error);
      setHayError(true);
      setFormularioEnviado(false);
      setEnviando(false);
    }
  };

    const activarEstilo = (campo) => {
        return errores[campo] 
        ? "border-[#B4322B] border-2 border-solid" : "border-[#EFE2DC] border-2 border-solid";

    }

    return (<div>
        <BarraNav/>
        {!formularioEnviado && 
        <main className="flex flex-col bg-[#FFFBF8] h-[100%] justify-center items-left px-[15%] w-full pt-12 pb-52">
            <div className="flex items-center ">
                <p className="m-[10px]  text-[13px] leading-[18px] text-[#7C6960] font-[Inter]">Inicio - </p>
                <p className="font-bold text-[13px] font-[Poppins]">Crear cuenta</p>

            </div>
            

            <div className="flex w-full">
                <form onSubmit={validar} className="grid grid-cols-2 p-[30px] border-2 border-[#EFE2DC] border-solid rounded-xl shadow bg-[#FFFFFF] mx-[20px] w-full">
                    <h1 className="text-[#261915] font-[Poppins] text-[28px] leading-[32px] font-semibold mt-[10px] col-span-full">Crea tu cuenta</h1>
                    <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] mb-[10px] col-span-full">Solo se admiten correos de la Universidad de Lima</p>
                    <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px]">NOMBRES</label>
                    <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px] mx-[5px]">APELLIDOS</label>


                    <input onChange={registrarCambios} value={datosFormulario.nombre}
                      className={`border-2 border-solid rounded-xl p-[10px] mx-[5px] mb-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none ${activarEstilo('nombre')}`}
                      type="text" name="nombre" placeholder="" />

                    <input onChange={registrarCambios} value={datosFormulario.apellido}
                    className={`border-2 border-solid rounded-xl p-[10px] mx-[5px] mb-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none ${activarEstilo('apellido')}`} 
                    type="text" name="apellido" placeholder="" />

                    {errores.nombre && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold mb-4" >Ingresa tus nombres.</p>}
                    {errores.apellido && <p className="col-start-2 font-[Inter] text-[13px] text-[#B4322B] font-bold mb-4 mx-[5px]">Ingresa tus apellidos.</p>}

                    <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px] col-span-full">CORREO INSTITUCIONAL</label>
                    <input onChange={registrarCambios} value={datosFormulario.correo} 
                    className={`border-2 border-solid rounded-xl p-[10px] mx-[10px] col-span-full focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none  ${activarEstilo('correo')}`}
                     type="text" name="correo" placeholder="" />
                    <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] my-[3px] col-span-full mb-[10px]">Te enviaremos un enlace de verificación a este correo</p>
                    {errores.correo && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold col-span-2 mb-4">Debe terminar en @aloe.ulima.edu.pe</p> }

                    <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px]">CONTRASEÑA</label>
                    <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px] mx-[5px]">CONFIRMAR CONTRASEÑA</label>


                    <input onChange={registrarCambios} value={datosFormulario.Password}
                     className={`border-2 border-solid rounded-xl p-[10px] mx-[5px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none  ${activarEstilo('Password')}`}
                     type="password" name="Password" placeholder="" />

                    <input onChange={registrarCambios} value={datosFormulario.confirmarPassword}
                    className={`border-2 border-solid rounded-xl p-[10px] mx-[5px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none  ${activarEstilo('confirmarPassword')}`}
                     type="password" name="confirmarPassword" placeholder="" />
                    {errores.Password && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold">Contraseña inválida.</p>}
                    {errores.confirmarPassword && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold col-start-2 mx-[5px]" >Las contraseñas no coinciden.</p>}


                    <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] my-[3px] col-span-full mb-[10px]">Mínimo 8 caracteres, con una mayúscula y un número.</p>
                    <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px] col-span-full">TELÉFONO</label>
                    <input onChange={registrarCambios} value={datosFormulario.telefono}
                    className={`border-2 border-solid rounded-xl p-[10px] mx-[10px] col-span-full focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none ${activarEstilo('telefono')}`}
                     type="text" name="telefono" placeholder="" />


                    <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] my-[3px] col-span-full">Lo usamos para avisarte cuando tu pedido esté listo</p>
                    {errores.telefono && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold mx-[5px]">Teléfono inválido.</p>}

                    <div className="flex items-center col-span-full">
                        <input type="checkbox" required />
                        <label className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] my-[10px] mx-[3px] col-span-full">Acepto los términos del servicio y el tratamiento de mis datos personales.</label>
                    </div>

                    {hayError && <p className=" bg-[#FCEAE7] py-2 px-4 rounded-lg border-2 border-[#EFE2DC] border-solid font-[Inter] text-[13px] text-[#B4322B] font-bold">Revisar campos antes de continuar.</p>}

                    <div className="flex my-[10px] w-full col-span-full">
                        <button type="submit" className="w-[30%] border-2 border-[#D6402F] border-solid rounded-xl bg-[#D6402F] py-4 px-[20px] mx-[10px] text-[#FFFFFF] font-bold hover:bg-[#AB3024] hover:border-[#AB3024]">Crear cuenta</button>
                        <Link to="/iniciarSesion" className="text-[#261915] w-[30%] font-bold bg-[#FFFFFF] rounded-xl  mx-[10px] py-4 px-[18px] border-2 border-[#EFE2DC] border-solid hover:bg-[#EFE2DC] hover:border-[#EFE2DC]">Ya tengo cuenta</Link>
                    </div>

                </form>

                <div className="flex flex-col bg-[#FCEAE7] h-fit p-[20px] rounded-lg border-2 border-[#EFE2DC] border-solid">
                    <h2 className="text-[#261915] font-[Poppins] text-[20px] leading-[28px] font-semibold my-[10px]">Con tu cuenta puedes</h2>
                    <il className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] my-[3px]">✔️ Pedir con anticipación en los cinco locales del campus.</il>
                    <il className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] my-[3px]">✔️ Elegir la hora de recojo y seguir el avance de tu pedido.</il>
                    <il className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] my-[3px]">✔️ Repetir pedidos anteriores en un paso.</il>
                    <il className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] my-[3px]">✔️ Calificar los locales y los productos que consumes.</il>

                    <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] my-[20px] text-left bg-[#FFFFFF] rounded-lg p-[10px]">El pago siempre se realiza en el punto de recojo. La plataforma no guarda datos de tarjetas. </p>
                </div>


            </div>


        </main> }
        {formularioEnviado &&
        <div className="flex flex-col bg-[#FFFBF8] h-[100%] justify-center items-center w-full pt-12 pb-52">
        <div className="flex flex-col items-center justify-center bg-[#FFFFFF] rounded-xl w-fit border-2 border-[#EFE2DC] border-solid p-4">
                <h1 className="bg-[#FCEAE7] rounded-full px-[10px] py-[10px] text-[#AB3024] text-[32px] font-bold my-[10px]">✔️</h1>
                <h2 className="text-[#261915] font-[Poppins] text-[20px] leading-[28px] font-semibold">Cuenta creada</h2>
                <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] my-4">Enviamos un enlace de verificación a {datosFormulario.correo}. Válido por 24 horas.</p>
                <Link to="/" className="text-center my-4 w-full border-2 border-[#D6402F] border-solid rounded-xl bg-[#D6402F] py-4 px-[20px] mx-[10px] text-[#FFFFFF] font-bold hover:bg-[#AB3024] hover:border-[#AB3024]">Ver locales abiertos</Link>
                <button className="text-[#261915] w-full font-bold bg-[#FFFFFF] rounded-xl  mx-[10px] py-4 px-[18px] border-2 border-[#EFE2DC] border-solid hover:bg-[#EFE2DC] hover:border-[#EFE2DC]">Reenviar correo</button>
            </div>
        </div>
            }
        <MainFooter />
    </div>

    )
}
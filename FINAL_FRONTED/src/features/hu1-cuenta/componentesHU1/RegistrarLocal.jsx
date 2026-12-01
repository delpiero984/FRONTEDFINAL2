import { API } from "../../../services/api.js";
import BarraNav from "./BarraNav";
import MainFooter from "./MainFooter";
import { useState } from 'react';
import { Link } from "react-router";

export default function RegistrarLocal() {
    const [datosFormulario, setDatosFormulario] = useState({
    nombre: "",
    ruc: "",
    sede: "",
    ubicacion: "",
    correo: "",
    telefono: "",
    password: "",
    passwordConfirmar: "",
  });

  const [errores, setErrores] = useState({
    nombre: "",
    ruc: "",
    sede: "",
    ubicacion: "",
    correo: "",
    telefono: "",
    password: "",
    passwordConfirmar: "",
  });

  const [formularioEnviado, setFormularioEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const registrarCambios = (e) => {
    const { name, value } = e.target;
    setDatosFormulario({ ...datosFormulario, [name]: value });
  };

  const validar = async (e) => {
    e.preventDefault();
    if (enviando) return;

    let nuevosErrores = {
      nombre: "",
      ruc: "",
      sede: "",
      ubicacion: "",
      correo: "",
      telefono: "",
      password: "",
      passwordConfirmar: "",
    };
    let error = false;

    const nombreLimpio = datosFormulario.nombre.trim();
    const rucLimpio = datosFormulario.ruc.trim();
    const sedeLimpia = datosFormulario.sede.trim().toLowerCase();
    const ubicacionLimpia = datosFormulario.ubicacion.trim();
    const correoLimpio = datosFormulario.correo.trim().toLowerCase();
    const telefonoLimpio = datosFormulario.telefono.trim();
    const password = datosFormulario.password;
    const passwordConfirmar = datosFormulario.passwordConfirmar;
    const dominioPermitido = "@aloe.ulima.edu.pe";
    const sedesPermitidas = ["monterrico", "surco"];

    if (nombreLimpio === "") {
      nuevosErrores.nombre = "1";
      error = true;
    }

    
    if (!/^\d{11}$/.test(rucLimpio)) {
      nuevosErrores.ruc = "1";
      error = true;
    }

    
    if (!sedesPermitidas.includes(sedeLimpia)) {
      nuevosErrores.sede = "1";
      error = true;
    }

    if (ubicacionLimpia === "") {
      nuevosErrores.ubicacion = "1";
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

    
    const passwordValida =
      password.length >= 8 && /[A-Z]/.test(password) && /\d/.test(password);

    if (!passwordValida) {
      nuevosErrores.password = "1";
      error = true;
    }

    if (password !== passwordConfirmar || passwordConfirmar === "") {
      nuevosErrores.passwordConfirmar = "1";
      error = true;
    }

    
    if (!/^\d{9}$/.test(telefonoLimpio)) {
      nuevosErrores.telefono = "1";
      error = true;
    }

    setErrores(nuevosErrores);

    if (error) {
      setFormularioEnviado(false);
      return;
    }

    setEnviando(true);

    try {
      const respuesta = await fetch(API + "/registrarLocal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ruc: rucLimpio,
          sede: sedeLimpia,
          ubicacion: ubicacionLimpia,
          correo: correoLimpio,
          telefono: telefonoLimpio,
          contrasena: password,
        }),
      });

      const data = await respuesta.json();

      if (!respuesta.ok) {
        const msg = (data.error || "").toLowerCase();
        const erroresBackend = {
          nombre: "",
          ruc: "",
          sede: "",
          ubicacion: "",
          correo: "",
          telefono: "",
          password: "",
          passwordConfirmar: "",
        };

        if (msg.includes("nombre")) erroresBackend.nombre = "1";
        if (msg.includes("ruc")) erroresBackend.ruc = "1";
        if (msg.includes("sede")) erroresBackend.sede = "1";
        if (msg.includes("ubicación") || msg.includes("ubicacion")) {
          erroresBackend.ubicacion = "1";
        }
        if (msg.includes("correo")) erroresBackend.correo = "1";
        if (msg.includes("teléfono") || msg.includes("telefono")) {
          erroresBackend.telefono = "1";
        }

        setErrores(erroresBackend);
        setFormularioEnviado(false);
        setEnviando(false);
        return;
      }

      setFormularioEnviado(true);
      setEnviando(false);
    } catch (error) {
      console.error(error);
      setFormularioEnviado(false);
      setEnviando(false);
    }
  };




    return (<div>
        <BarraNav />
        <main className="flex flex-col bg-[#FFFBF8] position:relative h-fit justify-center items-left pl-[15%] pb-100">
            <div className="flex items-center ">
                <p className="my-[20px] mx-2.5 font-[Poppins]  text-[13px] leading-[18px] text-[#7C6960]">Inicio - </p>
                <p className="font-bold text-[13px] font-[Poppins]">Registrar mi local</p>
            </div>


            <div className="flex border-2 border-[#EFE2DC] border-solid rounded-xl shadow bg-[#FFFFFF] px-[20px] py-[10px] w-[90%]">
                <div className="flex flex-col w-full my-8">
                    <h1 className="text-[#261915] font-[Poppins] text-[28px] leading-[32px] font-semibold ">Registra tu local</h1>
                    <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] my-[6px]">Validaremos tus datos antes de publicar tu carta en el directorio del campus.</p>

                    <form onSubmit={validar} className="grid grid-cols-2 w-full">
                        <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px]">NOMBRE COMERCIAL</label>
                        <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px] mx-[5px]">RUC</label>
                        <input onChange={registrarCambios} value={datosFormulario.nombre} disabled={formularioEnviado}
                            className=" border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mx-[5px] mb-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none" type="text" name="nombre" placeholder="" />
                        <input onChange={registrarCambios} value={datosFormulario.ruc}  disabled={formularioEnviado}
                            className=" border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mx-[10px] mb-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none" type="text" name="ruc" placeholder="" />

                        {errores.nombre && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold mb-4" >Ingresa el nombre del local.</p>}
                        {errores.ruc && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold mb-4 col-start-2" >Ingresa el RUC del local.</p>}

                        <div className="col-span-full grid grid-cols-2">
                            <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px]">SEDE</label>
                            <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px] mx-[5px] col-start-2">UBICACIÓN EN EL CAMPUS</label>
                        </div>


                        <select onChange={registrarCambios} value={datosFormulario.sede}  disabled={formularioEnviado}
                            className="text-[#7C6960] border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mx-[5px] mb-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none" name="sede">
                            <option>Monterrico</option>
                            <option>Surco</option>
                        </select>
                        <input onChange={registrarCambios} value={datosFormulario.ubicacion}  disabled={formularioEnviado}
                            className=" border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mx-[10px] mb-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none" type="text" name="ubicacion" placeholder="" />
                        {errores.sede && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold mb-4" >Ingresa la sede del local.</p>}
                        {errores.ubicacion && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold mb-4 col-start-2" >Ingresa la ubicación del local.</p>}


                        <div className="col-span-full grid grid-cols-2">
                            <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px]">CORREO DE CONTACTO</label>
                            <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px] mx-[5px] col-start-2">TELÉFONO</label>
                        </div>


                        <input onChange={registrarCambios} value={datosFormulario.correo}  disabled={formularioEnviado} className=" border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mx-[5px] mb-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none" type="text" name="correo" placeholder="" />
                        <input onChange={registrarCambios} value={datosFormulario.telefono}  disabled={formularioEnviado} className=" border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mx-[10px] mb-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none" type="text" name="telefono" placeholder="" />
                        {errores.correo && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold mb-4" >Correo inválido.</p>}
                        {errores.telefono && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold mb-4 col-start-2" >Teléfono inválido.</p>}


                        <div className="col-span-full grid grid-cols-2">
                            <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px]">CONTRASEÑA</label>
                            <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px] mx-[5px]">CONFIRMAR CONTRASEÑA</label>
                        </div>



                        <input onChange={registrarCambios} value={datosFormulario.password}  disabled={formularioEnviado}
                            className=" border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mx-[5px] mb-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none" type="password" name="password" placeholder="" />
                        <input onChange={registrarCambios} value={datosFormulario.passwordConfirmar}  disabled={formularioEnviado}
                            className=" border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mx-[10px] mb-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none" type="password" name="passwordConfirmar" placeholder="" />
                        {errores.password && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold mb-4" >Contraseña inválida. Debe tener al menos 8 caracteres.</p>}
                        {errores.passwordConfirmar && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold mb-4" >Las contraseñas no coinciden.</p>}

                        <div className="flex items-center col-span-full">
                            <input type="checkbox" required />
                            <label className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] col-span-full my-[10px] mx-[3px] justify-between items-center">Declaro que cuento con la autorización de la Universidad para operar este concesionario.</label>
                        </div>

                        <div className="flex justify-end items-center my-10px col-start-2">
                            <Link to="/" className="text-[#261915] font-bold bg-[#FFFFFF] rounded-xl  mx-[10px] p-[10px] px-[18px] border-2 border-[#EFE2DC] border-solid hover:bg-[#EFE2DC]">Cancelar</Link>
                            <button type="submit"  disabled={formularioEnviado} className=" border-2 border-[#D6402F] border-solid rounded-xl bg-[#D6402F] py-[12px] px-[20px] mx-[10px] text-[#FFFFFF] font-bold hover:bg-[#AB3024] hover:border-[#AB3024]">Enviar solicitud</button>
                        </div>

                        {formularioEnviado && <p
                            className="my-4 font-[Inter] text-[13px] text-[#5B9B2E] font-bold mx-[5px] bg-green-100 py-2 px-2 border-green-200 border-solid border-2 rounded-xl col-span-2">Tu solicitud ha sido enviada. Recibirás un correo confirmando la creación de tu cuenta</p>}
                    </form>


                </div>

                <div className="flex flex-col m-[30px] w-[60%] ">
                    <p className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] mb-[6px]">LOGOTIPO DEL LOCAL</p>
                    <img className="w-[400px]" src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPnycU2Z15oiqjWi7KQ9t0cK4nDzemGFsywtr7q0q3kZXe1Xt99Uk6t7qY&s=10" />
                    <button className="text-[#D6402F] font-bold text-center bg-[#FFFFFF] rounded-lg  p-[10px] px-[18px] my-[10px] border-2 border-[#D6402F] border-solid w-[100%] hover:bg-[#D6402F] hover:text-[#FFFFFF]">Subir imagen</button>
                    <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] bg-[#FCEAE7] h-fit p-[20px] rounded-lg border-2 border-[#EFE2DC] border-solid">
                        Tras el registro, un administrado revisa el RUC y la <br />
                        ubicación declarada. Recibirás un correo cuando tu local <br />
                        quede habilitado para publicar su carta y recibir pedidos.
                    </p>
                </div>
            </div>


        </main>
        <MainFooter />
    </div>)

}
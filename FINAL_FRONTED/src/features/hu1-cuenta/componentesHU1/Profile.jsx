import { API } from "../../../services/api.js";
import AccesoDenegado from "./AccesoDenegado";
import BarraNavUsuario from "./BarraNavUsuario";
import MainFooter from "./MainFooter";
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { Navigate } from "react-router";



export default function Profile({ usuarioActual, setUsuarioActual }) {

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [telefono, setTelefono] = useState("");
  

  const [password, setPassword] = useState("");
  const [passwordNuevo, setPasswordNuevo] = useState("");
  const [passwordConfirmar, setPasswordConfirmar] = useState("");

  const [erroresFormulario, setErroresFormulario] = useState({
    nombre: "",
    apellido: "",
    telefono: "",
  });

  const [erroresPassword, setErroresPassword] = useState({
    pass1: "",
    pass2: "",
    pass3: "",
  });

  const [cambiosRegistrados, setCambiosRegistrados] = useState("");
  const [passwordRegistrado, setPasswordRegistrado] = useState("");
  const [guardandoPerfil, setGuardandoPerfil] = useState(false);
  const [guardandoPassword, setGuardandoPassword] = useState(false);

 
  useEffect(() => {
    if (!usuarioActual) return;
    setNombre(usuarioActual.nombres);
    setApellido(usuarioActual.apellidos);
    setTelefono(usuarioActual.telefono);
  }, [usuarioActual]);

  
  if (!usuarioActual) {
    return <Navigate to="/acceso-denegado" replace/>;
  }

  const descartar = async (e) =>{
    setNombre(usuarioActual.nombres);
    setApellido(usuarioActual.apellidos);
    setTelefono(usuarioActual.telefono);
    
  }
  const validarCambios = async (e) => {
    e.preventDefault();
    if (guardandoPerfil) return;

    setCambiosRegistrados("");

    let errores = {
      nombre: "",
      apellido: "",
      telefono: "",
    };
    let error = false;

    const nombreLimpio = nombre.trim();
    const apellidoLimpio = apellido.trim();
    const telefonoLimpio = telefono.trim();

    const nombreOriginal = (
      usuarioActual.nombres
    ).trim();
    const apellidoOriginal = (
      usuarioActual.apellidos
    ).trim();
    const telefonoOriginal = (usuarioActual.telefono).trim();

    if (nombreLimpio === "") {
      errores.nombre = true;
      error = true;
    }
    if (apellidoLimpio === "") {
      errores.apellido = true;
      error = true;
    }
    if (!/^\d{9}$/.test(telefonoLimpio)) {
      errores.telefono = true;
      error = true;
    }

    // Verificar que realmente cambió al menos un campo respecto al usuario actual
    const huboCambios =
      nombreLimpio !== nombreOriginal ||
      apellidoLimpio !== apellidoOriginal ||
      telefonoLimpio !== telefonoOriginal;

    if (!huboCambios) {
      error = true;
    }

    setErroresFormulario(errores);

    if (error) {
      return;
    }

    setGuardandoPerfil(true);

    try {
      const respuesta = await fetch(
        `${API}/usuarios/${usuarioActual.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            nombres: nombreLimpio,
            apellidos: apellidoLimpio,
            telefono: telefonoLimpio,
          }),
        }
      );

      const data = await respuesta.json();

      if (!respuesta.ok) {
        const msg = (data.error || "").toLowerCase();
        const erroresBackend = {
          nombre: "",
          apellido: "",
          telefono: "",
        };

        if (msg.includes("nombre")) erroresBackend.nombre = true;
        if (msg.includes("apellido")) erroresBackend.apellido = true;
        if (msg.includes("teléfono") || msg.includes("telefono")) {
          erroresBackend.telefono = true;
        }

        setErroresFormulario(erroresBackend);
        setGuardandoPerfil(false);
        return;
      }

      if (typeof setUsuarioActual === "function") {
        setUsuarioActual((prev) => ({
          ...prev,
          ...(data.usuario ?? {
            nombres: nombreLimpio,
            apellidos: apellidoLimpio,
            telefono: telefonoLimpio,
          }),
        }));
      }

      setCambiosRegistrados("1");
      setGuardandoPerfil(false);
    } catch (err) {
      console.error("Error al actualizar perfil:", err);
      setGuardandoPerfil(false);
    }
  };

  const validarCambiosPassword = async (e) => {
    e.preventDefault();
    if (guardandoPassword) return;

    setPasswordRegistrado("");

    let errores = {
      pass1: "",
      pass2: "",
      pass3: "",
    };
    let error = false;

    if (password.trim() === "") {
      errores.pass1 = true;
      error = true;
    }

    const nuevaValida =
      passwordNuevo.length >= 8 &&
      /[A-Z]/.test(passwordNuevo) &&
      /\d/.test(passwordNuevo);

    if (!nuevaValida) {
      errores.pass2 = true;
      error = true;
    }

    if (passwordConfirmar === "" || passwordNuevo !== passwordConfirmar) {
      errores.pass3 = true;
      error = true;
    }

    setErroresPassword(errores);

    if (error) {
      return;
    }

    setGuardandoPassword(true);

    try {
      const respuesta = await fetch(
        API + "/usuarios/password/actualizar",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            correo: usuarioActual.correo,
            contrasena: passwordNuevo,
            contrasenaActual:password
          }),
        }
      );

      const data = await respuesta.json();

      if (!respuesta.ok) {
        const msg = (data.error || "").toLowerCase();
        const erroresBackend = {
          pass1: "",
          pass2: "",
          pass3: "",
        };

        if (msg.includes("actual")) {
          erroresBackend.pass1 = true;
        } else {
          erroresBackend.pass2 = true;
        }

        setErroresPassword(erroresBackend);
        setGuardandoPassword(false);
        return;
      }

      setPassword("");
      setPasswordNuevo("");
      setPasswordConfirmar("");
      setPasswordRegistrado("1");
      setGuardandoPassword(false);
    } catch (err) {
      console.error("Error al actualizar contraseña:", err);
      setGuardandoPassword(false);
    }
  };


    return (
        <div>
            <BarraNavUsuario nombreUsuario={usuarioActual.nombres} />
            <main className="flex flex-col items-left  h-200 px-[10%] bg-[#FFFBF8]">
                <div className="flex items-center mt-8">
                    <p className="my-4 mr-4 text-[13px] leading-[18px] text-[#7C6960] font-[Inter]">Inicio - </p>
                    <p className="font-bold text-[13px] font-[Poppins]">Mi cuenta</p>
                </div>

                <h1 className="text-[#261915] font-[Poppins] text-[28px] leading-[32px] font-semibold mb-[20px] ">Mi cuenta</h1>

                <div className="flex w-full items-start justify-center">
                    <form onSubmit={validarCambios} className="grid  grid-cols-2 border-2 border-[#EFE2DC] border-solid rounded-xl shadow bg-[#FFFFFF] w-[70%] px-[20px] py-[30px] mx-[20px] ">
                        <h2 className="col-span-2 font-[Poppins] text-[20px] leading-[28px] font-semibold mb-[10px]">Datos personales</h2>

                        <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px]">NOMBRES</label>
                        <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px]">APELLIDOS</label>

                        <input disabled={cambiosRegistrados} className=" border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mx-[10px] mb-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none"
                            onChange={(e) => setNombre(e.target.value)} value={nombre} type="text" placeholder={usuarioActual.nombres} />
                        <input disabled={cambiosRegistrados} className=" border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mx-[10px] mb-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none"
                            onChange={(e) => setApellido(e.target.value)} value={apellido} type="text" placeholder={usuarioActual.apellidos} />

                        {erroresFormulario.nombre && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold mb-4" >Ingresa tus nombres.</p>}
                        {erroresFormulario.apellido && <p className="col-start-2 font-[Inter] text-[13px] text-[#B4322B] font-bold mb-4 mx-[5px]">Ingresa tus apellidos.</p>}
                        <div className="col-span-full grid grid-cols-2">
                            <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px]">CORREO INSTITUCIONAL</label>
                            <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px]">TELÉFONO</label>
                        </div>


                        <input className="bg-[#FCEAE7] border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mx-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none" type="text" placeholder={usuarioActual.correo} readonly disabled="true" />
                        <input disabled={cambiosRegistrados} className=" border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mx-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none"
                            onChange={(e) => setTelefono(e.target.value)} value={telefono} type="text" placeholder="" />

                        <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960]">No editable.</p>
                        <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960]">Lo usamos para avisarte cuando tu pedido esté listo</p>
                        {erroresFormulario.telefono && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold mx-[5px] col-start-2">Teléfono inválido.</p>}

                        <div className="col-start-2 justify-self-end">
                            <button type="button" onClick={descartar} disabled={cambiosRegistrados} className="text-[#261915] font-bold bg-[#FFFFFF] rounded-xl my-[10px] mx-4 py-4 px-[18px] border-2 border-[#EFE2DC] border-solid hover:bg-[#EFE2DC]">Descartar</button>
                            <button disabled={cambiosRegistrados} type="submit" className=" border-2 border-[#D6402F] border-solid rounded-xl bg-[#D6402F] py-4 px-8 my-[10px] text-[#FFFFFF] font-bold hover:bg-[#AB3024] hover:border-[#AB3024]">Guardar cambios</button>

                        </div>
                        {cambiosRegistrados && <p className="font-[Inter] text-[13px] text-[#5B9B2E] font-bold mx-[5px] bg-green-100 py-2 px-2 border-green-200 border-solid border-2 rounded-xl col-span-2">Guardamos tus datos. Los cambios se aplican a los próximos pedidos.</p>}

                    </form>

                    <form onSubmit={validarCambiosPassword} className="flex flex-col border-2 border-[#EFE2DC] border-solid rounded-xl shadow bg-[#FFFFFF] w-[30%] px-[30px] py-4 mx-[20px]">
                        <h2 className="col-span-2 font-[Poppins] text-[20px] leading-[28px] font-semibold mb-4">Cambiar contraseña</h2>

                        <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px]">CONTRASEÑA ACTUAL</label>
                        <input disabled={passwordRegistrado} onChange={(e) => setPassword(e.target.value)} value={password} className=" border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mx-[10px] mb-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none" type="password" placeholder="" />
                        {erroresPassword.pass1 && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold mb-4">Contraseña incorrecta.</p>}
                        <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px]">NUEVA CONTRASEÑA</label>
                        <input disabled={passwordRegistrado} onChange={(e) => setPasswordNuevo(e.target.value)} value={passwordNuevo} className=" border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mx-[10px] mb-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none" type="password" placeholder="" />
                        {erroresPassword.pass2 && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold mb-4">Contraseña inválida.</p>}
                        <label className="font-[Inter] text-[12px] leading-[16px] font-bold text-[#7C6960] my-[3px]">CONFIRMAR CONTRASEÑA</label>
                        <input disabled={passwordRegistrado} onChange={(e) => setPasswordConfirmar(e.target.value)} value={passwordConfirmar} className=" border-2 border-[#EFE2DC] border-solid rounded-xl p-[10px] mx-[10px] mb-[10px] focus:ring-2 focus:ring-[#EFE2DC] focus:outline-none" type="password" placeholder="" />
                        {erroresPassword.pass3 && <p className="font-[Inter] text-[13px] text-[#B4322B] font-bold mb-4">Las contraseñas no coinciden</p>}
                        <button type="submit" disabled={passwordRegistrado} className="text-[#D6402F] font-bold text-center bg-[#FFFFFF] rounded-lg  p-[10px] px-[18px] my-[10px] border-2 border-[#D6402F] border-solid w-[100%] hover:bg-[#D6402F] hover:text-[#FFFFFF]">Actualizar contraseña</button>
                        <p className="font-[Inter] text-[13px] leading-[18px] text-[#7C6960] bg-[#FCEAE7] text-left p-[20px] rounded-lg border-2 border-[#EFE2DC] border-solid my-[10px]">Al cambiar la contraseña se cierran las demás sesiones abiertas con tu cuenta</p>
                        {passwordRegistrado && <p className="font-[Inter] text-[13px] text-[#5B9B2E] font-bold mx-[5px] bg-green-100 py-2 px-2 border-green-200 border-solid border-2 rounded-xl col-span-2">Contraseña actualizada.</p>}
                    </form>


                </div>


            </main>
            <MainFooter />
        </div>)
}
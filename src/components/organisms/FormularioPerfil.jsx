import { useState } from 'react';
import CampoFormulario from '../molecules/CampoFormulario';
import Boton from '../atoms/Boton';

// Datos del usuario con sesión + formulario para cambiar su nombre y contraseña.
// Lo usan "Mi perfil" del panel (Administrador/Vendedor) y "Mi perfil" del cliente.
// props.usuario: usuario con sesión | props.onGuardar: async (datos) => { exito, mensaje }
function FormularioPerfil(props) {
  const [nombre, setNombre] = useState(props.usuario.nombre);
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  // PUT /usuarios/{id} con el id del propio usuario (el backend no deja editar cuentas ajenas)
  const enviar = async (e) => {
    e.preventDefault();
    setMensaje("");
    setError("");

    const nuevosErrores = {};
    if (nombre.trim().length < 3) nuevosErrores.nombre = "El nombre debe tener al menos 3 caracteres.";
    if (password && password.length < 6) nuevosErrores.password = "La contraseña debe tener al menos 6 caracteres.";
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    const resultado = await props.onGuardar({ ...props.usuario, nombre: nombre.trim(), password });
    if (resultado.exito) {
      setMensaje("Tus datos se actualizaron correctamente.");
      setPassword("");
    } else {
      setError(resultado.mensaje);
    }
  };

  return (
    <div>
      {mensaje && <p className="mensaje-exito" role="status">{mensaje}</p>}
      {error && <p className="alert alert-danger" role="alert">{error}</p>}

      <div className="row g-4">
        <section className="col-12 col-lg-5">
          <h2 className="h5 mb-3">Mis datos</h2>
          <dl className="resultado-datos mt-0 pt-0 border-0">
            <div><dt>Nombre</dt><dd>{props.usuario.nombre}</dd></div>
            <div><dt>Correo</dt><dd>{props.usuario.correo}</dd></div>
            <div><dt>Rol</dt><dd>{props.usuario.rol}</dd></div>
            <div><dt>Estado</dt><dd>{props.usuario.activo ? "Activo" : "Inactivo"}</dd></div>
          </dl>
        </section>

        <section className="col-12 col-lg-7">
          <form className="card card-body" onSubmit={enviar} noValidate>
            <h2 className="h5 mb-3">Actualizar mis datos</h2>

            <fieldset className="border rounded p-3 mb-3">
              <legend className="float-none w-auto px-2 fs-6">Datos de acceso</legend>

              <CampoFormulario
                label="Nombre completo"
                id="perfil-nombre"
                name="nombre"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                error={errores.nombre}
              />

              <CampoFormulario
                label="Nueva contraseña (opcional)"
                id="perfil-password"
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errores.password}
              />
              <p className="form-text mb-0">Déjala vacía para mantener tu contraseña actual.</p>
            </fieldset>

            <div>
              <Boton texto="Guardar cambios" type="submit" className="btn-sonido-vivo" />
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

export default FormularioPerfil;

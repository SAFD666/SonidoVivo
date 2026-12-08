import { useNavigate } from 'react-router-dom';
import PlantillaPublica from '../components/templates/PlantillaPublica';
import FormularioPerfil from '../components/organisms/FormularioPerfil';
import Boton from '../components/atoms/Boton';
import { useTienda } from '../context/TiendaContext';
import { startTransition } from 'react';

// "Mi cuenta" del cliente: sus datos editables, acceso a sus pedidos y cierre de sesión
function Perfil() {
  const navigate = useNavigate();
  const { usuarioActivo, guardarUsuario, cerrarSesion } = useTienda();

  // React Router 7 cambia de página dentro de una "transición". Si cerráramos la sesión
  // de inmediato, la ruta protegida /perfil alcanzaría a mandar al login antes de llegar
  // al inicio. Con startTransition ambos cambios se aplican juntos.
  const salir = () => {
    navigate("/");
    startTransition(() => cerrarSesion());
  };

  return (
    <PlantillaPublica>
      <section className="contenedor-principal text-start">
        <header className="mb-4 d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <h2 className="titulo-seccion">Mi perfil</h2>
            <p className="subtitulo-catalogo text-start mb-0">
              Revisa tus datos, tus pedidos o cierra tu sesión.
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Boton texto="Ver mis pedidos" className="btn-sonido-vivo" onClick={() => navigate("/mis-pedidos")} />
            <Boton texto="Cerrar sesión" className="btn btn-outline-danger" onClick={salir} />
          </div>
        </header>

        <FormularioPerfil usuario={usuarioActivo} onGuardar={guardarUsuario} />
      </section>
    </PlantillaPublica>
  );
}

export default Perfil;
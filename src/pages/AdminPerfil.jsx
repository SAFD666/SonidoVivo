import PlantillaAdmin from '../components/templates/PlantillaAdmin';
import FormularioPerfil from '../components/organisms/FormularioPerfil';
import { useTienda } from '../context/TiendaContext';

function AdminPerfil() {
  const { usuarioActivo, guardarUsuario } = useTienda();

  return (
    <PlantillaAdmin titulo="Mi perfil">
      <FormularioPerfil usuario={usuarioActivo} onGuardar={guardarUsuario} />
    </PlantillaAdmin>
  );
}

export default AdminPerfil;

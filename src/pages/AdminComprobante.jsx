import { useParams, useNavigate } from 'react-router-dom';
import PlantillaAdmin from '../components/templates/PlantillaAdmin';
import ComprobantePedido from '../components/organisms/ComprobantePedido';
import Boton from '../components/atoms/Boton';
import { useTienda } from '../context/TiendaContext';

function AdminComprobante() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { pedidos } = useTienda();

  const pedido = pedidos.find((p) => p.id === id);

  if (!pedido) {
    return (
      <PlantillaAdmin titulo="Comprobante">
        <section className="aviso-no-encontrado">
          <h2>Pedido no encontrado</h2>
          <p>No existe un pedido con el número {id}.</p>
          <Boton texto="Volver a pedidos" className="btn-sonido-vivo" onClick={() => navigate("/admin/pedidos")} />
        </section>
      </PlantillaAdmin>
    );
  }

  return (
    <PlantillaAdmin titulo={`Comprobante ${pedido.id}`}>
      <ComprobantePedido
        pedido={pedido}
        textoVolver="Volver a pedidos"
        onVolver={() => navigate("/admin/pedidos")}
      />
    </PlantillaAdmin>
  );
}

export default AdminComprobante;

import { useParams, useNavigate } from 'react-router-dom';
import PlantillaPublica from '../components/templates/PlantillaPublica';
import ComprobantePedido from '../components/organisms/ComprobantePedido';
import Boton from '../components/atoms/Boton';
import { useTienda } from '../context/TiendaContext';

// Comprobante del cliente (/mis-pedidos/:id). Solo encuentra sus propios pedidos:
// la API (GET /pedidos) le entrega únicamente los suyos y responde 403 a uno ajeno.
function Comprobante() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { pedidos } = useTienda();

  const pedido = pedidos.find((p) => p.id === id);

  return (
    <PlantillaPublica>
      <section className="contenedor-principal">
        {pedido ? (
          <>
            <h2 className="titulo-seccion">Comprobante {pedido.id}</h2>
            <ComprobantePedido
              pedido={pedido}
              textoVolver="Volver a mis pedidos"
              onVolver={() => navigate("/mis-pedidos")}
            />
          </>
        ) : (
          <div className="aviso-no-encontrado">
            <h2>Pedido no encontrado</h2>
            <p>No tienes un pedido con el número {id}.</p>
            <Boton texto="Volver a mis pedidos" className="btn-sonido-vivo" onClick={() => navigate("/mis-pedidos")} />
          </div>
        )}
      </section>
    </PlantillaPublica>
  );
}

export default Comprobante;
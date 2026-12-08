import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PlantillaAdmin from '../components/templates/PlantillaAdmin';
import TablaProductos from '../components/organisms/TablaProductos';
import { useTienda } from '../context/TiendaContext';
import * as reporteService from '../services/reporteService';
import { obtenerMensajeError } from '../services/api';
import { STOCK_CRITICO } from '../utils/precios';

// El listado lo calcula el backend (GET /reportes/stock-critico) con el stock real de la base.
// Se vuelve a pedir cuando cambia el catálogo (por ejemplo, después de reponer stock).
function AdminCriticos() {
  const navigate = useNavigate();
  const { productos } = useTienda();

  const [criticos, setCriticos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    reporteService.listarStockCritico(STOCK_CRITICO)
      .then((lista) => {
        if (vigente) {
          setCriticos(lista);
          setError("");
        }
      })
      .catch((err) => {
        if (vigente) setError(obtenerMensajeError(err));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, [productos]);

  const sinStock = criticos.filter((p) => p.stock === 0).length;

  const reponer = (producto) => {
    navigate("/admin/productos", { state: { editar: producto.codigo } });
  };

  return (
    <PlantillaAdmin titulo="Stock crítico">
      <section className="admin-bloque">
        <h2 id="titulo-criticos" className="visually-hidden">Productos con stock crítico</h2>

        <p className="subtitulo-catalogo text-start">
          Productos con {STOCK_CRITICO} unidades o menos.
          {sinStock > 0 && <strong> {sinStock} ya están agotados.</strong>}
        </p>

        {error && <p className="alert alert-danger" role="alert">{error}</p>}

        {cargando && criticos.length === 0 ? (
          <p role="status">Cargando stock crítico...</p>
        ) : criticos.length > 0 ? (
          <TablaProductos productos={criticos} onEditar={reponer} />
        ) : (
          !error && (
            <p className="mensaje-exito" role="status">
              Todos los productos tienen stock suficiente.
            </p>
          )
        )}
      </section>
    </PlantillaAdmin>
  );
}

export default AdminCriticos;

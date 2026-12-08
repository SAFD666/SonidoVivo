import { useEffect, useState } from 'react';
import PlantillaAdmin from '../components/templates/PlantillaAdmin';
import Indicador from '../components/molecules/Indicador';
import EstadoPedido from '../components/molecules/EstadoPedido';
import Boton from '../components/atoms/Boton';
import { useTienda } from '../context/TiendaContext';
import * as reporteService from '../services/reporteService';
import { obtenerMensajeError } from '../services/api';
import { formatearPrecio } from '../utils/precios';
import { fechaISO, formatearFechaHora } from '../utils/fechas';

// Período inicial: desde el 1 de enero del año actual hasta hoy
const periodoInicial = () => {
  const hoy = new Date();
  return { desde: `${hoy.getFullYear()}-01-01`, hasta: fechaISO(hoy) };
};

// Los números los calcula el backend (GET /reportes/ventas) con los pedidos guardados en la base.
function AdminReportes() {
  const { pedidos } = useTienda();

  const [filtro, setFiltro] = useState(periodoInicial);
  const [periodo, setPeriodo] = useState(periodoInicial);
  const [reporte, setReporte] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Se vuelve a pedir al aplicar un período o cuando cambian los pedidos (nuevo estado, cancelación)
  useEffect(() => {
    let vigente = true;
    setCargando(true);
    reporteService.obtenerVentas(periodo)
      .then((datos) => {
        if (vigente) {
          setReporte(datos);
          setError("");
        }
      })
      .catch((err) => {
        if (vigente) {
          setReporte(null);
          setError(obtenerMensajeError(err));
        }
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, [periodo, pedidos]);

  const manejarCambio = (e) => {
    setFiltro((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const aplicar = (e) => {
    e.preventDefault();
    if (!filtro.desde || !filtro.hasta) {
      setError("Indica la fecha inicial y la fecha final.");
      return;
    }
    if (filtro.desde > filtro.hasta) {
      setError("La fecha inicial no puede ser posterior a la final.");
      return;
    }
    setPeriodo({ ...filtro });
  };

  return (
    <PlantillaAdmin titulo="Reportes">
      <section className="admin-bloque">
        <h2 className="h5 mb-3">Período del reporte</h2>
        <form className="row g-3 align-items-end" onSubmit={aplicar} noValidate>
          <div className="col-6 col-md-4">
            <label htmlFor="reporte-desde" className="form-label">Desde</label>
            <input id="reporte-desde" name="desde" type="date" className="form-control"
              value={filtro.desde} onChange={manejarCambio} />
          </div>
          <div className="col-6 col-md-4">
            <label htmlFor="reporte-hasta" className="form-label">Hasta</label>
            <input id="reporte-hasta" name="hasta" type="date" className="form-control"
              value={filtro.hasta} onChange={manejarCambio} />
          </div>
          <div className="col-12 col-md-4">
            <Boton texto="Aplicar" type="submit" className="btn-sonido-vivo w-100" />
          </div>
        </form>
      </section>

      {error && <p className="alert alert-danger" role="alert">{error}</p>}
      {cargando && !reporte && <p role="status">Cargando reporte...</p>}

      {reporte && (
        <>
          <section className="admin-bloque">
            <h2 className="visually-hidden">Resumen de ventas</h2>
            <p className="subtitulo-catalogo text-start">
              Del {formatearFechaHora(reporte.desde)} al {formatearFechaHora(reporte.hasta)} · {reporte.pedidos} pedidos registrados
            </p>
            <div className="row g-3">
              <div className="col-12 col-md-4">
                <Indicador titulo="Ventas totales" valor={formatearPrecio(reporte.totalVentas)} detalle="sin contar cancelados" />
              </div>
              <div className="col-6 col-md-4">
                <Indicador titulo="Pedidos válidos" valor={reporte.pedidosValidos} />
              </div>
              <div className="col-6 col-md-4">
                <Indicador titulo="Ticket promedio" valor={formatearPrecio(reporte.ticketPromedio)} detalle="por pedido" />
              </div>
            </div>
          </section>

          <div className="row g-4 admin-bloque">
            <section className="col-12 col-lg-6">
              <h2 className="h5 mb-3">Pedidos por estado</h2>
              <div className="table-responsive">
                <table className="table align-middle tabla-admin">
                  <thead>
                    <tr>
                      <th scope="col">Estado</th>
                      <th scope="col" className="text-end">Pedidos</th>
                      <th scope="col" className="text-end">Monto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reporte.porEstado.map((fila) => (
                      <tr key={fila.estado}>
                        <th scope="row"><EstadoPedido estado={fila.estado} /></th>
                        <td className="text-end">{fila.pedidos}</td>
                        <td className="text-end">{formatearPrecio(fila.monto)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="col-12 col-lg-6">
              <h2 className="h5 mb-3">Ventas por día</h2>
              {reporte.porDia.length > 0 ? (
                <div className="table-responsive">
                  <table className="table align-middle tabla-admin">
                    <thead>
                      <tr>
                        <th scope="col">Fecha</th>
                        <th scope="col" className="text-end">Pedidos</th>
                        <th scope="col" className="text-end">Monto</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reporte.porDia.map((fila) => (
                        <tr key={fila.fecha}>
                          <th scope="row"><time dateTime={fila.fecha}>{formatearFechaHora(fila.fecha)}</time></th>
                          <td className="text-end">{fila.pedidos}</td>
                          <td className="text-end">{formatearPrecio(fila.monto)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="aviso-no-encontrado">Todavía no hay ventas en este período.</p>
              )}
            </section>
          </div>

          <section className="admin-bloque">
            <h2 className="h5 mb-3">Productos más vendidos</h2>
            {reporte.masVendidos.length > 0 ? (
              <div className="table-responsive">
                <table className="table align-middle tabla-admin">
                  <thead>
                    <tr>
                      <th scope="col">Puesto</th>
                      <th scope="col">Código</th>
                      <th scope="col">Producto</th>
                      <th scope="col" className="text-end">Unidades</th>
                      <th scope="col" className="text-end">Monto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reporte.masVendidos.map((fila, indice) => (
                      <tr key={fila.codigo}>
                        <th scope="row">{indice + 1}°</th>
                        <td>{fila.codigo}</td>
                        <td>{fila.nombre}</td>
                        <td className="text-end">{fila.unidades}</td>
                        <td className="text-end">{formatearPrecio(fila.monto)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="aviso-no-encontrado">Todavía no hay ventas en este período.</p>
            )}
          </section>
        </>
      )}
    </PlantillaAdmin>
  );
}

export default AdminReportes;

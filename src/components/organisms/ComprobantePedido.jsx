import EstadoPedido from '../molecules/EstadoPedido';
import SeguimientoPedido from '../molecules/SeguimientoPedido';
import Boton from '../atoms/Boton';
import { formatearPrecio } from '../../utils/precios';

// Comprobante de un pedido guardado: lo usan el panel (AdminComprobante) y el cliente (Comprobante).
// Props: pedido, textoVolver, onVolver
function ComprobantePedido(props) {
  const pedido = props.pedido;

  return (
    <article className="card">
      <div className="card-body p-4">
        <header className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
          <div>
            <h2 className="h4 mb-1">Sonido Vivo</h2>
            <p className="mb-0">Comprobante de compra N° <strong>{pedido.id}</strong></p>
          </div>
          <p className="mb-0">
            Fecha: <time dateTime={pedido.fecha}>{pedido.fecha}</time>
          </p>
        </header>

        <section className="mb-4">
          <h3 id="titulo-cliente" className="h6">Datos del cliente</h3>
          <dl className="resultado-datos">
            <div><dt>Nombre</dt><dd>{pedido.clienteNombre}</dd></div>
            <div><dt>Correo</dt><dd>{pedido.clienteCorreo}</dd></div>
            <div><dt>Teléfono</dt><dd>{pedido.telefono}</dd></div>
            <div><dt>Entrega</dt><dd>{pedido.tipoEntrega}</dd></div>
            <div><dt>Dirección</dt><dd><address className="mb-0">{pedido.direccion}</address></dd></div>
            {pedido.metodoPago && <div><dt>Método de pago</dt><dd>{pedido.metodoPago}</dd></div>}
          </dl>
        </section>

        <section className="mb-4">
          <h3 id="titulo-detalle" className="h6">Detalle de la compra</h3>
          <div className="table-responsive">
            <table className="table align-middle tabla-admin">
              <thead>
                <tr>
                  <th scope="col">Código</th>
                  <th scope="col">Producto</th>
                  <th scope="col" className="text-end">Cantidad</th>
                  <th scope="col" className="text-end">Precio unitario</th>
                  <th scope="col" className="text-end">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {pedido.items.map((item) => (
                  <tr key={item.codigo}>
                    <th scope="row">{item.codigo}</th>
                    <td>{item.nombre}</td>
                    <td className="text-end">{item.cantidad}</td>
                    <td className="text-end">{formatearPrecio(item.precio)}</td>
                    <td className="text-end">{formatearPrecio(item.precio * item.cantidad)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" colSpan="4" className="text-end">Total</th>
                  <td className="text-end"><strong>{formatearPrecio(pedido.total)}</strong></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        <section className="mb-4">
          <h3 id="titulo-seguimiento" className="h6">Seguimiento</h3>
          <SeguimientoPedido
            codigo={pedido.id}
            codigoSeguimiento={pedido.codigoSeguimiento}
            historial={pedido.historial}
          />
        </section>

        <footer className="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <p className="mb-0">Estado: <EstadoPedido estado={pedido.estado} /></p>

          <div className="d-flex gap-2 d-print-none">
            <Boton texto="Imprimir" className="btn-sonido-vivo" onClick={() => window.print()} />
            <Boton texto={props.textoVolver} className="btn btn-secondary" onClick={props.onVolver} />
          </div>
        </footer>
      </div>
    </article>
  );
}

export default ComprobantePedido;

import EstadoPedido from './EstadoPedido';
import { formatearFechaHora } from '../../utils/fechas';

// Seguimiento del pedido: código del despacho (si ya se envió) y cada cambio de estado con su fecha.
// Props: codigo, codigoSeguimiento (opcional), historial: [{ estado, fecha, responsable }]
function SeguimientoPedido(props) {
  const historial = props.historial || [];

  if (!props.codigoSeguimiento && historial.length === 0) {
    return null;
  }

  return (
    <section className="mt-2" aria-label={`Seguimiento del pedido ${props.codigo}`}>
      {props.codigoSeguimiento && (
        <p className="mb-1">
          N° de seguimiento: <strong>{props.codigoSeguimiento}</strong>
        </p>
      )}
      {historial.length > 0 && (
        <ol className="list-unstyled mb-0 small">
          {historial.map((paso, indice) => (
            <li key={`${paso.estado}-${indice}`} className="d-flex flex-wrap align-items-center gap-2 mb-1">
              <EstadoPedido estado={paso.estado} />
              <time dateTime={paso.fecha}>{formatearFechaHora(paso.fecha)}</time>
              {paso.responsable && <span>· {paso.responsable}</span>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default SeguimientoPedido;

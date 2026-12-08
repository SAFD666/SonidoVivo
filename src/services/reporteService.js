import { api } from './api'

// Solo Administrador y Vendedor (el backend responde 403 a un Cliente).

// Ventas de un período: { desde, hasta } en formato yyyy-MM-dd.
// Responde { totalVentas, pedidosValidos, ticketPromedio, porEstado, porDia, masVendidos, ... }
export async function obtenerVentas(periodo) {
  const respuesta = await api.get('/reportes/ventas', { params: periodo })
  return respuesta.data
}

// Productos activos con stock menor o igual al umbral, calculados en la base de datos
export async function listarStockCritico(umbral) {
  const respuesta = await api.get('/reportes/stock-critico', { params: { umbral } })
  return respuesta.data
}

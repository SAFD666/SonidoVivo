import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { Routes, Route } from 'react-router-dom'
import Comprobante from './Comprobante'
import RutaProtegida from '../components/RutaProtegida'
import { pedidosIniciales } from '../data/pedidos'
import { renderConProveedores, cliente } from '../test/renderConProveedores'

const abrir = (codigo) =>
  renderConProveedores(
    <Routes>
      <Route path="/mis-pedidos/:id" element={<RutaProtegida roles={['Cliente']}><Comprobante /></RutaProtegida>} />
    </Routes>,
    { ruta: `/mis-pedidos/${codigo}`, usuario: cliente }
  )

describe('Página Comprobante (cliente)', () => {
  it('el cliente vuelve a consultar el comprobante de su pedido', async () => {
    const pedido = pedidosIniciales.find((p) => p.clienteCorreo === cliente.correo)
    await abrir(pedido.id)

    expect(screen.getByRole('heading', { name: `Comprobante ${pedido.id}` })).toBeInTheDocument()
    expect(screen.getByText(pedido.items[0].nombre)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Volver a mis pedidos' })).toBeInTheDocument()
  })

  it('avisa si el pedido no es suyo o no existe', async () => {
    await abrir('PED-0000')
    expect(screen.getByText('Pedido no encontrado')).toBeInTheDocument()
  })
})

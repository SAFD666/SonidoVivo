import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Routes, Route } from 'react-router-dom'
import Perfil from './Perfil'
import RutaProtegida from '../components/RutaProtegida'
import Navbar from '../components/organisms/Navbar'
import { renderConProveedores, cliente, admin } from '../test/renderConProveedores'

// Protegida como en App.jsx: solo el Cliente entra a /perfil
const abrir = (usuario) =>
  renderConProveedores(
    <Routes>
      <Route path="/perfil" element={<RutaProtegida roles={['Cliente']}><Perfil /></RutaProtegida>} />
      <Route path="/mis-pedidos" element={<p>Página de mis pedidos</p>} />
      <Route path="/" element={<Navbar />} />
    </Routes>,
    { ruta: '/perfil', usuario }
  )

describe('Página Perfil (cliente)', () => {
  it('muestra los datos del cliente que inició sesión', async () => {
    await abrir(cliente)

    expect(screen.getByRole('heading', { name: 'Mi perfil' })).toBeInTheDocument()
    expect(screen.getByText(cliente.correo)).toBeInTheDocument()
    expect(screen.getByText('Cliente', { selector: 'dd' })).toBeInTheDocument()
  })

  it('el cliente actualiza su nombre (PUT /usuarios/{id}) y se ve en la barra', async () => {
    await abrir(cliente)
    const campoNombre = screen.getByLabelText('Nombre completo')

    await userEvent.clear(campoNombre)
    await userEvent.type(campoNombre, 'Valentina Rojas')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Tus datos se actualizaron correctamente.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mi Cuenta (Valentina)' })).toBeInTheDocument()
  })

  it('el botón lleva a mis pedidos', async () => {
    await abrir(cliente)

    await userEvent.click(screen.getByRole('button', { name: 'Ver mis pedidos' }))

    expect(screen.getByText('Página de mis pedidos')).toBeInTheDocument()
  })

  it('Cerrar sesión termina la sesión y vuelve al inicio', async () => {
    await abrir(cliente)

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

    // Vuelve al inicio y la barra ya no tiene sesión
    expect(screen.getByRole('button', { name: 'Iniciar Sesión' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Mi Cuenta/ })).not.toBeInTheDocument()
  })

  it('un administrador no puede entrar al perfil de cliente', async () => {
    await abrir(admin)

    expect(screen.queryByRole('button', { name: 'Guardar cambios' })).not.toBeInTheDocument()
  })
})
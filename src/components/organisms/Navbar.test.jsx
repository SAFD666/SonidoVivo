import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import { renderConProveedores, cliente, admin } from '../../test/renderConProveedores'

// Muestra la URL actual para comprobar a dónde lleva cada botón
function Ubicacion() {
  const location = useLocation()
  return <p data-testid="ruta">{location.pathname + location.search}</p>
}

const abrir = (opciones) => renderConProveedores(<><Navbar /><Ubicacion /></>, opciones)

describe('Navbar', () => {
  it('sin sesión muestra Iniciar Sesión y el carrito vacío', async () => {
    await abrir()

    expect(screen.getByRole('button', { name: 'Iniciar Sesión' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Carrito (0)' })).toBeInTheDocument()
  })

  it('cuenta las unidades del carrito', async () => {
    const carrito = [
      { codigo: 'GA001', nombre: 'Guitarra', precio: 129990, cantidad: 2, stock: 8 },
      { codigo: 'EF001', nombre: 'Pedal', precio: 59990, cantidad: 1, stock: 12 },
    ]
    await abrir({ carrito })

    expect(screen.getByRole('button', { name: 'Carrito (3)' })).toBeInTheDocument()
  })

  it('cada botón público lleva a su página', async () => {
    await abrir()

    await userEvent.click(screen.getByRole('button', { name: 'Catálogo' }))
    expect(screen.getByTestId('ruta')).toHaveTextContent('/catalogo')

    await userEvent.click(screen.getByRole('button', { name: 'Ofertas' }))
    expect(screen.getByTestId('ruta')).toHaveTextContent('/ofertas')

    await userEvent.click(screen.getByRole('button', { name: 'Carrito (0)' }))
    expect(screen.getByTestId('ruta')).toHaveTextContent('/carrito')

    await userEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))
    expect(screen.getByTestId('ruta')).toHaveTextContent('/login')
  })

  it('la búsqueda lleva al catálogo con el texto buscado', async () => {
    await abrir()

    await userEvent.type(screen.getByLabelText('Buscar productos'), 'fender')
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(screen.getByTestId('ruta')).toHaveTextContent('/catalogo?buscar=fender')

    await userEvent.clear(screen.getByLabelText('Buscar productos'))
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(screen.getByTestId('ruta')).toHaveTextContent(/^\/catalogo$/)
  })

  it('un cliente ve un solo botón Mi Cuenta que lleva a su perfil', async () => {
    await abrir({ usuario: cliente })

    expect(screen.queryByRole('button', { name: 'Mis Pedidos' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Salir/ })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Mi Cuenta (Cliente)' }))
    expect(screen.getByTestId('ruta')).toHaveTextContent('/perfil')
  })

  it('un administrador ve Panel Admin y no el carrito', async () => {
    await abrir({ usuario: admin })

    expect(screen.queryByRole('button', { name: /Carrito/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Mi Cuenta/ })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Panel Admin' }))
    expect(screen.getByTestId('ruta')).toHaveTextContent('/admin')
  })

  it('Salir cierra la sesión del administrador y vuelve al inicio', async () => {
    await abrir({ usuario: admin, ruta: '/admin' })

    await userEvent.click(screen.getByRole('button', { name: 'Salir (Carlos)' }))

    expect(screen.getByTestId('ruta')).toHaveTextContent(/^\/$/)
    expect(screen.getByRole('button', { name: 'Iniciar Sesión' })).toBeInTheDocument()
  })
})
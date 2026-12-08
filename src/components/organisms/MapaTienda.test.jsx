import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MapaTienda from './MapaTienda'
import { puntosRetiro } from '../../data/puntosRetiro'

describe('MapaTienda', () => {
  it('parte mostrando la tienda de Viña del Mar en el mapa', () => {
    render(<MapaTienda titulo="Dónde estamos" puntos={puntosRetiro} />)

    expect(screen.getByRole('heading', { name: 'Dónde estamos' })).toBeInTheDocument()
    const mapa = screen.getByTitle('Mapa de Tienda Sonido Vivo')
    expect(mapa.getAttribute('src')).toContain('openstreetmap.org')
    expect(mapa.getAttribute('src')).toContain('marker=-33.0175,-71.5513')
    expect(screen.getByText('Av. Libertad 450, Viña del Mar')).toBeInTheDocument()
  })

  it('al elegir un punto de retiro centra el mapa y cambia el enlace Cómo llegar', async () => {
    render(<MapaTienda puntos={puntosRetiro} />)

    await userEvent.click(screen.getByRole('button', { name: 'Punto de retiro Quilpué' }))

    expect(screen.getByTitle('Mapa de Punto de retiro Quilpué').getAttribute('src')).toContain('marker=-33.0471,-71.4422')
    expect(screen.getByText('Av. Los Carrera 750, Quilpué')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cómo llegar' })).toHaveAttribute(
      'href',
      'https://www.google.com/maps/dir/?api=1&destination=-33.0471,-71.4422'
    )
  })

  it('el enlace Cómo llegar se abre en una pestaña nueva', () => {
    render(<MapaTienda puntos={puntosRetiro} />)

    const enlace = screen.getByRole('link', { name: 'Cómo llegar' })
    expect(enlace).toHaveAttribute('target', '_blank')
    expect(enlace).toHaveAttribute('rel', 'noopener noreferrer')
  })
})

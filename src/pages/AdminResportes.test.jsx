import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AdminReportes from './AdminReportes'
import { pedidosIniciales } from '../data/pedidos'
import { renderConProveedores, admin } from '../test/renderConProveedores'

const abrir = () => renderConProveedores(<AdminReportes />, { ruta: '/admin/reportes', usuario: admin })

// Fecha fija: el período inicial va del 1 de enero de 2026 a "hoy" e incluye los pedidos de ejemplo
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 8))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('Página AdminReportes', () => {
  it('muestra el formulario del período y las secciones del reporte', async () => {
    await abrir()

    expect(screen.getByRole('heading', { level: 1, name: 'Reportes' })).toBeInTheDocument()
    expect(screen.getByLabelText('Desde')).toHaveValue('2026-01-01')
    expect(screen.getByLabelText('Hasta')).toHaveValue('2026-12-08')
    expect(await screen.findByRole('heading', { name: 'Pedidos por estado' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Ventas por día' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Productos más vendidos' })).toBeInTheDocument()
  })

  it('los productos vendidos aparecen en el ranking', async () => {
    const codigosVendidos = pedidosIniciales
      .filter((p) => p.estado !== 'Cancelado')
      .flatMap((p) => p.items.map((item) => item.codigo))
    await abrir()
    await screen.findByRole('heading', { name: 'Productos más vendidos' })

    codigosVendidos.forEach((codigo) => {
      expect(screen.getByText(codigo)).toBeInTheDocument()
    })
  })

  it('valida que la fecha inicial no sea posterior a la final', async () => {
    await abrir()

    fireEvent.change(screen.getByLabelText('Desde'), { target: { value: '2026-12-31' } })
    fireEvent.change(screen.getByLabelText('Hasta'), { target: { value: '2026-01-01' } })
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar' }))

    expect(screen.getByRole('alert')).toHaveTextContent('La fecha inicial no puede ser posterior a la final.')
  })

  it('un período sin pedidos muestra el aviso de que no hay ventas', async () => {
    await abrir()

    fireEvent.change(screen.getByLabelText('Desde'), { target: { value: '2026-11-01' } })
    fireEvent.change(screen.getByLabelText('Hasta'), { target: { value: '2026-11-30' } })
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar' }))

    expect(await screen.findAllByText('Todavía no hay ventas en este período.')).toHaveLength(2)
  })
})

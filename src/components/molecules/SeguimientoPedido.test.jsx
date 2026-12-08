import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import SeguimientoPedido from './SeguimientoPedido'

const historial = [
  { estado: 'En preparación', fecha: '2026-12-08T10:15:00', responsable: 'Cliente' },
  { estado: 'Enviado', fecha: '2026-12-09T16:40:00', responsable: 'Vendedor' },
]

describe('Molécula SeguimientoPedido', () => {
  it('muestra el código de seguimiento y cada cambio de estado con su fecha', () => {
    render(<SeguimientoPedido codigo="PED-1005" codigoSeguimiento="SV-1005-261209" historial={historial} />)

    expect(screen.getByText('SV-1005-261209')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('08-12-2026 10:15')).toBeInTheDocument()
    expect(screen.getByText('· Vendedor')).toBeInTheDocument()
  })

  it('sin despacho enviado no muestra número de seguimiento', () => {
    render(<SeguimientoPedido codigo="PED-1005" historial={historial.slice(0, 1)} />)

    expect(screen.queryByText(/N° de seguimiento/)).not.toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
  })

  it('no dibuja nada si no hay datos de seguimiento', () => {
    const { container } = render(<SeguimientoPedido codigo="PED-1001" />)
    expect(container).toBeEmptyDOMElement()
  })
})

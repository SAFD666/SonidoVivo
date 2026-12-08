import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FormularioPerfil from './FormularioPerfil'

const usuario = { id: 3, nombre: 'Cliente Prueba', correo: 'cliente@correo.cl', rol: 'Cliente', activo: true }

describe('FormularioPerfil', () => {
  it('valida el nombre y no llama a onGuardar', async () => {
    const onGuardar = vi.fn()
    render(<FormularioPerfil usuario={usuario} onGuardar={onGuardar} />)

    await userEvent.clear(screen.getByLabelText('Nombre completo'))
    await userEvent.type(screen.getByLabelText('Nombre completo'), 'Al')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(screen.getByText('El nombre debe tener al menos 3 caracteres.')).toBeInTheDocument()
    expect(onGuardar).not.toHaveBeenCalled()
  })

  it('envía el nombre sin espacios y la nueva contraseña', async () => {
    const onGuardar = vi.fn().mockResolvedValue({ exito: true })
    render(<FormularioPerfil usuario={usuario} onGuardar={onGuardar} />)

    await userEvent.type(screen.getByLabelText('Nombre completo'), '  ')
    await userEvent.type(screen.getByLabelText('Nueva contraseña (opcional)'), 'nueva123')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(onGuardar).toHaveBeenCalledWith({ ...usuario, nombre: 'Cliente Prueba', password: 'nueva123' })
    expect(await screen.findByText('Tus datos se actualizaron correctamente.')).toBeInTheDocument()
    expect(screen.getByLabelText('Nueva contraseña (opcional)')).toHaveValue('')
  })

  it('muestra el mensaje de error del backend', async () => {
    const onGuardar = vi.fn().mockResolvedValue({ exito: false, mensaje: 'No autorizado.' })
    render(<FormularioPerfil usuario={usuario} onGuardar={onGuardar} />)

    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No autorizado.')
  })
})

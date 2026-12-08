import { describe, it, expect, vi, beforeEach } from 'vitest'
import { api, guardarToken, obtenerToken, registrarAlVencerSesion, obtenerMensajeError } from './api'

// setupTests.js reemplaza los services por la API falsa. Aquí se cargan los REALES
// (vi.importActual) y se espía la instancia de Axios para no llamar a ningún servidor.
const auth = await vi.importActual('./authService')
const catalogo = await vi.importActual('./catalogoService')
const pedidos = await vi.importActual('./pedidoService')
const usuarios = await vi.importActual('./usuarioService')
const reportes = await vi.importActual('./reporteService')

let get, post, put, patch, borrar

beforeEach(() => {
  vi.restoreAllMocks()
  get = vi.spyOn(api, 'get').mockResolvedValue({ data: 'respuesta-get' })
  post = vi.spyOn(api, 'post').mockResolvedValue({ data: 'respuesta-post' })
  put = vi.spyOn(api, 'put').mockResolvedValue({ data: 'respuesta-put' })
  patch = vi.spyOn(api, 'patch').mockResolvedValue({ data: 'respuesta-patch' })
  borrar = vi.spyOn(api, 'delete').mockResolvedValue({ data: '' })
})

describe('authService', () => {
  it('login, registro y /auth/me usan la ruta y el método correctos', async () => {
    expect(await auth.iniciarSesion('a@b.cl', '123456')).toBe('respuesta-post')
    expect(post).toHaveBeenCalledWith('/auth/login', { correo: 'a@b.cl', password: '123456' })

    await auth.registrar('Ana', 'a@b.cl', '123456')
    expect(post).toHaveBeenCalledWith('/auth/register', { nombre: 'Ana', correo: 'a@b.cl', password: '123456' })

    expect(await auth.obtenerMiPerfil()).toBe('respuesta-get')
    expect(get).toHaveBeenCalledWith('/auth/me')
  })
})

describe('catalogoService', () => {
  it('productos: listar con filtros, obtener, crear, actualizar y eliminar', async () => {
    await catalogo.listarProductos({ categoria: 'guitarras' })
    expect(get).toHaveBeenCalledWith('/productos', { params: { categoria: 'guitarras' } })

    await catalogo.obtenerProducto('GA001')
    expect(get).toHaveBeenCalledWith('/productos/GA001')

    await catalogo.crearProducto({ codigo: 'GA009' })
    expect(post).toHaveBeenCalledWith('/productos', { codigo: 'GA009' })

    await catalogo.actualizarProducto('GA009', { precio: 1000 })
    expect(put).toHaveBeenCalledWith('/productos/GA009', { precio: 1000 })

    await catalogo.eliminarProducto('GA009')
    expect(borrar).toHaveBeenCalledWith('/productos/GA009')
  })

  it('categorías y marcas', async () => {
    await catalogo.listarProductos()
    expect(get).toHaveBeenCalledWith('/productos', { params: {} })

    await catalogo.listarCategorias()
    expect(get).toHaveBeenCalledWith('/categorias')

    await catalogo.crearCategoria({ nombre: 'Vientos' })
    expect(post).toHaveBeenCalledWith('/categorias', { nombre: 'Vientos' })

    await catalogo.actualizarCategoria(4, { nombre: 'Vientos' })
    expect(put).toHaveBeenCalledWith('/categorias/4', { nombre: 'Vientos' })

    await catalogo.listarMarcas()
    expect(get).toHaveBeenCalledWith('/marcas')
  })
})

describe('pedidoService', () => {
  it('opciones, regiones, listar, crear y cambiar estado', async () => {
    await pedidos.obtenerOpciones()
    expect(get).toHaveBeenCalledWith('/pedidos/opciones')

    await pedidos.listarRegiones()
    expect(get).toHaveBeenCalledWith('/regiones')

    await pedidos.listarPedidos()
    expect(get).toHaveBeenCalledWith('/pedidos')

    await pedidos.crearPedido({ items: [] })
    expect(post).toHaveBeenCalledWith('/pedidos', { items: [] })

    expect(await pedidos.cambiarEstado('PED-1001', 'Enviado')).toBe('respuesta-patch')
    expect(patch).toHaveBeenCalledWith('/pedidos/PED-1001/estado', expect.objectContaining({ estado: 'Enviado' }))
  })
})

describe('usuarioService y reporteService', () => {
  it('usuarios: listar, crear y actualizar', async () => {
    await usuarios.listarUsuarios()
    expect(get).toHaveBeenCalledWith('/usuarios')

    await usuarios.crearUsuario({ nombre: 'Ana' })
    expect(post).toHaveBeenCalledWith('/usuarios', { nombre: 'Ana' })

    await usuarios.actualizarUsuario(3, { nombre: 'Ana' })
    expect(put).toHaveBeenCalledWith('/usuarios/3', { nombre: 'Ana' })
  })

  it('reportes: ventas por período y stock crítico', async () => {
    await reportes.obtenerVentas({ desde: '2026-01-01', hasta: '2026-12-08' })
    expect(get).toHaveBeenCalledWith('/reportes/ventas', { params: { desde: '2026-01-01', hasta: '2026-12-08' } })

    await reportes.listarStockCritico(3)
    expect(get).toHaveBeenCalledWith('/reportes/stock-critico', { params: { umbral: 3 } })
  })
})

describe('api.js', () => {
  it('guarda y borra el token en sessionStorage', () => {
    guardarToken('abc')
    expect(obtenerToken()).toBe('abc')
    expect(sessionStorage.getItem('sv_token')).toBe('abc')

    guardarToken(null)
    expect(obtenerToken()).toBeNull()
    expect(sessionStorage.getItem('sv_token')).toBeNull()
  })

  it('agrega Authorization: Bearer solo si hay sesión', () => {
    const agregarToken = api.interceptors.request.handlers[0].fulfilled

    expect(agregarToken({ headers: {} }).headers.Authorization).toBeUndefined()

    guardarToken('abc')
    expect(agregarToken({ headers: {} }).headers.Authorization).toBe('Bearer abc')
  })

  it('un 401 con sesión avisa que la sesión venció; otros errores no', async () => {
    const alRecibirError = api.interceptors.response.handlers[0].rejected
    const alVencer = vi.fn()
    registrarAlVencerSesion(alVencer)
    guardarToken('abc')

    await expect(alRecibirError({ response: { status: 500 } })).rejects.toBeTruthy()
    expect(alVencer).not.toHaveBeenCalled()

    await expect(alRecibirError({ response: { status: 401 } })).rejects.toBeTruthy()
    expect(alVencer).toHaveBeenCalledTimes(1)

    expect(api.interceptors.response.handlers[0].fulfilled('ok')).toBe('ok')
  })

  it('obtenerMensajeError cubre los casos de la Guía 20', () => {
    const conDetalles = { response: { status: 400, data: { mensaje: 'Datos inválidos.', detalles: ['Falta el nombre.'] } } }
    expect(obtenerMensajeError(conDetalles)).toBe('Datos inválidos. Falta el nombre.')
    expect(obtenerMensajeError({ response: { status: 409, data: { mensaje: 'Duplicado.' } } })).toBe('Duplicado.')
    expect(obtenerMensajeError({ response: { status: 403, data: {} } })).toBe('No tienes permiso para realizar esta acción.')
    expect(obtenerMensajeError({ response: { status: 500 } })).toBe('La API respondió con un error (500).')
    expect(obtenerMensajeError({ code: 'ECONNABORTED' })).toBe('La API tardó demasiado. Inténtalo de nuevo.')
    expect(obtenerMensajeError({})).toBe('No fue posible contactar la API. Revisa que el backend esté encendido.')
  })
})
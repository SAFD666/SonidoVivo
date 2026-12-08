// Fecha local en formato yyyy-MM-dd (el que usan los <input type="date"> y la API)
export function fechaISO(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${fecha.getFullYear()}-${mes}-${dia}`
}

// "2026-12-08T14:30:12" → "08-12-2026 14:30" · "2026-12-08" → "08-12-2026"
export function formatearFechaHora(texto) {
  if (!texto) return ''
  const [fecha, hora = ''] = texto.split('T')
  const [anio, mes, dia] = fecha.split('-')
  return `${dia}-${mes}-${anio}` + (hora ? ' ' + hora.slice(0, 5) : '')
}

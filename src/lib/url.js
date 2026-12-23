// Utilidades para interpretar enlaces y QR de TailRemote (host v2.x)
// Formatos soportados:
//   http://192.168.1.3:7444/?token=RC6MB2   (QR de Direct Network)
//   http://192.168.1.3:7444/t/RC6MB2
//   https://mi-pc.tail12345.ts.net:7443
//   192.168.1.3  + token por separado
//   192.168.1.3:7444/?token=RC6MB2

const DEFAULT_LAN_PORT = '7444'
const DEFAULT_TAILNET_PORT = '7443'

export function isTailnetHost(host) {
  return /\.ts\.net$/i.test(host)
}

export function cleanToken(value) {
  return String(value || '').trim().replace(/^token=/i, '').replace(/[^A-Za-z0-9_-]/g, '')
}

export function normalizeTailRemoteUrl(raw, separateToken = '') {
  let input = String(raw || '').trim()
  if (!input && !separateToken) {
    throw new Error('Escribe una dirección o escanea el código QR.')
  }

  // Si el usuario pegó solo el token, no basta: necesita saber el equipo.
  if (!/^(https?:\/\/|[a-z0-9.-]+:\d+)/i.test(input) && cleanToken(input).length <= 32 && !input.includes('.') && !input.includes('/')) {
    throw new Error('El token solo no indica el equipo. Escribe también la IP o escanea el QR.')
  }

  if (!/^https?:\/\//i.test(input)) {
    const isTail = /\.ts\.net(?:[:/]|$)/i.test(input)
    input = `${isTail ? 'https' : 'http'}://${input}`
  }

  let url
  try {
    url = new URL(input)
  } catch {
    throw new Error('La dirección no es válida.')
  }

  if (!/^https?:$/i.test(url.protocol)) {
    throw new Error('Solo se admiten enlaces http o https.')
  }
  if (!url.hostname) {
    throw new Error('Falta la dirección del equipo.')
  }

  const isTail = isTailnetHost(url.hostname)
  // Si el usuario no puso puerto, aplicar el puerto habitual de TailRemote.
  if (!url.port) {
    url.port = isTail ? DEFAULT_TAILNET_PORT : DEFAULT_LAN_PORT
  }

  const pathToken = url.pathname.match(/^\/t\/([A-Za-z0-9_-]+)/)?.[1] || ''
  const queryToken = url.searchParams.get('token') || ''
  const token = cleanToken(queryToken || pathToken || separateToken)

  // Quitar el token del pathname: la forma canónica del QR usa ?token=...
  // porque el host setea la cookie tr_direct al abrir esa URL.
  if (pathToken) {
    url.pathname = '/'
  }
  if (token) {
    url.searchParams.set('token', token)
  } else {
    url.searchParams.delete('token')
  }
  url.hash = ''

  return {
    url: url.toString(),
    host: url.host,
    name: formatDeviceName(url.hostname, token),
    token,
    tailnet: isTail,
  }
}

function formatDeviceName(hostname, token) {
  const short = hostname.replace(/\.ts\.net$/i, '').split('.')[0]
  const label = short || hostname
  return token ? `${label} · ${token.slice(0, 6)}` : label
}

export function parseQrPayload(text) {
  const trimmed = String(text || '').trim()
  // Algunos QR incluyen esquema propio; extraemos el http(s) si está presente.
  const match = trimmed.match(/https?:\/\/[^\s"'<>]+/i)
  if (match) return match[0]
  return trimmed
}

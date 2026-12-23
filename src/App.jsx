import React, { useEffect, useRef, useState, useCallback } from 'react'
import { cleanToken, normalizeTailRemoteUrl, parseQrPayload } from './lib/url.js'

const STORAGE_KEY = 'tailremote_android_devices'

function loadDevices() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter(d => d && typeof d.url === 'string').slice(0, 12) : []
  } catch {
    return []
  }
}

function saveDevices(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch {}
}

function Logo() {
  return (
    <svg className="logo" viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#141418" />
      <rect x="9" y="13" width="46" height="31" rx="4" fill="none" stroke="#22c55e" strokeWidth="3.5" />
      <path d="M32 44v7M22 51h20" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="46" cy="20" r="4" fill="#22c55e" />
    </svg>
  )
}

export default function App() {
  const [address, setAddress] = useState('')
  const [token, setToken] = useState('')
  const [manualOpen, setManualOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [devices, setDevices] = useState(loadDevices)
  const [error, setError] = useState('')
  const [qrOpen, setQrOpen] = useState(false)

  useEffect(() => {
    saveDevices(devices)
  }, [devices])

  function connect(raw = address, extraToken = token) {
    setError('')
    try {
      const info = normalizeTailRemoteUrl(raw, extraToken)
      setDevices(prev => [info, ...prev.filter(d => d.url !== info.url)].slice(0, 12))
      // El visor oficial de TailRemote se sirve desde el propio host.
      // Así se usa exactamente el mismo protocolo WebRTC/autenticación
      // del repositorio (cookie tr_direct, señalización /api/offer, H265/H264).
      window.location.href = info.url
    } catch (e) {
      setError(e.message || 'No se pudo preparar la conexión.')
    }
  }

  function removeDevice(url) {
    setDevices(prev => prev.filter(d => d.url !== url))
  }

  function applyManual() {
    const host = String(address || '').trim()
    const tok = cleanToken(token)
    if (!host) {
      setError('Escribe la IP o el nombre del equipo.')
      return
    }
    setError('')
    setManualOpen(false)
    connect(host, tok)
  }

  async function pasteAddress() {
    try {
      const text = await navigator.clipboard.readText()
      if (text) {
        setAddress(text.trim())
        setError('')
      }
    } catch {
      setError('No se pudo leer el portapapeles. Pega la dirección manualmente.')
    }
  }

  const handleQrDetected = useCallback(payload => {
    setQrOpen(false)
    setAddress(payload)
    setError('')
    connect(payload, '')
  }, [])

  if (qrOpen) {
    return (
      <QrScanner
        onClose={() => setQrOpen(false)}
        onDetected={handleQrDetected}
        onError={msg => {
          setQrOpen(false)
          setAddress('')
          setError(msg)
        }}
      />
    )
  }

  return (
    <div className="app">
      <div className="wrap">
        <header className="header">
          <Logo />
          <div>
            <h1>TailRemote</h1>
            <p className="subtitle">Escritorio remoto en tu Android</p>
          </div>
          <span className="badge">P2P</span>
        </header>

        <section className="card primary">
          <h2>Conectar a un equipo</h2>
          <p className="hint">Escanea el QR que muestra TailRemote en tu PC o pega su dirección.</p>

          <label className="label" htmlFor="address">Dirección o enlace</label>
          <div className="input-row">
            <input
              id="address"
              className="input"
              type="text"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="http://192.168.1.3:7444/?token=RC6MB2"
              value={address}
              onChange={e => { setAddress(e.target.value); setError('') }}
              onKeyDown={e => { if (e.key === 'Enter') connect() }}
            />
            <button className="icon-btn" type="button" onClick={pasteAddress} title="Pegar" aria-label="Pegar">
              <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7">
                <rect x="5" y="3" width="10" height="14" rx="2" />
                <path d="M8 3V2.5A1.5 1.5 0 0 1 9.5 1h1A1.5 1.5 0 0 1 12 2.5V3" />
              </svg>
            </button>
          </div>

          <div className="actions">
            <button className="btn btn-primary" type="button" onClick={() => connect()}>
              <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M3 10h13M11 5l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Conectar
            </button>
            <button className="btn btn-secondary" type="button" onClick={() => setQrOpen(true)}>
              <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <rect x="2.5" y="2.5" width="5" height="5" rx="1" />
                <rect x="12.5" y="2.5" width="5" height="5" rx="1" />
                <rect x="2.5" y="12.5" width="5" height="5" rx="1" />
                <path d="M12.5 12.5h2v2h-2zM16 16h1.5M12.5 16.5v1M16 12.5v1" />
              </svg>
              Escanear QR
            </button>
          </div>

          {error && <p className="error" role="alert" aria-live="assertive">{error}</p>}

          <button className="link-btn" type="button" aria-expanded={manualOpen} onClick={() => setManualOpen(v => !v)}>
            {manualOpen ? 'Ocultar campos IP y token' : '¿Tienes la IP y el token? Escríbelos aquí'}
          </button>

          {manualOpen && (
            <div className="manual">
              <div className="two-col">
                <div>
                  <label className="label" htmlFor="host">IP o nombre del PC</label>
                  <input
                    id="host"
                    className="input"
                    type="text"
                    inputMode="url"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder="192.168.1.3 o mi-pc.ts.net"
                    value={address}
                    onChange={e => { setAddress(e.target.value); setError('') }}
                  />
                </div>
                <div>
                  <label className="label" htmlFor="token">Token (opcional)</label>
                  <input
                    id="token"
                    className="input"
                    type="text"
                    inputMode="text"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder="RC6MB2"
                    value={token}
                    onChange={e => setToken(e.target.value)}
                  />
                </div>
              </div>
              <button className="btn btn-secondary full" type="button" onClick={applyManual}>
                Conectar con IP y token
              </button>
            </div>
          )}
        </section>

        <section className="card">
          <div className="section-head">
            <h2>Equipos guardados</h2>
            {devices.length > 0 && <span className="count">{devices.length}</span>}
          </div>
          {devices.length === 0 ? (
            <p className="empty">Aún no hay equipos. Escanea el QR de TailRemote para guardar el primero.</p>
          ) : (
            <ul className="devices">
              {devices.map(d => (
                <li key={d.url} className="device">
                  <button className="device-main" type="button" onClick={() => connect(d.url, '')}>
                    <span className="device-name">{d.name}</span>
                    <span className="device-url">{d.url}</span>
                  </button>
                  <button className="delete-btn" type="button" onClick={() => removeDevice(d.url)} aria-label={`Quitar ${d.name}`} title="Quitar">
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card help">
          <button className="section-head clickable" type="button" aria-expanded={helpOpen} onClick={() => setHelpOpen(v => !v)}>
            <h2>¿Cómo se conecta?</h2>
            <span className="chevron">{helpOpen ? '−' : '+'}</span>
          </button>
          {helpOpen && (
            <ol className="steps">
              <li>En el PC abre <strong>TailRemote</strong> y activa <strong>Direct Network</strong> (o usa Tailscale).</li>
              <li>Muestra el código QR en TailRemote y escanea con este celular en la misma Wi-Fi o VPN.</li>
              <li>Usa los botones táctiles del visor para el mouse y el teclado. Para volver aquí, pulsa <strong>Atrás</strong>.</li>
            </ol>
          )}
        </section>

        <footer className="footer">Compatible con TailRemote 2.x · Android 10 o superior</footer>
      </div>
    </div>
  )
}

function QrScanner({ onClose, onDetected, onError }) {
  const videoRef = useRef(null)
  const [torchOn, setTorchOn] = useState(false)
  const [torchAvailable, setTorchAvailable] = useState(false)
  const [status, setStatus] = useState('Apunta al código QR de TailRemote')
  const [fatal, setFatal] = useState('')
  const torchRef = useRef(false)
  const onDetectedRef = useRef(onDetected)
  onDetectedRef.current = onDetected

  useEffect(() => {
    let cancelled = false
    let stream = null
    let raf = 0
    let jsQR = null
    let lastTick = 0
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d', { willReadFrequently: true })

    async function start() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Este navegador no permite usar la cámara.')
        }
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        })
        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return }
        const video = videoRef.current
        if (!video) return
        video.srcObject = stream
        await video.play()
        const track = stream.getVideoTracks()[0]
        setTorchAvailable(Boolean(track?.getCapabilities?.().torch))

        jsQR = (await import('jsqr')).default
        if (cancelled) return

        const tick = now => {
          if (cancelled) return
          raf = requestAnimationFrame(tick)
          if (now - lastTick < 140 || video.readyState < 2) return
          lastTick = now
          const maxW = 720
          const scale = Math.min(1, maxW / video.videoWidth)
          const w = Math.round(video.videoWidth * scale)
          const h = Math.round(video.videoHeight * scale)
          if (!w || !h) return
          canvas.width = w
          canvas.height = h
          ctx.drawImage(video, 0, 0, w, h)
          let data
          try { data = ctx.getImageData(0, 0, w, h) } catch { return }
          const code = jsQR(data.data, w, h, { inversionAttempts: 'dontInvert' })
          if (code?.data) {
            const payload = parseQrPayload(code.data)
            try {
              normalizeTailRemoteUrl(payload)
              onDetectedRef.current(payload)
            } catch {
              setStatus('El QR no parece ser de TailRemote. Intenta de nuevo.')
            }
          }
        }
        raf = requestAnimationFrame(tick)
      } catch (e) {
        if (!cancelled) {
          const msg = e?.name === 'NotAllowedError'
            ? 'Permite el acceso a la cámara para escanear el QR.'
            : (e?.message || 'No se pudo abrir la cámara.')
          setFatal(msg)
        }
      }
    }
    start()
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      stream?.getTracks().forEach(t => t.stop())
    }
  }, [])

  async function toggleTorch() {
    const track = videoRef.current?.srcObject?.getVideoTracks?.()[0]
    if (!track) return
    const next = !torchRef.current
    try {
      await track.applyConstraints({ advanced: [{ torch: next }] })
      torchRef.current = next
      setTorchOn(next)
    } catch {
      setTorchAvailable(false)
    }
  }

  return (
    <div className="scanner">
      <video ref={videoRef} className="scanner-video" playsInline muted autoPlay aria-label="Vista de la cámara para escanear el código QR" />
      <div className="scanner-mask">
        <div className="scanner-frame"><div className="scanner-line" /></div>
      </div>
      <div className="scanner-top">
        <button className="scanner-close" type="button" onClick={onClose} aria-label="Cerrar">×</button>
        <span>Escanear QR</span>
        <span style={{ width: 40 }} />
      </div>
      <div className="scanner-bottom">
        {fatal ? (
          <>
            <p className="scanner-error" role="alert" aria-live="assertive">{fatal}</p>
            <button className="btn btn-secondary full" type="button" onClick={() => onError(fatal)}>
              Volver
            </button>
          </>
        ) : (
          <>
            <p className="scanner-status" role="status" aria-live="polite">{status}</p>
            {torchAvailable && (
              <button className="btn btn-secondary" type="button" onClick={toggleTorch}>
                {torchOn ? 'Apagar linterna' : 'Encender linterna'}
              </button>
            )}
            <button className="btn btn-ghost" type="button" onClick={onClose}>Cancelar</button>
          </>
        )}
      </div>
    </div>
  )
}

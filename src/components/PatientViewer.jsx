import { useState, useRef, useCallback, useEffect } from 'react'
import { usePatients } from '../context/PatientsContext'
import { formatSize, getFileIcon } from '../utils/helpers'

/* ─── helpers ─────────────────────────────────────────────── */
const isImage = f => f?.type?.startsWith('image/')
const isPDF   = f => f?.type?.includes('pdf')

function normalize(str) {
  return (str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

/* ═══════════════════════════════════════════════════════════
   COMPONENTE PRINCIPAL
═══════════════════════════════════════════════════════════ */
export default function PatientViewer() {
  const { patients } = usePatients()

  const [query, setQuery]           = useState('')
  const [showDrop, setShowDrop]     = useState(false)
  const [selected, setSelected]     = useState(null)   // paciente activo
  const [activeThumb, setActiveThumb] = useState(0)
  const [activeFile, setActiveFile] = useState(null)   // archivo en visor

  // viewer state
  const [scale, setScale]       = useState(1)
  const [pos, setPos]           = useState({ x: 0, y: 0 })
  const [brightness, setBrightness] = useState(100)
  const [contrast, setContrast]     = useState(100)
  const [dims, setDims]             = useState('')

  const canvasRef   = useRef(null)
  const imgRef      = useRef(null)
  const drag        = useRef({ active: false, startX: 0, startY: 0, ox: 0, oy: 0 })
  const searchRef   = useRef(null)

  /* ── busqueda ─────────────────────────────────────────── */
  const results = query.trim().length >= 2
    ? patients.filter(p => normalize(p.nombre).includes(normalize(query))).slice(0, 10)
    : []

  function selectPatient(p) {
    setSelected(p)
    setQuery('')
    setShowDrop(false)
    setActiveThumb(0)
    setScale(1); setPos({ x: 0, y: 0 })
    setBrightness(100); setContrast(100); setDims('')

    const images = (p.files || []).filter(isImage)
    setActiveFile(images[0] || null)
  }

  /* ── archivos del paciente seleccionado ───────────────── */
  const allFiles  = selected ? (selected.files || []) : []
  const images    = allFiles.filter(isImage)
  const docs      = allFiles.filter(f => !isImage(f))

  /* ── cargar imagen activa cuando cambia ───────────────── */
  useEffect(() => {
    setScale(1); setPos({ x: 0, y: 0 })
    setBrightness(100); setContrast(100); setDims('')
  }, [activeFile])

  /* ── zoom con rueda ────────────────────────────────────── */
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onWheel = (e) => {
      e.preventDefault()
      setScale(s => Math.min(8, Math.max(0.1, s + (e.deltaY < 0 ? 0.15 : -0.15))))
    }
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
  }, [])

  /* ── pan ───────────────────────────────────────────────── */
  const onMouseDown = useCallback((e) => {
    drag.current = { active: true, startX: e.clientX, startY: e.clientY, ox: pos.x, oy: pos.y }
  }, [pos])

  const onMouseMove = useCallback((e) => {
    if (!drag.current.active) return
    setPos({
      x: drag.current.ox + (e.clientX - drag.current.startX),
      y: drag.current.oy + (e.clientY - drag.current.startY),
    })
  }, [])

  const onMouseUp = useCallback(() => { drag.current.active = false }, [])

  /* ── touch pan ─────────────────────────────────────────── */
  const touch = useRef({ active: false, startX: 0, startY: 0, ox: 0, oy: 0 })
  const onTouchStart = (e) => {
    const t = e.touches[0]
    touch.current = { active: true, startX: t.clientX, startY: t.clientY, ox: pos.x, oy: pos.y }
  }
  const onTouchMove = (e) => {
    if (!touch.current.active) return
    const t = e.touches[0]
    setPos({
      x: touch.current.ox + (t.clientX - touch.current.startX),
      y: touch.current.oy + (t.clientY - touch.current.startY),
    })
  }
  const onTouchEnd = () => { touch.current.active = false }

  /* ── helpers de zoom ────────────────────────────────────── */
  function zoom(delta) { setScale(s => Math.min(8, Math.max(0.1, s + delta))) }
  function resetView()  { setScale(1); setPos({ x: 0, y: 0 }) }
  function resetFilters() { setBrightness(100); setContrast(100) }

  /* ── onImageLoad → capturar dimensiones ────────────────── */
  function onImgLoad() {
    const img = imgRef.current
    if (img) setDims(`${img.naturalWidth} × ${img.naturalHeight} px`)
  }

  /* ── sexo badge color ───────────────────────────────────── */
  const sexoBg   = { M:'rgba(59,158,255,0.18)', F:'rgba(237,100,166,0.18)', O:'rgba(159,122,234,0.18)', N:'rgba(113,128,150,0.18)' }
  const sexoText = { M:'var(--accent)',          F:'var(--pink)',            O:'var(--purple)',           N:'var(--text-muted)' }
  const sexoLabel= { M:'Masculino', F:'Femenino', O:'Otro', N:'No especificado' }

  return (
    <div style={{ marginTop: 28 }}>

      {/* ══ CARD BUSCADOR ══════════════════════════════════ */}
      <div className="card section-gap">
        <div className="card-header">
          <div className="card-title">
            <div className="card-title-icon" style={{ background: 'rgba(56,178,172,0.12)' }}>🩻</div>
            Visualizador de Imágenes &amp; Documentos
          </div>
          {selected && (
            <button className="btn btn-ghost btn-sm" onClick={() => { setSelected(null); setActiveFile(null) }}>
              ✕ Cerrar paciente
            </button>
          )}
        </div>

        <div className="card-body" style={{ paddingBottom: 20 }}>
          {/* buscador */}
          <div style={{ position: 'relative', maxWidth: 480 }}>
            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input
                ref={searchRef}
                type="text"
                placeholder="Buscar paciente por nombre…"
                value={query}
                onChange={e => { setQuery(e.target.value); setShowDrop(true) }}
                onFocus={() => setShowDrop(true)}
                autoComplete="off"
              />
            </div>

            {/* dropdown */}
            {showDrop && query.trim().length >= 2 && (
              <div style={S.dropdown}>
                {results.length === 0 ? (
                  <div style={S.dropEmpty}>Sin resultados para "{query}"</div>
                ) : results.map(p => (
                  <div key={p.id} style={S.dropItem} onClick={() => selectPatient(p)}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface3)'}
                    onMouseLeave={e => e.currentTarget.style.background = ''}>
                    <div style={{ ...S.dropAvatar, background: sexoBg[p.sexo] || sexoBg.N, color: sexoText[p.sexo] || sexoText.N }}>
                      {p.nombre.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>{p.nombre}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        {p.edad} años · {p.patologia || 'Sin diagnóstico'} · {(p.files || []).length} archivo(s)
                      </div>
                    </div>
                    <span className={`sexo-badge sexo-${p.sexo}`} style={{ fontSize: 10 }}>{p.sexo}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {!selected && (
            <p style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 10 }}>
              Ingresá al menos 2 caracteres para buscar
            </p>
          )}
        </div>
      </div>

      {/* ══ PLACEHOLDER sin selección ══════════════════════ */}
      {!selected && (
        <div style={S.placeholder}>
          <div style={S.placeholderIcon}>🩺</div>
          <div style={S.placeholderText}>
            Buscá un paciente para ver sus imágenes médicas y documentos adjuntos
          </div>
        </div>
      )}

      {/* ══ CONTENIDO del paciente seleccionado ═══════════ */}
      {selected && (
        <div style={{ animation: 'fadeIn 0.25s ease' }}>

          {/* cabecera del paciente */}
          <div style={S.patientHeader}>
            <div style={{ ...S.patientAvatar, background: sexoBg[selected.sexo] || sexoBg.N, color: sexoText[selected.sexo] || sexoText.N, border: `2px solid ${sexoText[selected.sexo] || sexoText.N}` }}>
              {selected.nombre.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={S.patientName}>{selected.nombre}</div>
              <div style={S.patientMeta}>
                <span className={`sexo-badge sexo-${selected.sexo}`}>{sexoLabel[selected.sexo] || '—'}</span>
                <span>{selected.edad} años</span>
                {selected.patologia && <span className="patologia-badge">{selected.patologia}</span>}
                <span style={{ color: 'var(--text-dim)' }}>{images.length} imagen(es)</span>
                <span style={{ color: 'var(--text-dim)' }}>{docs.length} documento(s)</span>
              </div>
            </div>
          </div>

          {/* ── VISOR + GALERÍA ── */}
          <div style={S.viewerLayout}>

            {/* ── Panel visor principal ── */}
            <div style={S.viewerPanel}>
              {/* header con controles */}
              <div style={S.viewerHeader}>
                <div style={S.viewerTitle}>🖼️ Visualizador de Imágenes Médicas</div>
                <div style={S.toolsRow}>
                  <button className="btn btn-ghost btn-sm" onClick={() => zoom(-0.2)} title="Alejar">🔍−</button>
                  <span style={S.zoomVal}>{Math.round(scale * 100)}%</span>
                  <button className="btn btn-ghost btn-sm" onClick={() => zoom(0.2)} title="Acercar">🔍+</button>
                  <button className="btn btn-ghost btn-sm" onClick={resetView} title="Centrar">⊙</button>

                  <div style={S.toolSep} />

                  <span style={S.toolLabel}>☀️</span>
                  <input
                    type="range" min="0" max="200" value={brightness}
                    onChange={e => setBrightness(Number(e.target.value))}
                    title={`Brillo: ${brightness}%`}
                    style={S.range}
                  />

                  <div style={S.toolSep} />

                  <span style={S.toolLabel}>◑</span>
                  <input
                    type="range" min="0" max="200" value={contrast}
                    onChange={e => setContrast(Number(e.target.value))}
                    title={`Contraste: ${contrast}%`}
                    style={S.range}
                  />

                  <button className="btn btn-ghost btn-sm" onClick={resetFilters} title="Resetear brillo/contraste">↺</button>
                </div>
              </div>

              {/* canvas del visor */}
              <div
                ref={canvasRef}
                style={{ ...S.canvas, cursor: drag.current.active ? 'grabbing' : 'grab' }}
                onMouseDown={onMouseDown}
                onMouseMove={onMouseMove}
                onMouseUp={onMouseUp}
                onMouseLeave={onMouseUp}
                onDoubleClick={resetView}
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
              >
                {!activeFile || !activeFile.dataURL ? (
                  <div style={S.emptyViewer}>
                    <div style={{ fontSize: 52, opacity: 0.2 }}>🩻</div>
                    <div style={{ fontSize: 13, lineHeight: 1.7, maxWidth: 280 }}>
                      {images.length === 0
                        ? 'Este paciente no tiene imágenes adjuntas'
                        : 'Seleccioná una imagen de la galería lateral'}
                    </div>
                  </div>
                ) : (
                  <img
                    ref={imgRef}
                    src={activeFile.dataURL}
                    alt={activeFile.name}
                    onLoad={onImgLoad}
                    draggable={false}
                    style={{
                      maxWidth: 'none',
                      position: 'absolute',
                      pointerEvents: 'none',
                      transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`,
                      filter: `brightness(${brightness}%) contrast(${contrast}%)`,
                      transition: 'filter 0.1s',
                      userSelect: 'none',
                    }}
                  />
                )}
              </div>

              {/* footer */}
              <div style={S.viewerFooter}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {activeFile ? `${activeFile.name}  ·  ${formatSize(activeFile.size)}` : '—'}
                </span>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 11, color: 'var(--text-dim)', flexShrink: 0, marginLeft: 12 }}>
                  {dims}
                </span>
              </div>
            </div>

            {/* ── Galería lateral de thumbnails ── */}
            <div style={S.galleryPanel}>
              <div style={S.galleryHeader}>
                <div style={S.galleryTitle}>📁 Imágenes adjuntas</div>
                <span className="count-badge">{images.length}</span>
              </div>
              <div style={S.galleryGrid}>
                {images.length === 0 ? (
                  <div style={S.galleryEmpty}>Este paciente no tiene imágenes adjuntas</div>
                ) : images.map((f, i) => (
                  <div
                    key={i}
                    onClick={() => { setActiveThumb(i); setActiveFile(f) }}
                    style={{
                      ...S.thumb,
                      borderColor: activeThumb === i ? 'var(--accent)' : 'transparent',
                      boxShadow: activeThumb === i ? '0 0 0 3px rgba(59,158,255,0.22)' : 'none',
                    }}
                    onMouseEnter={e => { if (activeThumb !== i) e.currentTarget.style.borderColor = 'var(--accent)' }}
                    onMouseLeave={e => { if (activeThumb !== i) e.currentTarget.style.borderColor = 'transparent' }}
                  >
                    {f.dataURL ? (
                      <img src={f.dataURL} alt={f.name} style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none', display: 'block' }} />
                    ) : (
                      <span style={{ fontSize: 28, opacity: 0.45 }}>🖼️</span>
                    )}
                    <div style={S.thumbLabel}>{f.name}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Panel de documentos (no-imagen) ── */}
          <div style={S.docPanel}>
            <div style={S.docHeader}>
              <div style={S.docTitle}>📄 Documentos Adjuntos</div>
              <span className="count-badge">{docs.length}</span>
            </div>
            <div style={{ padding: 18 }}>
              {docs.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '28px', color: 'var(--text-dim)', fontSize: 13 }}>
                  Este paciente no tiene documentos adjuntos
                </div>
              ) : docs.map((f, i) => (
                <div key={i} style={S.docRow}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-hover)'; e.currentTarget.style.background = 'var(--surface3)' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)';       e.currentTarget.style.background = 'var(--surface2)' }}>
                  <div style={{ fontSize: 26, flexShrink: 0 }}>{getFileIcon(f.type)}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>
                      {f.name.split('.').pop().toUpperCase()} · {formatSize(f.size)}
                    </div>
                  </div>
                  {f.dataURL ? (
                    <a href={f.dataURL} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm" onClick={e => e.stopPropagation()}>
                      👁️ Ver
                    </a>
                  ) : (
                    <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>Sin vista previa</span>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  )
}

/* ─── Estilos ──────────────────────────────────────────────── */
const S = {
  dropdown: {
    position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 200, marginTop: 4,
    background: 'var(--surface2)', border: '1px solid var(--border-hover)',
    borderRadius: 'var(--radius-sm)', boxShadow: 'var(--shadow-lg)',
    maxHeight: 280, overflowY: 'auto',
  },
  dropEmpty: { padding: 16, textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' },
  dropItem: {
    display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
    cursor: 'pointer', borderBottom: '1px solid var(--border)', transition: 'background 0.15s',
  },
  dropAvatar: {
    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 15, fontWeight: 700,
  },

  placeholder: { textAlign: 'center', padding: '64px 20px', color: 'var(--text-dim)' },
  placeholderIcon: { fontSize: 50, opacity: 0.2, marginBottom: 14 },
  placeholderText: { fontSize: 14, lineHeight: 1.7 },

  patientHeader: {
    display: 'flex', alignItems: 'center', gap: 16,
    padding: '18px 20px', background: 'var(--surface)',
    border: '1px solid var(--border)', borderRadius: 'var(--radius)',
    marginBottom: 20, boxShadow: 'var(--shadow)',
  },
  patientAvatar: {
    width: 52, height: 52, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 22, fontWeight: 700,
  },
  patientName: { fontFamily: "'DM Serif Display',serif", fontSize: 19, color: 'var(--text)' },
  patientMeta: { fontSize: 13, color: 'var(--text-muted)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' },

  viewerLayout: { display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20, alignItems: 'start', marginBottom: 20 },

  viewerPanel: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: 'var(--shadow)' },
  viewerHeader: {
    padding: '12px 16px', borderBottom: '1px solid var(--border)',
    background: 'linear-gradient(135deg,var(--surface) 0%,var(--surface2) 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap',
  },
  viewerTitle: { fontFamily: "'DM Serif Display',serif", fontSize: 15, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 8 },
  toolsRow: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  toolSep: { width: 1, height: 20, background: 'var(--border)', margin: '0 2px' },
  toolLabel: { fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' },
  zoomVal: { fontFamily: "'JetBrains Mono',monospace", fontSize: 12, color: 'var(--accent)', minWidth: 38, textAlign: 'center' },
  range: {
    WebkitAppearance: 'none', appearance: 'none',
    width: 76, height: 4, borderRadius: 2,
    background: 'var(--surface3)', outline: 'none', cursor: 'pointer',
  },

  canvas: {
    width: '100%', height: 460,
    background: '#05080f',
    position: 'relative', overflow: 'hidden',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    userSelect: 'none',
  },
  emptyViewer: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', gap: 14, color: 'var(--text-dim)',
    textAlign: 'center', padding: 40, pointerEvents: 'none', width: '100%',
  },
  viewerFooter: {
    padding: '9px 18px', borderTop: '1px solid var(--border)',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    background: 'var(--surface2)',
  },

  galleryPanel: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: 'var(--shadow)', display: 'flex', flexDirection: 'column' },
  galleryHeader: {
    padding: '14px 18px', borderBottom: '1px solid var(--border)',
    background: 'linear-gradient(135deg,var(--surface) 0%,var(--surface2) 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
  galleryTitle: { fontFamily: "'DM Serif Display',serif", fontSize: 15, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 8 },
  galleryGrid: { padding: 12, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, maxHeight: 450, overflowY: 'auto', flex: 1 },
  galleryEmpty: { gridColumn: '1 / -1', padding: '28px 16px', textAlign: 'center', color: 'var(--text-dim)', fontSize: 13, lineHeight: 1.7 },
  thumb: {
    aspectRatio: '1', borderRadius: 8, overflow: 'hidden',
    cursor: 'pointer', border: '2px solid transparent',
    transition: 'all 0.18s', position: 'relative',
    background: 'var(--surface2)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  thumbLabel: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    background: 'rgba(0,0,0,0.7)', padding: '3px 5px',
    fontSize: 9, color: 'rgba(255,255,255,0.8)',
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textAlign: 'center',
  },

  docPanel: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: 'var(--shadow)' },
  docHeader: {
    padding: '14px 18px', borderBottom: '1px solid var(--border)',
    background: 'linear-gradient(135deg,var(--surface) 0%,var(--surface2) 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
  docTitle: { fontFamily: "'DM Serif Display',serif", fontSize: 15, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 8 },
  docRow: {
    display: 'flex', alignItems: 'center', gap: 14,
    padding: '11px 14px', borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border)', background: 'var(--surface2)',
    marginBottom: 10, transition: 'border-color 0.2s,background 0.2s', cursor: 'default',
  },
}

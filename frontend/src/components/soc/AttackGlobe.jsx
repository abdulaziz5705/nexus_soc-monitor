import { useMemo, useRef, useState, useCallback, useEffect } from 'react'
import Globe from 'react-globe.gl'
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
  Line,
} from 'react-simple-maps'

const GEO_URL =
  'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json'

const TARGETS = [
  { name: 'Tashkent', lat: 41.3111, lng: 69.2797 },
  { name: 'New York SOC', lat: 40.7, lng: -74.0 },
  { name: 'London SOC', lat: 51.5, lng: -0.1 },
  { name: 'Tokyo SOC', lat: 35.7, lng: 139.7 },
  { name: 'Paris SOC', lat: 48.9, lng: 2.3 },
  { name: 'Sydney SOC', lat: -33.9, lng: 151.2 },
]

function sevColor(severity) {
  const s = (severity || '').toLowerCase()
  if (s === 'critical') return '#ef4444'
  if (s === 'high') return '#f97316'
  if (s === 'medium') return '#facc15'
  return '#22c55e'
}

function SeverityBadge({ severity }) {
  const s = (severity || '').toLowerCase()
  const cls =
    s === 'critical' ? 'bg-red-950/60 text-red-400' :
    s === 'high' ? 'bg-orange-950/60 text-orange-400' :
    s === 'medium' ? 'bg-amber-950/60 text-amber-400' :
    'bg-emerald-950/60 text-emerald-400'

  return (
    <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${cls}`}>
      {severity || 'low'}
    </span>
  )
}

function Tooltip({ attack, x, y }) {
  if (!attack) return null

  return (
    <div
      style={{
        position: 'absolute',
        left: x + 14,
        top: y - 10,
        zIndex: 50,
        pointerEvents: 'none',
        background: '#0f172a',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 10,
        padding: '9px 13px',
        minWidth: 190,
        boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
      }}
    >
      <p style={{ fontSize: 12, fontWeight: 600, color: '#f1f5f9', marginBottom: 5 }}>
        {attack.attack_type || attack.type || 'Unknown attack'}
      </p>
      <div style={{ fontSize: 11, color: '#94a3b8', lineHeight: 1.8 }}>
        <div>
          <span style={{ color: '#475569' }}>IP: </span>
          <span style={{ fontFamily: 'monospace', color: '#cbd5e1' }}>{attack.ip || 'N/A'}</span>
        </div>
        <div>
          <span style={{ color: '#475569' }}>Country: </span>
          {attack.country || 'Unknown'}
        </div>
        <div>
          <span style={{ color: '#475569' }}>Severity: </span>
          <span style={{ color: sevColor(attack.severity) }}>{attack.severity || 'low'}</span>
        </div>
      </div>
    </div>
  )
}

function AttackMap2D({ attacks, onShowGlobe }) {
  const [position, setPosition] = useState({ coordinates: [20, 10], zoom: 1 })
  const [tooltip, setTooltip] = useState({ attack: null, x: 0, y: 0 })
  const [feed, setFeed] = useState([])
  const [updTime, setUpdTime] = useState('just now')
  const [visible, setVisible] = useState(attacks.map(() => false))
  const feedIdxRef = useRef(0)
  const mapWrapRef = useRef(null)

  useEffect(() => {
    setVisible(attacks.map(() => false))
    attacks.forEach((_, i) => {
      setTimeout(() => {
        setVisible((prev) => {
          const next = [...prev]
          next[i] = true
          return next
        })
      }, i * 160 + 400)
    })
  }, [attacks])

  useEffect(() => {
    const addRow = () => {
      if (!attacks.length) return
      const atk = attacks[feedIdxRef.current % attacks.length]
      feedIdxRef.current += 1

      const now = new Date()
      const ts = [now.getHours(), now.getMinutes(), now.getSeconds()]
        .map((n) => String(n).padStart(2, '0'))
        .join(':')

      setUpdTime(ts)
      setFeed((prev) => [{ atk, ts, id: Date.now() + Math.random() }, ...prev].slice(0, 6))
    }

    const timeouts = attacks.map((_, i) => setTimeout(addRow, i * 260 + 900))
    const interval = setInterval(addRow, 2200)

    return () => {
      timeouts.forEach(clearTimeout)
      clearInterval(interval)
    }
  }, [attacks])

  const counts = attacks.reduce(
    (acc, a) => {
      const s = (a.severity || '').toLowerCase()
      if (acc[s] !== undefined) acc[s] += 1
      return acc
    },
    { critical: 0, high: 0, medium: 0 }
  )

  const handleZoomIn = () =>
    setPosition((p) => ({ ...p, zoom: Math.min(p.zoom * 1.6, 12) }))

  const handleZoomOut = () =>
    setPosition((p) => ({ ...p, zoom: Math.max(p.zoom / 1.6, 1) }))

  const handleReset = () =>
    setPosition({ coordinates: [20, 10], zoom: 1 })

  const handleMoveEnd = useCallback((pos) => setPosition(pos), [])

  const markerR = Math.max(2, 5 / Math.sqrt(position.zoom))
  const fontSize = Math.max(6, 9 / Math.sqrt(position.zoom))

  return (
    <div
      className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0a0f1e]"
      style={{ fontFamily: 'system-ui, sans-serif' }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-widest text-white">
            Real-Time Attack Map
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Live global threat intelligence — {updTime}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: 'Critical', val: counts.critical, color: '#ef4444' },
            { label: 'High', val: counts.high, color: '#f97316' },
            { label: 'Medium', val: counts.medium, color: '#facc15' },
            { label: 'Total', val: attacks.length, color: '#22c55e' },
          ].map(({ label, val, color }) => (
            <div
              key={label}
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 8,
                padding: '5px 11px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 600, color }}>{val}</div>
              <div style={{ fontSize: 10, color: '#475569', marginTop: 1 }}>{label}</div>
            </div>
          ))}

          <div className="flex items-center gap-1 rounded-lg border border-white/[0.07] bg-white/[0.03] p-1">
            <button
              onClick={handleZoomIn}
              className="flex h-7 w-7 items-center justify-center rounded text-slate-400 transition hover:bg-white/10 hover:text-white"
              title="Zoom in"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35M11 8v6M8 11h6" />
              </svg>
            </button>

            <button
              onClick={handleZoomOut}
              className="flex h-7 w-7 items-center justify-center rounded text-slate-400 transition hover:bg-white/10 hover:text-white"
              title="Zoom out"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35M8 11h6" />
              </svg>
            </button>

            <button
              onClick={handleReset}
              className="flex h-7 w-7 items-center justify-center rounded text-slate-400 transition hover:bg-white/10 hover:text-white"
              title="Reset view"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
              </svg>
            </button>
          </div>

          <button
            onClick={onShowGlobe}
            className="flex items-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-2 text-xs font-medium text-sky-300 transition-all hover:border-sky-400/50 hover:bg-sky-500/20"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
            View Globe
          </button>
        </div>
      </div>

      <div ref={mapWrapRef} style={{ position: 'relative', background: '#07101f' }}>
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{ scale: 140, center: [20, 10] }}
          style={{ width: '100%', height: 480 }}
        >
          <ZoomableGroup
            zoom={position.zoom}
            center={position.coordinates}
            onMoveEnd={handleMoveEnd}
            minZoom={1}
            maxZoom={12}
          >
            <Geographies geography={GEO_URL}>
              {({ geographies }) =>
                geographies.map((geo) => (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill="#0e2040"
                    stroke="#1a3a60"
                    strokeWidth={0.5}
                    style={{
                      default: { outline: 'none' },
                      hover: { fill: '#163060', outline: 'none', cursor: 'default' },
                      pressed: { outline: 'none' },
                    }}
                  />
                ))
              }
            </Geographies>

            {attacks.map((atk, i) => {
                if (!visible[i]) return null
                if (typeof atk.lng !== 'number' || typeof atk.lat !== 'number') return null

                const target = TARGETS[0]
                const color = sevColor(atk.severity)

                return (
                  <Line
                    key={`arc-${i}`}
                    from={[atk.lng, atk.lat]}
                    to={[target.lng, target.lat]}
                    stroke={color}
                    strokeWidth={0.7 / Math.sqrt(position.zoom)}
                    strokeLinecap="round"
                    strokeOpacity={0.7}
                    strokeDasharray="4 3"
                    className="attack-line"
                  />
                )
              })}
            {TARGETS.map((t, i) => (
              <Marker key={`tgt-${i}`} coordinates={[t.lng, t.lat]}>
                <g>
                  <circle r={markerR * 0.9} fill="none" stroke="#38bdf8" strokeWidth={0.6} opacity={0.5}>
                    <animate
                      attributeName="r"
                      values={`${markerR * 0.7};${markerR * 1.8};${markerR * 0.7}`}
                      dur="2.2s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      values="0.5;0;0.5"
                      dur="2.2s"
                      repeatCount="indefinite"
                    />
                  </circle>
                  <circle r={markerR * 0.45} fill="#38bdf8" />
                  <text
                    x={markerR + 3}
                    y={markerR + 10}
                    fill="#7dd3fc"
                    fontSize={Math.max(6, 8 / Math.sqrt(position.zoom))}
                    style={{ pointerEvents: 'none', userSelect: 'none' }}
                  >
                    {t.name}
                  </text>
                </g>
              </Marker>
            ))}

            {attacks.map((atk, i) => {
              if (!visible[i]) return null
              if (typeof atk.lng !== 'number' || typeof atk.lat !== 'number') return null

              const color = sevColor(atk.severity)
              const dur = `${(1.4 + (i % 5) * 0.25).toFixed(2)}s`

              return (
                <Marker
                  key={`mkr-${i}`}
                  coordinates={[atk.lng, atk.lat]}
                  onMouseEnter={(e) => {
                    const rect = mapWrapRef.current?.getBoundingClientRect()
                    setTooltip({
                      attack: atk,
                      x: e.clientX - (rect?.left || 0),
                      y: e.clientY - (rect?.top || 0),
                    })
                  }}
                  onMouseLeave={() => setTooltip({ attack: null, x: 0, y: 0 })}
                >
                  <g style={{ cursor: 'pointer' }}>
                    <circle r={markerR * 2.5} fill="none" stroke={color} strokeWidth={0.4} opacity={0.2}>
                      <animate
                        attributeName="r"
                        values={`${markerR};${markerR * 3.5};${markerR}`}
                        dur={dur}
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        values="0.3;0;0.3"
                        dur={dur}
                        repeatCount="indefinite"
                      />
                    </circle>

                    <circle r={markerR} fill={color} stroke="#0a0f1e" strokeWidth={0.4} />

                    <text
                      x={markerR + 2}
                      y={-markerR - 1}
                      fill="#94a3b8"
                      fontSize={fontSize}
                      style={{ pointerEvents: 'none', userSelect: 'none' }}
                    >
                      {atk.country}
                    </text>
                  </g>
                </Marker>
              )
            })}
          </ZoomableGroup>
        </ComposableMap>

        <Tooltip attack={tooltip.attack} x={tooltip.x} y={tooltip.y} />

        <div
          style={{
            position: 'absolute',
            bottom: 10,
            left: 14,
            fontSize: 10,
            color: '#334155',
            pointerEvents: 'none',
          }}
        >
          Scroll to zoom · Drag to pan
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: 10,
            right: 14,
            fontSize: 10,
            color: '#334155',
            background: 'rgba(0,0,0,0.4)',
            borderRadius: 5,
            padding: '2px 7px',
          }}
        >
          {position.zoom.toFixed(1)}×
        </div>
      </div>

      <div className="flex items-center gap-5 border-t border-white/[0.05] px-5 py-3">
        {[
          ['critical', '#ef4444'],
          ['high', '#f97316'],
          ['medium', '#facc15'],
          ['low', '#22c55e'],
        ].map(([label, color]) => (
          <div key={label} className="flex items-center gap-1.5 text-xs text-slate-500">
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
            {label.charAt(0).toUpperCase() + label.slice(1)}
          </div>
        ))}

        <div className="ml-auto flex items-center gap-1.5 text-xs text-slate-600">
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#38bdf8' }} />
          Target node
        </div>
      </div>

      <div className="border-t border-white/[0.05]">
        <div className="flex items-center justify-between px-5 py-2">
          <span className="text-[10px] uppercase tracking-widest text-slate-600">Live feed</span>
          <span className="text-[10px] text-red-500" style={{ animation: 'blink 1.2s infinite' }}>
            ● LIVE
          </span>
        </div>

        <div style={{ maxHeight: 128, overflow: 'hidden' }}>
          {feed.map(({ atk, ts, id }) => (
            <div
              key={id}
              className="flex items-center gap-3 border-b border-white/[0.03] px-5 py-1.5"
              style={{ animation: 'slideIn 0.4s ease' }}
            >
              <div
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: sevColor(atk.severity),
                  flexShrink: 0,
                }}
              />
              <span className="w-28 font-mono text-[11px] text-slate-400">{atk.ip}</span>
              <span className="w-24 text-[11px] text-slate-500">{atk.country}</span>
              <span className="flex-1 text-[10px] text-slate-600">
                {atk.attack_type || atk.type}
              </span>
              <span className="text-[10px] text-slate-700">{ts}</span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .attack-line {
          animation: linePulse 1.8s linear infinite;
        }

        @keyframes linePulse {
          0% {
            stroke-dashoffset: 28;
            opacity: 0.25;
          }
          50% {
            opacity: 0.9;
          }
          100% {
            stroke-dashoffset: 0;
            opacity: 0.25;
          }
        }

        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-6px); }
          to { opacity: 1; transform: none; }
        }

        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.25; }
        }
      `}</style>
    </div>
  )
}

function GlobeModal({ attacks, onClose }) {
  const globeRef = useRef(null)

  const pointData = useMemo(
    () =>
      attacks
        .filter((a) => typeof a.lat === 'number' && typeof a.lng === 'number')
        .map((a, i) => ({
          ...a,
          id: `${a.ip || 'ip'}-${i}`,
          color: sevColor(a.severity),
          size: a.severity === 'critical' ? 0.3 : a.severity === 'high' ? 0.24 : 0.18,
        })),
    [attacks]
  )

  const arcData = useMemo(
    () =>
      pointData.map((a, i) => ({
        id: `arc-${i}`,
        startLat: a.lat,
        startLng: a.lng,
        endLat: 41.3111,
        endLng: 69.2797,
        color: sevColor(a.severity),
      })),
    [pointData]
  )

  const labelData = useMemo(
    () =>
      pointData.map((a, i) => ({
        id: `label-${i}`,
        lat: a.lat,
        lng: a.lng,
        country: a.country || 'Unknown',
        color: a.color,
      })),
    [pointData]
  )

  useEffect(() => {
    if (!globeRef.current) return
    globeRef.current.pointOfView({ lat: 25, lng: 35, altitude: 2.15 }, 0)
    const ctrl = globeRef.current.controls()
    if (ctrl) {
      ctrl.autoRotate = true
      ctrl.autoRotateSpeed = 0.45
      ctrl.enablePan = false
      ctrl.minDistance = 180
      ctrl.maxDistance = 320
    }
  }, [])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#070b12]"
        style={{ width: 760, maxWidth: '95vw' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-widest text-white">
              3D Global Threat Globe
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Interactive — drag to rotate, scroll to zoom.
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.07] text-slate-500 transition hover:border-white/20 hover:text-white"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div style={{ height: 520, background: '#070b12' }}>
          <Globe
            ref={globeRef}
            width={760}
            height={520}
            backgroundColor="rgba(0,0,0,0)"
            globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
            bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
            pointsData={pointData}
            pointLat="lat"
            pointLng="lng"
            pointColor="color"
            pointAltitude="size"
            pointRadius={0.35}
            pointResolution={12}
            pointsMerge={false}
            pointLabel={(d) => `
              <div style="background:#0f172a;border:1px solid rgba(255,255,255,0.1);border-radius:8px;padding:8px 10px;font-family:system-ui;font-size:12px;color:#e2e8f0">
                <strong style="color:#f1f5f9">${d.attack_type || d.type || 'Unknown'}</strong><br/>
                Country: ${d.country || 'Unknown'}<br/>
                IP: <code style="color:#94a3b8">${d.ip || 'N/A'}</code><br/>
                Severity: <span style="color:${d.color}">${d.severity || 'low'}</span>
              </div>
            `}
            labelsData={labelData}
            labelLat="lat"
            labelLng="lng"
            labelText="country"
            labelSize={1.2}
            labelDotRadius={0.28}
            labelColor="color"
            labelResolution={2}
            labelAltitude={0.02}
            arcsData={arcData}
            arcStartLat="startLat"
            arcStartLng="startLng"
            arcEndLat="endLat"
            arcEndLng="endLng"
            arcColor={(d) => [d.color, d.color]}
            arcAltitude={0.2}
            arcStroke={0.7}
            arcDashLength={0.45}
            arcDashGap={0.15}
            arcDashInitialGap={() => Math.random()}
            arcDashAnimateTime={1800}
            atmosphereColor="#3b82f6"
            atmosphereAltitude={0.18}
          />
        </div>

        <div className="flex items-center gap-5 border-t border-white/[0.05] px-5 py-3">
          {[
            ['critical', '#ef4444'],
            ['high', '#f97316'],
            ['medium', '#facc15'],
            ['low', '#22c55e'],
          ].map(([label, color]) => (
            <div key={label} className="flex items-center gap-1.5 text-xs text-slate-500">
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
              {label.charAt(0).toUpperCase() + label.slice(1)}
            </div>
          ))}
          <p className="ml-auto text-[11px] text-slate-600">Click outside to close</p>
        </div>
      </div>
    </div>
  )
}

export function AttackFeed({ attacks = [] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111827]">
      <div className="border-b border-white/[0.06] px-5 py-4">
        <h2 className="text-sm font-semibold text-white">Live Attack Feed</h2>
        <p className="mt-1 text-xs text-slate-500">
          Latest suspicious events with source metadata and severity.
        </p>
      </div>

      <div className="max-h-[520px] divide-y divide-white/[0.05] overflow-y-auto">
        {attacks.length === 0 ? (
          <div className="px-5 py-10 text-sm text-slate-500">No attack events available.</div>
        ) : (
          attacks.map((attack, index) => (
            <div key={`${attack.ip || 'ip'}-${index}`} className="px-5 py-4">
              <div className="mb-2 flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-white">
                  {attack.attack_type || 'Unknown attack'}
                </p>
                <SeverityBadge severity={attack.severity} />
              </div>

              <div className="space-y-1 text-xs text-slate-400">
                <p>
                  <span className="text-slate-500">IP: </span>
                  <span className="font-mono text-slate-300">{attack.ip || 'N/A'}</span>
                </p>
                <p>
                  <span className="text-slate-500">Country: </span>
                  {attack.country || 'Unknown'}
                </p>
                <p>
                  <span className="text-slate-500">Time: </span>
                  {attack.timestamp || 'Unknown'}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default function AttackGlobe({ attacks = [] }) {
  const [showGlobe, setShowGlobe] = useState(false)

  return (
    <>
      <AttackMap2D attacks={attacks} onShowGlobe={() => setShowGlobe(true)} />
      {showGlobe && <GlobeModal attacks={attacks} onClose={() => setShowGlobe(false)} />}
    </>
  )
}
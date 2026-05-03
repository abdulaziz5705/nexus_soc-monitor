import { useEffect, useRef, useState } from 'react'

const W = 960
const H = 500

function project(lon, lat) {
  const x = (lon + 180) * (W / 360)
  const latR = (lat * Math.PI) / 180
  const mercN = Math.log(Math.tan(Math.PI / 4 + latR / 2))
  const y = H / 2 - (H * mercN) / (2 * Math.PI)
  return [x, y]
}

const SEV_COLOR = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#facc15',
  low: '#22c55e',
}

const DEFAULT_ATTACKS = [
  { ip: '192.168.31.44', country: 'Russia',      lat: 55.75, lng: 37.6,   severity: 'critical', type: 'SQL Injection'   },
  { ip: '10.44.21.99',  country: 'China',        lat: 39.9,  lng: 116.4,  severity: 'critical', type: 'DDoS Attack'     },
  { ip: '45.33.12.8',   country: 'North Korea',  lat: 39.0,  lng: 125.7,  severity: 'high',     type: 'Zero-Day Exploit'},
  { ip: '203.45.67.1',  country: 'Iran',         lat: 35.7,  lng: 51.4,   severity: 'high',     type: 'Brute Force'     },
  { ip: '91.23.44.77',  country: 'Brazil',       lat: -23.5, lng: -46.6,  severity: 'medium',   type: 'Port Scan'       },
  { ip: '87.122.3.44',  country: 'Germany',      lat: 52.5,  lng: 13.4,   severity: 'medium',   type: 'XSS Attack'      },
  { ip: '174.33.2.9',   country: 'USA',          lat: 37.8,  lng: -96.9,  severity: 'low',      type: 'Recon'           },
  { ip: '41.77.23.11',  country: 'Nigeria',      lat: 6.5,   lng: 3.4,    severity: 'high',     type: 'Phishing'        },
  { ip: '202.11.44.5',  country: 'India',        lat: 28.6,  lng: 77.2,   severity: 'medium',   type: 'MITM'            },
  { ip: '1.234.56.78',  country: 'South Korea',  lat: 37.5,  lng: 127.0,  severity: 'critical', type: 'APT'             },
  { ip: '185.44.22.3',  country: 'Ukraine',      lat: 50.4,  lng: 30.5,   severity: 'high',     type: 'Ransomware'      },
  { ip: '62.33.15.9',   country: 'Turkey',       lat: 39.9,  lng: 32.8,   severity: 'medium',   type: 'DDoS'            },
]

const TARGETS = [
  { lat: 40.7,  lng: -74.0  },
  { lat: 51.5,  lng: -0.1   },
  { lat: 35.7,  lng: 139.7  },
  { lat: 48.9,  lng: 2.3    },
  { lat: -33.9, lng: 151.2  },
]

// ─── Feed Row ────────────────────────────────────────────────────────────────
function FeedRow({ attack, timestamp }) {
  const color = SEV_COLOR[attack.severity] || '#22c55e'
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '5px 22px', borderBottom: '1px solid rgba(255,255,255,0.03)',
      animation: 'slideIn 0.4s ease',
    }}>
      <div style={{ width: 6, height: 6, borderRadius: '50%', background: color, flexShrink: 0 }} />
      <div style={{ fontSize: 11, color: '#94a3b8', fontFamily: 'monospace', width: 120 }}>{attack.ip}</div>
      <div style={{ fontSize: 11, color: '#64748b', width: 90 }}>{attack.country}</div>
      <div style={{ fontSize: 10, color: '#475569', flex: 1 }}>{attack.type}</div>
      <div style={{ fontSize: 10, color: '#334155' }}>{timestamp}</div>
    </div>
  )
}

// ─── SVG Map ─────────────────────────────────────────────────────────────────
function MapSVG({ attacks, countriesPaths, visible }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', display: 'block' }}>
      <defs>
        <filter id="glow-red">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="glow-org">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <radialGradient id="bg-grad" cx="50%" cy="50%" r="70%">
          <stop offset="0%"   stopColor="#0d1629" />
          <stop offset="100%" stopColor="#070c18" />
        </radialGradient>
      </defs>

      <rect width={W} height={H} fill="url(#bg-grad)" />

      {/* Countries */}
      <g>
        {countriesPaths.map((d, i) => (
          <path key={i} d={d} fill="#112240" stroke="#0b1a30" strokeWidth={0.4} />
        ))}
      </g>

      {/* Arc lines */}
      {attacks.map((atk, i) => {
        if (!visible[i]) return null
        const [ax, ay] = project(atk.lng, atk.lat)
        const target = TARGETS[i % TARGETS.length]
        const [tx, ty] = project(target.lng, target.lat)
        const mx = (ax + tx) / 2
        const my = Math.min(ay, ty) - 60 - (i * 7) % 30
        const d = `M${ax},${ay} Q${mx},${my} ${tx},${ty}`
        const color = SEV_COLOR[atk.severity] || '#22c55e'
        const dur = (3 + (i % 3) * 0.7).toFixed(1) + 's'
        const len = 300
        return (
          <path key={`arc-${i}`} d={d} fill="none" stroke={color}
            strokeWidth={0.8} opacity={0.35}
            strokeDasharray={len} strokeDashoffset={len}>
            <animate attributeName="stroke-dashoffset"
              from={len} to={-len} dur={dur} repeatCount="indefinite" />
          </path>
        )
      })}

      {/* Target rings */}
      {TARGETS.map((t, i) => {
        const [tx, ty] = project(t.lng, t.lat)
        return (
          <g key={`tgt-${i}`} transform={`translate(${tx},${ty})`}>
            {[4, 7, 10].map(r => (
              <circle key={r} r={r} fill="none" stroke="#38bdf8"
                strokeWidth={0.6} opacity={(0.5 - r * 0.025).toFixed(2)} />
            ))}
            <circle r={2.5} fill="#38bdf8" />
          </g>
        )
      })}

      {/* Attack markers */}
      {attacks.map((atk, i) => {
        const [ax, ay] = project(atk.lng, atk.lat)
        const color = SEV_COLOR[atk.severity] || '#22c55e'
        const filter = atk.severity === 'critical' ? 'url(#glow-red)'
          : atk.severity === 'high' ? 'url(#glow-org)' : undefined
        const dur = (1.5 + (i % 4) * 0.3).toFixed(1) + 's'
        return (
          <g key={`mkr-${i}`} transform={`translate(${ax},${ay})`}
            style={{ opacity: visible[i] ? 1 : 0, transition: 'opacity 0.6s' }}>
            <circle r={12} fill="none" stroke={color} strokeWidth={0.5} opacity={0.3}>
              <animate attributeName="r" values="6;16;6" dur={dur} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.4;0;0.4" dur={dur} repeatCount="indefinite" />
            </circle>
            <circle r={4} fill={color} stroke="#0a0f1e" strokeWidth={1} filter={filter} />
            <text x={7} y={-7} fill="#94a3b8" fontSize={9}
              style={{ fontFamily: 'system-ui', pointerEvents: 'none' }}>
              {atk.country}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function AttackMap({ attacks = DEFAULT_ATTACKS }) {
  const [countriesPaths, setCountriesPaths] = useState([])
  const [visible, setVisible] = useState(attacks.map(() => false))
  const [feed, setFeed] = useState([])
  const [updTime, setUpdTime] = useState('just now')
  const feedIdxRef = useRef(0)

  // Load world map
  useEffect(() => {
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(r => r.json())
      .then(world => {
        // topojson must be loaded — add to your project: npm i topojson-client
        // or load via CDN in index.html: <script src="https://cdn.jsdelivr.net/npm/topojson-client@3/dist/topojson-client.min.js"></script>
        const topo = window.topojson
        if (!topo) return
        const countries = topo.feature(world, world.objects.countries)
        const paths = []
        countries.features.forEach(f => {
          const polys = f.geometry.type === 'Polygon'
            ? [f.geometry.coordinates]
            : f.geometry.coordinates
          let d = ''
          polys.forEach(poly => {
            poly.forEach(ring => {
              ring.forEach((pt, i) => {
                const [x, y] = project(pt[0], pt[1])
                d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1)
              })
              d += 'Z'
            })
          })
          paths.push(d)
        })
        setCountriesPaths(paths)
      })
      .catch(() => {})
  }, [])

  // Stagger marker reveal
  useEffect(() => {
    attacks.forEach((_, i) => {
      setTimeout(() => {
        setVisible(prev => {
          const next = [...prev]
          next[i] = true
          return next
        })
      }, i * 200 + 300)
    })
  }, [attacks])

  // Live feed
  useEffect(() => {
    const addRow = () => {
      const atk = attacks[feedIdxRef.current % attacks.length]
      feedIdxRef.current++
      const now = new Date()
      const ts = [now.getHours(), now.getMinutes(), now.getSeconds()]
        .map(n => String(n).padStart(2, '0')).join(':')
      setUpdTime(ts)
      setFeed(prev => [{ atk, ts, id: Date.now() }, ...prev].slice(0, 6))
    }
    const timeouts = attacks.map((_, i) => setTimeout(addRow, i * 300 + 800))
    const interval = setInterval(addRow, 2200)
    return () => {
      timeouts.forEach(clearTimeout)
      clearInterval(interval)
    }
  }, [attacks])

  const counts = attacks.reduce(
    (acc, a) => { if (acc[a.severity] !== undefined) acc[a.severity]++; return acc },
    { critical: 0, high: 0, medium: 0 }
  )

  return (
    <>
      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-8px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.3; }
        }
      `}</style>

      <div style={{
        background: '#0a0f1e', borderRadius: 16, overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.07)', fontFamily: 'system-ui, sans-serif',
      }}>
        {/* Header */}
        <div style={{
          padding: '18px 22px 14px', borderBottom: '1px solid rgba(255,255,255,0.06)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
        }}>
          <div>
            <h2 style={{ fontSize: 13, fontWeight: 500, color: '#f1f5f9', letterSpacing: '0.04em', textTransform: 'uppercase', margin: 0 }}>
              Real-time Attack Map
            </h2>
            <p style={{ fontSize: 11, color: '#475569', marginTop: 3 }}>
              Live global threat intelligence — {updTime}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {[
              { label: 'Critical', val: counts.critical, color: '#ef4444' },
              { label: 'High',     val: counts.high,     color: '#f97316' },
              { label: 'Medium',   val: counts.medium,   color: '#facc15' },
              { label: 'Total',    val: attacks.length,  color: '#22c55e' },
            ].map(({ label, val, color }) => (
              <div key={label} style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 8, padding: '6px 12px', textAlign: 'center',
              }}>
                <div style={{ fontSize: 15, fontWeight: 500, color }}>{val}</div>
                <div style={{ fontSize: 10, color: '#475569', marginTop: 1 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Map */}
        <MapSVG attacks={attacks} countriesPaths={countriesPaths} visible={visible} />

        {/* Legend */}
        <div style={{ display: 'flex', gap: 14, padding: '10px 22px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          {Object.entries(SEV_COLOR).map(([label, color]) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#64748b' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
              {label.charAt(0).toUpperCase() + label.slice(1)}
            </div>
          ))}
        </div>

        {/* Live Feed */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{
            padding: '8px 22px 4px', fontSize: 10, color: '#475569',
            textTransform: 'uppercase', letterSpacing: '0.06em',
            display: 'flex', justifyContent: 'space-between',
          }}>
            <span>Live feed</span>
            <span style={{ color: '#ef4444', animation: 'blink 1.2s infinite' }}>● LIVE</span>
          </div>
          <div style={{ maxHeight: 130, overflow: 'hidden' }}>
            {feed.map(({ atk, ts, id }) => (
              <FeedRow key={id} attack={atk} timestamp={ts} />
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
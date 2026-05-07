import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import MapResizeFix from "../components/MapResizeFix";
import { routeService } from '../services';
import '../styles/map.css';

// ─── Leaflet icon fix ────────────────────────────────────────────────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png'
});

const createCustomIcon = (color) =>
  L.icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" width="25" height="40">
        <path fill="${color}" d="M12.5 0C5.6 0 0 5.6 0 12.5 0 22.5 12.5 40 12.5 40s12.5-17.5 12.5-27.5C25 5.6 19.4 0 12.5 0z"/>
        <circle cx="12.5" cy="12.5" r="5" fill="white"/>
      </svg>
    `)}`,
    iconSize: [25, 40],
    iconAnchor: [12, 40]
  });

const originIcon      = createCustomIcon('#e74c3c');
const destinationIcon = createCustomIcon('#3498db');
const otherIcon       = createCustomIcon('#95a5a6');

// ─── Transport badge ─────────────────────────────────────────────────────────
const TRANSPORT_TYPES = {
  1: { label: 'Bus',    color: '#b45309', bg: '#fef3c7', border: '#fcd34d' },
  2: { label: 'BRT',   color: '#065f46', bg: '#d1fae5', border: '#6ee7b7' },
  3: { label: 'Kereta',color: '#3730a3', bg: '#e0e7ff', border: '#a5b4fc' },
};

const TypeBadge = ({ typeId }) => {
  const t = TRANSPORT_TYPES[typeId] || { label: '-', color: '#374151', bg: '#f3f4f6', border: '#d1d5db' };
  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 9px',
      borderRadius: 20,
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '0.04em',
      color: t.color,
      background: t.bg,
      border: `1px solid ${t.border}`,
      whiteSpace: 'nowrap',
    }}>
      {t.label}
    </span>
  );
};

// ─── Component ───────────────────────────────────────────────────────────────
export default function Map() {
  const [stops, setStops]                           = useState([]);
  const [routes, setRoutes]                         = useState([]);
  const [selectedType, setSelectedType]             = useState(null);
  const [selectedOriginId, setSelectedOriginId]     = useState(null);
  const [selectedRouteId, setSelectedRouteId]       = useState(null);
  const [filteredStops, setFilteredStops]           = useState([]);
  const [filteredRoutes, setFilteredRoutes]         = useState([]);
  const [polylines, setPolylines]                   = useState([]);
  const [destinationStopIds, setDestinationStopIds] = useState(new Set());

  const safeNumber = (v) => Number.isFinite(Number(v)) ? Number(v) : null;
  const formatRouteName = (name = '') => name.replace(/\s+/g, ' ').replace(' - ', ' → ');

  // ── 1. Load data ──────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      const { data: s } = await routeService.getAllStops();
      const { data: r } = await routeService.getAllRoutes(200);
      setStops(s.data || []);
      setRoutes(r.data || []);
    })();
  }, []);

  // ── 2. Filter dropdown halte berdasarkan transport type ───────────────────
  useEffect(() => {
    if (!routes.length) return;

    if (!selectedType) {
      const originIds = new Set(routes.map((r) => Number(r.origin_stop_id)));
      setFilteredStops(stops.filter((s) => originIds.has(Number(s.id))));
    } else {
      const originIds = new Set(
        routes
          .filter((r) => Number(r.transport_type_id) === Number(selectedType))
          .map((r) => Number(r.origin_stop_id))
      );
      setFilteredStops(stops.filter((s) => originIds.has(Number(s.id))));
    }

    // Reset pilihan halte jika sudah tidak valid
    if (selectedOriginId) {
      const originIds = selectedType
        ? routes
            .filter((r) => Number(r.transport_type_id) === Number(selectedType))
            .map((r) => Number(r.origin_stop_id))
        : routes.map((r) => Number(r.origin_stop_id));

      if (!originIds.includes(Number(selectedOriginId))) {
        setSelectedOriginId(null);
      }
    }
  }, [selectedType, routes, stops]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── 3. Filter rute + build polylines ─────────────────────────────────────
  useEffect(() => {
    if (!selectedOriginId) {
      setFilteredRoutes([]);
      setPolylines([]);
      setDestinationStopIds(new Set());
      return;
    }

    let filtered = routes.filter(
      (r) => Number(r.origin_stop_id) === Number(selectedOriginId)
    );
    if (selectedType) {
      filtered = filtered.filter(
        (r) => Number(r.transport_type_id) === Number(selectedType)
      );
    }
    setFilteredRoutes(filtered);

    const destIds = new Set(filtered.map((r) => Number(r.destination_stop_id)));
    setDestinationStopIds(destIds);

    const origin = stops.find((s) => s.id === selectedOriginId);
    if (!origin) return;
    const oLat = safeNumber(origin.latitude);
    const oLng = safeNumber(origin.longitude);
    if (!oLat || !oLng) return;

    (async () => {
      const result = await Promise.all(
        filtered.map(async (r) => {
          const d = stops.find((s) => s.id === r.destination_stop_id);
          if (!d) return null;

          const dLat = safeNumber(d.latitude);
          const dLng = safeNumber(d.longitude);
          if (!dLat || !dLng) return null;

          let coords = [];

          if (Number(r.transport_type_id) === 3) {
            // Kereta → garis lurus origin ke destination
            coords = [
              [oLat, oLng],
              [dLat, dLng],
            ];
          } else {
            // Bus / BRT → OSRM routing
            const res = await fetch(
              `https://router.project-osrm.org/route/v1/driving/${oLng},${oLat};${dLng},${dLat}?overview=full&geometries=geojson`
            ).then((resp) => resp.json()).catch(() => null);

            coords = res?.routes?.[0]?.geometry?.coordinates?.map((c) => [c[1], c[0]]);
            if (!coords) return null;
          }

          return {
            routeId: r.id,
            positions: coords,
            color: Number(r.transport_type_id) === 3 ? '#4d63d1' : '#3b82f6',
          };
        })
      );
      setPolylines(result.filter(Boolean));
    })();
  }, [selectedOriginId, selectedType, routes, stops]); // eslint-disable-line react-hooks/exhaustive-deps

  const CENTER = [-6.9, 107.6];

  // ── Derived: stops & polylines yang ditampilkan di peta ──────────────────
  const selectedRoute = selectedRouteId
    ? filteredRoutes.find((r) => r.id === selectedRouteId)
    : null;

  const activeDestId = selectedRoute ? Number(selectedRoute.destination_stop_id) : null;

  const mapStops = (() => {
    if (!selectedOriginId) return filteredStops;
    const origin = Number(selectedOriginId);

    if (selectedRouteId) {
      const r = filteredRoutes.find((r) => r.id === selectedRouteId);
      if (!r) return [];
      return stops.filter(
        (s) => Number(s.id) === origin || Number(s.id) === Number(r.destination_stop_id)
      );
    }

    const destIds = new Set(filteredRoutes.map((r) => Number(r.destination_stop_id)));
    return stops.filter((s) => Number(s.id) === origin || destIds.has(Number(s.id)));
  })();

  const visiblePolylines = selectedRouteId
    ? polylines.filter((p) => p.routeId === selectedRouteId)
    : polylines;

  // ── Styles ────────────────────────────────────────────────────────────────
  const S = {
    page: {
      fontFamily: "'Inter', 'Segoe UI', sans-serif",
      background: '#f1f5f9',
      minHeight: '100vh',
      padding: '28px 32px 48px',
      color: '#1e293b',
    },
    heading: {
      fontSize: 20,
      fontWeight: 700,
      color: '#0f172a',
      marginBottom: 20,
      marginTop: 0,
      letterSpacing: '-0.01em',
    },
    filterRow: {
      display: 'flex',
      gap: 12,
      marginBottom: 16,
      flexWrap: 'wrap',
    },
    filterGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: 5,
      flex: '1 1 200px',
    },
    filterLabel: {
      fontSize: 11,
      fontWeight: 600,
      color: '#64748b',
      letterSpacing: '0.05em',
      textTransform: 'uppercase',
    },
    select: {
      background: '#ffffff',
      border: '1.5px solid #e2e8f0',
      borderRadius: 8,
      color: '#374151',
      padding: '8px 32px 8px 12px',
      fontSize: 13,
      fontFamily: 'inherit',
      cursor: 'pointer',
      outline: 'none',
      width: '100%',
      appearance: 'none',
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2394a3b8' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
      backgroundRepeat: 'no-repeat',
      backgroundPosition: 'right 10px center',
      boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
    },
    legend: {
      display: 'flex',
      gap: 16,
      marginBottom: 14,
      flexWrap: 'wrap',
    },
    legendItem: {
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      fontSize: 12,
      color: '#64748b',
    },
    legendDot: (color) => ({
      width: 10,
      height: 10,
      borderRadius: '50%',
      background: color,
      flexShrink: 0,
    }),
    body: {
      display: 'flex',
      gap: 16,
      alignItems: 'flex-start',
    },
    mapWrap: {
      flex: '1 1 0',
      borderRadius: 12,
      overflow: 'hidden',
      border: '1.5px solid #e2e8f0',
      boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
      height: 500,
    },
    tableCard: {
      flex: '1 1 0',
      background: '#ffffff',
      borderRadius: 12,
      border: '1.5px solid #e2e8f0',
      overflow: 'hidden',
      height: 500,
      display: 'flex',
      flexDirection: 'column',
      boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
    },
    tableHead: {
      padding: '14px 18px',
      borderBottom: '1.5px solid #f1f5f9',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexShrink: 0,
    },
    tableTitle: {
      fontSize: 14,
      fontWeight: 700,
      color: '#0f172a',
      margin: 0,
    },
    tableCount: {
      fontSize: 11,
      background: '#f8fafc',
      border: '1px solid #e2e8f0',
      borderRadius: 20,
      padding: '2px 10px',
      color: '#64748b',
      fontWeight: 600,
    },
    tableScroll: {
      overflowY: 'auto',
      flex: 1,
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      fontSize: 13,
    },
    th: {
      padding: '9px 16px',
      textAlign: 'left',
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '0.06em',
      textTransform: 'uppercase',
      color: '#94a3b8',
      background: '#f8fafc',
      position: 'sticky',
      top: 0,
      zIndex: 1,
      borderBottom: '1.5px solid #e2e8f0',
      whiteSpace: 'nowrap',
    },
    td: {
      padding: '10px 16px',
      borderBottom: '1px solid #f8fafc',
      verticalAlign: 'middle',
      color: '#374151',
    },
    emptyState: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      gap: 10,
      padding: 32,
    },
    emptyIcon: { fontSize: 36 },
    emptyText: { fontSize: 13, color: '#94a3b8', textAlign: 'center', lineHeight: 1.6, margin: 0 },
  };

  return (
    <>
      <style>{`
        .map-select:focus { border-color: #3b82f6 !important; box-shadow: 0 0 0 3px rgba(59,130,246,0.1) !important; }
        .route-row:hover td { background: #f8fafc !important; }
        .route-row-active td { background: #eff6ff !important; }
        .route-row td { transition: background 0.1s; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #f8fafc; }
        ::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 3px; }
      `}</style>

      <div style={S.page}>
        <h2 style={S.heading}>Map Transport</h2>

        {/* Filters */}
        <div style={S.filterRow}>
          <div style={S.filterGroup}>
            <span style={S.filterLabel}>Jenis Transportasi</span>
            <select
              className="map-select"
              style={S.select}
              onChange={(e) => {
                setSelectedType(Number(e.target.value) || null);
                setSelectedOriginId(null);
                setSelectedRouteId(null);
              }}
            >
              <option value="">All Type</option>
              <option value={1}>Bus</option>
              <option value={2}>BRT</option>
              <option value={3}>Kereta</option>
            </select>
          </div>

          <div style={S.filterGroup}>
            <span style={S.filterLabel}>Halte Keberangkatan</span>
            <select
              className="map-select"
              style={S.select}
              value={selectedOriginId ?? ''}
              onChange={(e) => {
                setSelectedOriginId(e.target.value ? Number(e.target.value) : null);
                setSelectedRouteId(null);
              }}
            >
              <option value="">Pilih Halte</option>
              {filteredStops.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Legend */}
        <div style={S.legend}>
          <div style={S.legendItem}>
            <span style={S.legendDot('#e74c3c')} />
            Halte Asal
          </div>
          <div style={S.legendItem}>
            <span style={S.legendDot('#3498db')} />
            Halte Tujuan
          </div>
          <div style={S.legendItem}>
            <span style={S.legendDot('#95a5a6')} />
            Halte Lain
          </div>
        </div>

        {/* Map + Table */}
        <div style={S.body}>
          {/* Map */}
          <div style={S.mapWrap}>
            <MapContainer center={CENTER} zoom={10} style={{ height: '100%', width: '100%' }}>
              <MapResizeFix />
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

              {mapStops.map((s) => {
                const lat = safeNumber(s.latitude);
                const lng = safeNumber(s.longitude);
                if (!lat || !lng) return null;

                const id = Number(s.id);
                let icon = otherIcon;
                if (id === Number(selectedOriginId)) icon = originIcon;
                else if (activeDestId ? id === activeDestId : destinationStopIds.has(id)) icon = destinationIcon;

                return (
                  <Marker key={s.id} position={[lat, lng]} icon={icon}>
                    <Popup>
                      <strong>{s.name}</strong>
                      {id === Number(selectedOriginId) && (
                        <div style={{ color: '#e74c3c', fontSize: 11, marginTop: 2 }}>📍 Halte Asal</div>
                      )}
                      {destinationStopIds.has(id) && id !== Number(selectedOriginId) && (
                        <div style={{ color: '#3498db', fontSize: 11, marginTop: 2 }}>🏁 Halte Tujuan</div>
                      )}
                    </Popup>
                  </Marker>
                );
              })}

              {/* Semua rute (biru) saat belum pilih rute spesifik */}
              {!selectedRouteId && polylines.map((p) => (
                <Polyline
                  key={p.routeId}
                  positions={p.positions}
                  color={p.color}
                  weight={4}
                  opacity={0.75}
                />
              ))}

              {/* Hanya rute terpilih (merah) */}
              {selectedRouteId && visiblePolylines.map((p) => (
                <Polyline
                  key={p.routeId}
                  positions={p.positions}
                  color='#185b76'
                  weight={5}
                  opacity={1}
                />
              ))}
            </MapContainer>
          </div>

          {/* Table */}
          <div style={S.tableCard}>
            <div style={S.tableHead}>
              <p style={S.tableTitle}>Daftar Rute</p>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                {selectedRouteId && (
                  <button
                    onClick={() => setSelectedRouteId(null)}
                    style={{
                      fontSize: 11,
                      padding: '2px 10px',
                      borderRadius: 20,
                      border: '1px solid #fca5a5',
                      background: '#fff1f2',
                      color: '#dc2626',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontFamily: 'inherit',
                    }}
                  >
                    ✕ Reset
                  </button>
                )}
                <span style={S.tableCount}>{filteredRoutes.length} rute</span>
              </div>
            </div>

            <div style={S.tableScroll}>
              {filteredRoutes.length === 0 ? (
                <div style={S.emptyState}>
                  <span style={S.emptyIcon}>🗺️</span>
                  <p style={S.emptyText}>
                    {selectedOriginId
                      ? 'Tidak ada rute dari halte ini.'
                      : 'Pilih halte keberangkatan untuk melihat daftar rute.'}
                  </p>
                </div>
              ) : (
                <table style={S.table}>
                  <thead>
                    <tr>
                      <th style={S.th}>Nama</th>
                      <th style={S.th}>Rute</th>
                      <th style={{ ...S.th, textAlign: 'right' }}>Jarak</th>
                      <th style={{ ...S.th, textAlign: 'right' }}>Durasi</th>
                      <th style={{ ...S.th, textAlign: 'center' }}>Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRoutes.map((r) => {
                      const o = stops.find((s) => s.id === r.origin_stop_id);
                      const d = stops.find((s) => s.id === r.destination_stop_id);
                      const isActive = selectedRouteId === r.id;

                      return (
                        <tr
                          key={r.id}
                          className={`route-row${isActive ? ' route-row-active' : ''}`}
                          onClick={() => setSelectedRouteId(r.id)}
                          style={{ cursor: 'pointer' }}
                        >
                          <td style={{
                            ...S.td,
                            fontWeight: 600,
                            color: isActive ? '#2563eb' : '#0f172a',
                            maxWidth: 130,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}>
                            {formatRouteName(r.name)}
                          </td>
                          <td style={{
                            ...S.td,
                            fontSize: 12,
                            color: '#64748b',
                            maxWidth: 140,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}>
                            <span style={{ color: '#e74c3c', fontWeight: 600 }}>{o?.name}</span>
                            <span style={{ color: '#cbd5e1', margin: '0 4px' }}>→</span>
                            <span style={{ color: '#3498db', fontWeight: 600 }}>{d?.name}</span>
                          </td>
                          <td style={{ ...S.td, textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: '#64748b' }}>
                            {r.distance ? `${r.distance} km` : '—'}
                          </td>
                          <td style={{ ...S.td, textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: '#64748b' }}>
                            {r.estimated_duration ? `${r.estimated_duration} min` : '—'}
                          </td>
                          <td style={{ ...S.td, textAlign: 'center' }}>
                            <TypeBadge typeId={r.transport_type_id} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
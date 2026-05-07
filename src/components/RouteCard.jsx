import { useState } from 'react';
import { bookmarkService } from '../services';

/* ─── Reusable Confirmation Modal ─────────────────────────────────────────── */
function ConfirmModal({ open, icon, iconColor, title, message, confirmLabel, confirmColor, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <>
      <style>{`
        @keyframes modalIn {
          from { opacity: 0; transform: translateY(-8px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)   scale(1);    }
        }
        @keyframes backdropIn { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
      {/* Backdrop */}
      <div
        onClick={onCancel}
        style={{
          position: 'fixed', inset: 0, zIndex: 9998,
          background: 'rgba(15,23,42,0.45)',
          backdropFilter: 'blur(2px)',
          animation: 'backdropIn 0.15s ease',
        }}
      />
      {/* Dialog */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16, pointerEvents: 'none',
      }}>
        <div style={{
          pointerEvents: 'auto',
          background: '#fff',
          borderRadius: 14,
          border: '0.5px solid #e2e8f0',
          boxShadow: '0 20px 60px rgba(15,23,42,0.18), 0 4px 16px rgba(15,23,42,0.08)',
          width: '100%', maxWidth: 380,
          padding: '28px 28px 24px',
          animation: 'modalIn 0.18s cubic-bezier(.34,1.56,.64,1)',
          fontFamily: "'Inter','Segoe UI',sans-serif",
        }}>
          {/* Icon */}
          <div style={{
            width: 48, height: 48, borderRadius: 12,
            background: iconColor + '15',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 16,
          }}>
            <i className={`ti ${icon}`} style={{ fontSize: 22, color: iconColor }} aria-hidden="true" />
          </div>

          {/* Text */}
          <p style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 700, color: '#0f172a' }}>{title}</p>
          <p style={{ margin: '0 0 24px', fontSize: 14, color: '#64748b', lineHeight: 1.55 }}>{message}</p>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button
              onClick={onCancel}
              style={{
                padding: '9px 20px', borderRadius: 8,
                border: '0.5px solid #e2e8f0', background: '#f8fafc',
                fontSize: 14, fontWeight: 500, color: '#475569',
                cursor: 'pointer', fontFamily: 'inherit',
              }}
            >
              Batal
            </button>
            <button
              onClick={onConfirm}
              style={{
                padding: '9px 20px', borderRadius: 8,
                border: 'none', background: confirmColor,
                fontSize: 14, fontWeight: 600, color: '#fff',
                cursor: 'pointer', fontFamily: 'inherit',
              }}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ─── RouteCard ────────────────────────────────────────────────────────────── */
export default function RouteCard({ route, onBookmark }) {
  const [showModal, setShowModal] = useState(false);

  const handleBookmarkRequest = () => setShowModal(true);

  const confirmBookmark = async () => {
    setShowModal(false);
    try {
      await bookmarkService.addBookmark(route.id, '');
      if (onBookmark) onBookmark(route.id);
      alert('Rute berhasil disimpan');
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan rute');
    }
  };

  const price    = route.price ?? route.route_price ?? route?.data?.price ?? null;
  const capacity = route.capacity ?? route.route_capacity ?? route?.data?.capacity ?? null;

  return (
    <>
      <style>{`
        @import url('https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.x/tabler-icons.min.css');
      `}</style>

      {/* Confirmation Modal */}
      <ConfirmModal
        open={showModal}
        icon="ti-bookmark"
        iconColor="#1D9E75"
        title="Simpan rute ini?"
        message={`Rute "${route.name}" dari ${route.origin_name} ke ${route.destination_name} akan disimpan ke bookmark Anda.`}
        confirmLabel="Ya, simpan"
        confirmColor="#1D9E75"
        onConfirm={confirmBookmark}
        onCancel={() => setShowModal(false)}
      />

      <div style={S.card}>
        {/* Header */}
        <div style={S.top}>
          <div>
            <h3 style={S.title}>{route.name}</h3>
            <div style={S.badges}>
              <span style={S.badgeType}>
                <i className="ti ti-bus" style={{ fontSize: 12 }} aria-hidden="true" />
                {route.transport_type}
              </span>
            </div>
          </div>
          <button style={S.btnSave} onClick={handleBookmarkRequest}>
            <i className="ti ti-bookmark" style={{ fontSize: 15 }} aria-hidden="true" />
            Simpan
          </button>
        </div>

        {/* Stats grid 2 kolom */}
        <div style={S.grid}>
          {[
            { icon: 'ti-ruler',  label: 'Jarak',     value: `${route.distance} km` },
            { icon: 'ti-clock',  label: 'Durasi',    value: `${route.estimated_duration} menit` },
            { icon: 'ti-coin',   label: 'Harga',     value: price != null ? `Rp ${Number(price).toLocaleString('id-ID')}` : '—', highlight: true },
            { icon: 'ti-users',  label: 'Kapasitas', value: capacity != null ? `${capacity} orang` : '—' },
          ].map(({ icon, label, value, highlight }, i) => (
            <div key={label} style={{
              ...S.stat,
              borderRight: i % 2 === 0 ? '0.5px solid #f1f5f9' : 'none',
              borderBottom: i < 2 ? '0.5px solid #f1f5f9' : 'none',
            }}>
              <div style={S.statLabel}>
                <i className={`ti ${icon}`} style={{ fontSize: 13 }} aria-hidden="true" />
                {label}
              </div>
              <div style={{ ...S.statValue, color: highlight ? '#185FA5' : '#0f172a' }}>
                {value}
              </div>
            </div>
          ))}
        </div>

        {/* Footer rute */}
        <div style={S.footer}>
          <div style={S.originDest}>
            <i className="ti ti-map-pin" style={{ fontSize: 14, color: '#1D9E75' }} aria-hidden="true" />
            <strong style={S.stopName}>{route.origin_name}</strong>
            <i className="ti ti-arrow-narrow-right" style={{ fontSize: 14, color: '#94a3b8' }} aria-hidden="true" />
            <i className="ti ti-map-pin" style={{ fontSize: 14, color: '#E24B4A' }} aria-hidden="true" />
            <strong style={S.stopName}>{route.destination_name}</strong>
          </div>
        </div>

        {route.map_image_url && (
          <img src={route.map_image_url} alt={route.name} style={S.mapImg} />
        )}
      </div>
    </>
  );
}

const S = {
  card: {
    fontFamily: "'Inter','Segoe UI',sans-serif",
    background: '#fff',
    borderRadius: 12,
    border: '0.5px solid #e2e8f0',
    overflow: 'hidden',
    width: '100%',
  },
  top: {
    padding: '20px 24px 18px',
    borderBottom: '0.5px solid #f1f5f9',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 600,
    color: '#0f172a',
    margin: '0 0 8px',
  },
  badges: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  badgeType: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    fontSize: 12,
    fontWeight: 500,
    padding: '3px 10px',
    borderRadius: 20,
    background: '#E6F1FB',
    color: '#185FA5',
    border: '0.5px solid #B5D4F4',
  },
  btnSave: {
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    background: '#f8fafc',
    border: '0.5px solid #e2e8f0',
    borderRadius: 8,
    padding: '9px 16px',
    fontSize: 13,
    fontWeight: 500,
    fontFamily: 'inherit',
    cursor: 'pointer',
    color: '#475569',
    whiteSpace: 'nowrap',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
  },
  stat: {
    padding: '16px 24px',
  },
  statLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 5,
    fontSize: 11,
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: '#94a3b8',
    marginBottom: 6,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 500,
  },
  footer: {
    padding: '13px 24px',
    background: '#f8fafc',
    borderTop: '0.5px solid #f1f5f9',
  },
  originDest: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 13,
    color: '#475569',
    flexWrap: 'wrap',
  },
  stopName: {
    color: '#0f172a',
    fontWeight: 500,
  },
  mapImg: {
    display: 'block',
    width: '100%',
  },
};
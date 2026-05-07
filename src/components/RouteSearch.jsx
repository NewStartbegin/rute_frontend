import { useState, useEffect } from 'react';
import { routeService } from '../services';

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

/* ─── RouteSearch ──────────────────────────────────────────────────────────── */
export default function RouteSearch({ onRoutesFound }) {
  const [stops, setStops]               = useState([]);
  const [originStopId, setOriginStopId] = useState('');
  const [destinationStopId, setDestinationStopId] = useState('');
  const [loading, setLoading]           = useState(false);
  const [loadingStops, setLoadingStops] = useState(true);
  const [error, setError]               = useState('');

  // Modal state
  const [modal, setModal] = useState(null); // { type: 'swap' | 'search' }

  useEffect(() => {
    routeService.getAllStops()
      .then(res => setStops(res.data?.data || []))
      .catch(() => setError('Gagal memuat data halte'))
      .finally(() => setLoadingStops(false));
  }, []);

  /* ── Swap ── */
  const handleSwapRequest = () => {
    if (!originStopId && !destinationStopId) return;
    setModal({ type: 'swap' });
  };

  const confirmSwap = () => {
    setOriginStopId(destinationStopId);
    setDestinationStopId(originStopId);
    setModal(null);
  };

  /* ── Search ── */
  const handleSearchRequest = (e) => {
    e.preventDefault();
    if (!originStopId || !destinationStopId) return setError('Pilih halte asal dan tujuan terlebih dahulu');
    if (originStopId === destinationStopId) return setError('Halte asal dan tujuan tidak boleh sama');
    setModal({ type: 'search' });
  };

  const confirmSearch = async () => {
    setModal(null);
    setLoading(true);
    setError('');
    try {
      const res = await routeService.searchRoutes(originStopId, destinationStopId);
      onRoutesFound(res.data?.data || res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mencari rute. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const originStop = stops.find(s => String(s.id) === String(originStopId));
  const destStop   = stops.find(s => String(s.id) === String(destinationStopId));
  const disabled   = loading || loadingStops || !originStopId || !destinationStopId;

  /* ── Modal config per type ── */
  const modalConfig = {
    swap: {
      icon: 'ti-arrows-sort',
      iconColor: '#8b5cf6',
      title: 'Tukar halte?',
      message: `Halte asal dan tujuan akan ditukar. "${originStop?.name || '—'}" menjadi tujuan dan "${destStop?.name || '—'}" menjadi asal.`,
      confirmLabel: 'Ya, tukar',
      confirmColor: '#8b5cf6',
      onConfirm: confirmSwap,
    },
    search: {
      icon: 'ti-search',
      iconColor: '#0f172a',
      title: 'Cari rute ini?',
      message: `Mencari rute dari "${originStop?.name}" ke "${destStop?.name}".`,
      confirmLabel: 'Cari sekarang',
      confirmColor: '#0f172a',
      onConfirm: confirmSearch,
    },
  };

  const activeModal = modal ? modalConfig[modal.type] : null;

  return (
    <>
      <style>{`
        @import url('https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.x/tabler-icons.min.css');
        .rs-select:focus { border-color: #94a3b8; }
        .rs-swap-btn:hover { background: #f1f5f9; }
        .rs-submit:hover:not(:disabled) { opacity: 0.85; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .rs-spinner { animation: spin 0.75s linear infinite; }
      `}</style>

      {/* Confirmation Modal */}
      {activeModal && (
        <ConfirmModal
          open={true}
          {...activeModal}
          onCancel={() => setModal(null)}
        />
      )}

      <div style={S.card}>
        {/* Header */}
        <div style={S.top}>
          <div>
            <p style={S.title}>Cari rute transportasi</p>
            <p style={S.sub}>Pilih halte asal dan tujuan untuk menemukan rute terbaik</p>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={S.errorBox}>
            <i className="ti ti-alert-circle" style={{ fontSize: 15, flexShrink: 0 }} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSearchRequest}>
          <div style={S.body}>
            <div style={S.row}>
              {/* Halte Asal */}
              <div style={S.field}>
                <label style={S.label}>
                  <span style={{ ...S.dot, background: '#1D9E75' }} />
                  Halte asal
                </label>
                <div style={S.selectWrap}>
                  <select
                    className="rs-select"
                    value={originStopId}
                    onChange={e => { setOriginStopId(e.target.value); setError(''); }}
                    disabled={loadingStops}
                    style={S.select}
                    required
                  >
                    <option value="">{loadingStops ? 'Memuat...' : '— Pilih halte asal —'}</option>
                    {stops.map(s => <option key={s.id} value={s.id}>{s.name} · {s.city}</option>)}
                  </select>
                  <i className="ti ti-chevron-down" style={S.chevron} aria-hidden="true" />
                </div>
                {originStop && <div style={S.info}>{originStop.name}, {originStop.city}</div>}
              </div>

              {/* Swap */}
              <div style={S.swapCol}>
                <button
                  type="button"
                  className="rs-swap-btn"
                  onClick={handleSwapRequest}
                  style={S.swapBtn}
                  title="Tukar asal dan tujuan"
                >
                  <i className="ti ti-arrows-sort" style={{ fontSize: 15 }} aria-hidden="true" />
                </button>
              </div>

              {/* Halte Tujuan */}
              <div style={S.field}>
                <label style={S.label}>
                  <span style={{ ...S.dot, background: '#E24B4A' }} />
                  Halte tujuan
                </label>
                <div style={S.selectWrap}>
                  <select
                    className="rs-select"
                    value={destinationStopId}
                    onChange={e => { setDestinationStopId(e.target.value); setError(''); }}
                    disabled={loadingStops}
                    style={S.select}
                    required
                  >
                    <option value="">{loadingStops ? 'Memuat...' : '— Pilih halte tujuan —'}</option>
                    {stops.map(s => <option key={s.id} value={s.id}>{s.name} · {s.city}</option>)}
                  </select>
                  <i className="ti ti-chevron-down" style={S.chevron} aria-hidden="true" />
                </div>
                {destStop && <div style={S.info}>{destStop.name}, {destStop.city}</div>}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div style={S.footer}>
            <p style={S.hint}>Tersedia {loadingStops ? '...' : stops.length} halte di seluruh jaringan</p>
            <button
              type="submit"
              className="rs-submit"
              disabled={disabled}
              style={{ ...S.btnSubmit, opacity: disabled ? 0.5 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}
            >
              {loading ? (
                <>
                  <span className="rs-spinner" style={S.spinner} />
                  Mencari...
                </>
              ) : (
                <>
                  <i className="ti ti-search" style={{ fontSize: 15 }} aria-hidden="true" />
                  Cari rute
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

const S = {
  card:      { fontFamily: "'Inter','Segoe UI',sans-serif", background: '#fff', borderRadius: 12, border: '0.5px solid #e2e8f0', overflow: 'hidden', width: '100%' },
  top:       { padding: '20px 24px', borderBottom: '0.5px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: 12 },
  iconBox:   { width: 36, height: 36, borderRadius: 8, background: '#f8fafc', border: '0.5px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  title:     { fontSize: 15, fontWeight: 600, color: '#0f172a', margin: 0 },
  sub:       { fontSize: 12, color: '#94a3b8', margin: '2px 0 0' },
  errorBox:  { display: 'flex', alignItems: 'center', gap: 8, background: '#fff1f2', border: '0.5px solid #fca5a5', color: '#dc2626', padding: '10px 24px', fontSize: 13 },
  body:      { padding: '20px 24px' },
  row:       { display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 0 },
  field:     { display: 'flex', flexDirection: 'column', gap: 6 },
  label:     { display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b' },
  dot:       { display: 'inline-block', width: 7, height: 7, borderRadius: '50%', flexShrink: 0 },
  selectWrap:{ position: 'relative' },
  select:    { width: '100%', appearance: 'none', WebkitAppearance: 'none', background: '#f8fafc', border: '0.5px solid #e2e8f0', borderRadius: 8, padding: '11px 36px 11px 14px', fontSize: 14, color: '#1e293b', fontFamily: 'inherit', cursor: 'pointer', outline: 'none', transition: 'border-color 0.15s', boxSizing: 'border-box' },
  chevron:   { position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 13, color: '#94a3b8', pointerEvents: 'none' },
  info:      { fontSize: 12, color: '#2563eb', paddingLeft: 2 },
  swapCol:   { display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 16px', paddingTop: 22 },
  swapBtn:   { width: 34, height: 34, borderRadius: '50%', border: '0.5px solid #e2e8f0', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', transition: 'background 0.15s', padding: 0, flexShrink: 0 },
  footer:    { padding: '14px 24px', background: '#f8fafc', borderTop: '0.5px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  hint:      { fontSize: 12, color: '#94a3b8', margin: 0 },
  btnSubmit: { background: '#0f172a', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', transition: 'opacity 0.15s' },
  spinner:   { display: 'inline-block', width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%' },
};
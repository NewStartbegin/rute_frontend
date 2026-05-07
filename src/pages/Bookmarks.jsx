import { useState, useEffect } from 'react';
import { bookmarkService } from '../services';

const TRANSPORT_COLORS = {
  bus:     { color: '#1d4ed8', bg: '#dbeafe', border: '#93c5fd' },
  train:   { color: '#065f46', bg: '#d1fae5', border: '#6ee7b7' },
  ferry:   { color: '#0e7490', bg: '#cffafe', border: '#67e8f9' },
  default: { color: '#374151', bg: '#f3f4f6', border: '#d1d5db' },
};

const TransportBadge = ({ type }) => {
  const t = TRANSPORT_COLORS[type?.toLowerCase()] || TRANSPORT_COLORS.default;
  return (
    <span style={{
      display: 'inline-block', padding: '2px 9px', borderRadius: 20,
      fontSize: 11, fontWeight: 700, letterSpacing: '0.04em', whiteSpace: 'nowrap',
      color: t.color, background: t.bg, border: `1px solid ${t.border}`,
    }}>
      {type || 'Lainnya'}
    </span>
  );
};

/* ── Confirm Modal ── */
const ConfirmModal = ({ open, routeName, onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <div style={M.overlay} onClick={onCancel}>
      <div style={M.box} onClick={e => e.stopPropagation()}>
        <div style={M.iconWrap}>
          <div style={M.iconCircle}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
          </div>
        </div>
        <div style={M.title}>Hapus Bookmark</div>
        <p style={M.desc}>
          Yakin ingin menghapus{' '}
          <span style={{ fontWeight: 700, color: '#0f172a' }}>
            {routeName || 'rute ini'}
          </span>{' '}
          dari favorit?
        </p>
        <div style={M.actions}>
          <button style={M.btnCancel} onClick={onCancel}>Batal</button>
          <button style={M.btnConfirm} onClick={onConfirm}>Hapus</button>
        </div>
      </div>
    </div>
  );
};

export default function Bookmarks() {
  const [bookmarks, setBookmarks]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [modal, setModal]           = useState({ open: false, id: null, name: '' });

  useEffect(() => { loadBookmarks(); }, []);

  const loadBookmarks = async () => {
    try {
      const response = await bookmarkService.getBookmarks();
      setBookmarks(response.data.data);
    } catch {
      setError('Anda harus login untuk melihat bookmark. Fitur ini memerlukan autentikasi.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id) => {
    try {
      await bookmarkService.removeBookmark(id);
      setBookmarks(prev => prev.filter(b => b.bookmark_id !== id));
    } catch {
      alert('Gagal menghapus bookmark');
    }
  };

  const openModal  = (b) => setModal({ open: true, id: b.bookmark_id, name: b.name });
  const closeModal = ()  => setModal({ open: false, id: null, name: '' });

  const confirmDelete = () => {
    console.log("BOOKMARK ID:", modal.id);
    handleRemove(modal.id);
    closeModal();
  };

  if (loading) return (
    <div style={S.page}>
      <p style={{ color: '#94a3b8', fontSize: 13 }}>Memuat bookmark...</p>
    </div>
  );

  return (
    <div style={S.page}>
      <h2 style={S.heading}>Rute Favorit Saya</h2>

      {error && <div style={S.errorBox}>{error}</div>}

      {bookmarks.length === 0 ? (
        <div style={{ ...S.card, padding: '40px 20px', textAlign: 'center' }}>
          <p style={{ color: '#94a3b8', fontSize: 13, margin: 0 }}>
            Belum ada rute favorit. Cari rute dan tambahkan ke bookmark Anda.
          </p>
        </div>
      ) : (
        <div style={S.grid}>
          {bookmarks.map(b => (
            <div key={b.bookmark_id} style={S.card}>
              <div style={S.cardHeader}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={S.cardTitle}>{b.name}</div>
                  <div style={{ marginTop: 6 }}>
                    <TransportBadge type={b.transport_type} />
                  </div>
                </div>
                <button style={S.btnDel} onClick={() => openModal(b)}>
                  Hapus
                </button>
              </div>

              <div style={S.divider} />

              <div style={S.cardBody}>
                <div style={S.detailRow}>
                  <span style={S.detailLabel}>Asal</span>
                  <span style={S.detailValue}>{b.origin_name}</span>
                </div>
                <div style={S.detailRow}>
                  <span style={S.detailLabel}>Tujuan</span>
                  <span style={S.detailValue}>{b.destination_name}</span>
                </div>
                <div style={S.detailRow}>
                  <span style={S.detailLabel}>Jarak</span>
                  <span style={S.detailValue}>{b.distance} km</span>
                </div>
                <div style={S.detailRow}>
                  <span style={S.detailLabel}>Durasi</span>
                  <span style={S.detailValue}>{b.estimated_duration} menit</span>
                </div>
                {b.notes && (
                  <div style={S.detailRow}>
                    <span style={S.detailLabel}>Catatan</span>
                    <span style={S.detailValue}>{b.notes}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={modal.open}
        routeName={modal.name}
        onConfirm={confirmDelete}
        onCancel={closeModal}
      />
    </div>
  );
}

const S = {
  page:        { fontFamily: "'Inter','Segoe UI',sans-serif", background: '#f1f5f9', minHeight: '100vh', padding: '28px 32px 48px', color: '#1e293b' },
  heading:     { fontSize: 20, fontWeight: 700, color: '#0f172a', marginBottom: 20, marginTop: 0, letterSpacing: '-0.01em' },
  errorBox:    { background: '#fff1f2', border: '1px solid #fca5a5', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#dc2626', marginBottom: 16 },
  grid:        { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 },
  card:        { background: '#fff', borderRadius: 12, border: '1.5px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' },
  cardHeader:  { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, padding: '16px 18px 14px' },
  cardTitle:   { fontSize: 14, fontWeight: 700, color: '#0f172a', lineHeight: 1.4 },
  divider:     { height: '1.5px', background: '#f1f5f9' },
  cardBody:    { padding: '14px 18px 18px', display: 'flex', flexDirection: 'column', gap: 8 },
  detailRow:   { display: 'flex', gap: 8, alignItems: 'baseline' },
  detailLabel: { fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8', minWidth: 60 },
  detailValue: { fontSize: 13, color: '#374151', flex: 1, lineHeight: 1.5 },
  btnDel:      { flexShrink: 0, fontSize: 11, padding: '4px 10px', borderRadius: 6, border: '1.5px solid #fca5a5', background: '#fff1f2', color: '#dc2626', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 },
};

const M = {
  overlay:     { position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 24 },
  box:         { background: '#fff', borderRadius: 16, border: '1.5px solid #e2e8f0', boxShadow: '0 8px 32px rgba(0,0,0,0.14)', padding: '32px 28px 28px', width: '100%', maxWidth: 360, textAlign: 'center' },
  iconWrap:    { display: 'flex', justifyContent: 'center', marginBottom: 18 },
  iconCircle:  { width: 52, height: 52, borderRadius: '50%', background: '#fff1f2', border: '1.5px solid #fca5a5', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  title:       { fontSize: 16, fontWeight: 800, color: '#0f172a', marginBottom: 10, letterSpacing: '-0.01em' },
  desc:        { fontSize: 13, color: '#64748b', lineHeight: 1.65, margin: '0 0 24px' },
  actions:     { display: 'flex', gap: 10 },
  btnCancel:   { flex: 1, padding: '10px 0', borderRadius: 9, border: '1.5px solid #e2e8f0', background: '#f8fafc', color: '#374151', fontSize: 13, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer' },
  btnConfirm:  { flex: 1, padding: '10px 0', borderRadius: 9, border: 'none', background: '#dc2626', color: '#fff', fontSize: 13, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer' },
};
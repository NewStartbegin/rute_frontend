import { useState, useEffect } from 'react';
import { notificationService, routeService } from '../services/index.js';
import QuickAccess from '../components/QuickAccess.jsx';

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
      display: 'inline-block', padding: '4px 12px', borderRadius: 20,
      fontSize: 12, fontWeight: 700, letterSpacing: '0.04em', whiteSpace: 'nowrap',
      color: t.color, background: t.bg, border: `1px solid ${t.border}`,
    }}>
      {type || 'Lainnya'}
    </span>
  );
};

const NOTIF_TYPES = {
  info:    { color: '#1d4ed8', bg: '#dbeafe', border: '#93c5fd' },
  warning: { color: '#b45309', bg: '#fef3c7', border: '#fcd34d' },
  urgent:  { color: '#991b1b', bg: '#fee2e2', border: '#fca5a5' },
  default: { color: '#374151', bg: '#f3f4f6', border: '#d1d5db' },
};

const NotifBadge = ({ type }) => {
  const t = NOTIF_TYPES[type?.toLowerCase()] || NOTIF_TYPES.default;
  return (
    <span style={{
      display: 'inline-block', padding: '4px 12px', borderRadius: 20,
      fontSize: 12, fontWeight: 700, letterSpacing: '0.04em', whiteSpace: 'nowrap',
      color: t.color, background: t.bg, border: `1px solid ${t.border}`,
    }}>
      {type || 'info'}
    </span>
  );
};

export default function Dashboard({ onNavigate }) {
  const [announcements, setAnnouncements] = useState([]);
  const [routes, setRoutes]               = useState([]);
  const [loading, setLoading]             = useState(true);

  useEffect(() => { loadDashboardData(); }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      try {
        const res  = await notificationService.getAll();
        const data = res.data?.data;
        setAnnouncements(Array.isArray(data) ? data.slice(0, 5) : []);
      } catch { setAnnouncements([]); }

      try {
        const res  = await routeService.getAll();
        const data = res.data?.data;
        setRoutes(Array.isArray(data) ? data.slice(0, 10) : []);
      } catch { setRoutes([]); }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.page}>

      {/* Header */}
      <div style={S.header}>
        <div>
          <h1 style={S.headerTitle}>Selamat Datang di Rutein</h1>
          <p style={S.headerSub}>Sistem Manajemen Transportasi Publik</p>
        </div>
      </div>

      <QuickAccess onNavigate={onNavigate} />

      {/* Stats */}
      <div style={S.statsRow}>
        {[
          { value: loading ? '...' : routes.length,        label: 'Rute Aktif' },
          { value: loading ? '...' : announcements.length, label: 'Pengumuman' },
          { value: '24/7',                                  label: 'Dukungan' },
        ].map(s => (
          <div key={s.label} style={S.statCard}>
            <div style={S.statValue}>{s.value}</div>
            <div style={S.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Main content */}
      <div style={S.twoCol}>

        {/* Routes */}
        <section>
          <div style={S.sectionHeader}>
            <span style={S.sectionTitle}>Rute Tersedia</span>
            {!loading && <span style={S.countBadge}>{routes.length} rute</span>}
          </div>

          {loading ? (
            <div style={S.emptyCard}><p style={S.emptyText}>Memuat data rute...</p></div>
          ) : routes.length === 0 ? (
            <div style={{ ...S.emptyCard, textAlign: 'center' }}>
              <p style={S.emptyText}>Belum ada rute tersedia.</p>
              <button style={S.btnPrimary} onClick={() => onNavigate('home')}>
                Cari Rute Sekarang
              </button>
            </div>
          ) : (
            <div style={S.routeList}>
              {routes.map(route => (
                <div key={route.id} style={S.card}>
                  <div style={S.cardHeader}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={S.cardTitle}>{route.name}</div>
                      {route.code && <div style={S.routeCode}>{route.code}</div>}
                    </div>
                    <TransportBadge type={route.transport_type} />
                  </div>
                  <div style={S.divider} />
                  <div style={S.cardBody}>
                    <div style={S.detailRow}>
                      <span style={S.detailLabel}>Asal</span>
                      <span style={S.detailValue}>{route.origin_name}</span>
                    </div>
                    <div style={S.detailRow}>
                      <span style={S.detailLabel}>Tujuan</span>
                      <span style={S.detailValue}>{route.destination_name}</span>
                    </div>
                    <div style={S.detailRow}>
                      <span style={S.detailLabel}>Jarak</span>
                      <span style={S.detailValue}>{route.distance} km</span>
                    </div>
                    <div style={S.detailRow}>
                      <span style={S.detailLabel}>Durasi</span>
                      <span style={S.detailValue}>{route.estimated_duration} menit</span>
                    </div>
                  </div>
                  <div style={{ padding: '0 18px 18px' }}>
                    <button style={S.btnPrimary} onClick={() => onNavigate('home')}>
                      Pesan Rute
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Announcements */}
        <section>
          <div style={S.sectionHeader}>
            <span style={S.sectionTitle}>Pengumuman Terbaru</span>
            {!loading && <span style={S.countBadge}>{announcements.length} pengumuman</span>}
          </div>

          {loading ? (
            <div style={S.emptyCard}><p style={S.emptyText}>Memuat pengumuman...</p></div>
          ) : announcements.length === 0 ? (
            <div style={S.emptyCard}>
              <p style={S.emptyText}>Tidak ada pengumuman saat ini.</p>
            </div>
          ) : (
            <div style={S.announceList}>
              {announcements.map(a => (
                <div key={a.id} style={S.announceCard}>
                  <div style={S.announceTop}>
                    <span style={S.announceTitle}>
                      {a.title || 'Pengumuman'}
                    </span>
                    <span style={S.announceDate}>
                      {new Date(a.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <p style={S.announceBody}>
                    {a.content || a.message || '-'}
                  </p>
                  <NotifBadge type={a.notification_type || a.type} />
                </div>
              ))}
            </div>
          )}

          <button style={S.btnSecondary} onClick={() => onNavigate('notifications')}>
            Lihat Semua Pengumuman
          </button>
        </section>

      </div>
    </div>
  );
}

const S = {
  page:          { fontFamily: "'Inter','Segoe UI',sans-serif", background: '#f1f5f9', minHeight: '100vh', padding: '32px 36px 56px', color: '#1e293b' },

  header:        { marginBottom: 28 },
  headerTitle:   { fontSize: 28, fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' },
  headerSub:     { fontSize: 15, color: '#64748b', marginTop: 6, marginBottom: 0 },

  statsRow:      { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 32 },
  statCard:      { background: '#fff', borderRadius: 14, border: '1.5px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', padding: '22px 24px' },
  statValue:     { fontSize: 32, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em', lineHeight: 1 },
  statLabel:     { fontSize: 13, color: '#94a3b8', fontWeight: 600, marginTop: 8, textTransform: 'uppercase', letterSpacing: '0.05em' },

  twoCol:        { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, alignItems: 'start' },

  sectionHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  sectionTitle:  { fontSize: 17, fontWeight: 700, color: '#0f172a' },
  countBadge:    { fontSize: 12, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 20, padding: '3px 12px', color: '#64748b', fontWeight: 600 },

  routeList:     { display: 'flex', flexDirection: 'column', gap: 14 },
  card:          { background: '#fff', borderRadius: 14, border: '1.5px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' },
  cardHeader:    { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, padding: '18px 20px 14px' },
  cardTitle:     { fontSize: 15, fontWeight: 700, color: '#0f172a', lineHeight: 1.4 },
  routeCode:     { fontSize: 12, color: '#94a3b8', fontWeight: 600, marginTop: 3 },
  divider:       { height: '1.5px', background: '#f1f5f9' },
  cardBody:      { padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 9 },
  detailRow:     { display: 'flex', gap: 10, alignItems: 'baseline' },
  detailLabel:   { fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8', minWidth: 64 },
  detailValue:   { fontSize: 14, color: '#374151', flex: 1, lineHeight: 1.5 },

  announceList:  { display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 },
  announceCard:  { background: '#fff', borderRadius: 14, border: '1.5px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', padding: '16px 20px' },
  announceTop:   { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 8 },
  announceTitle: { fontSize: 14, fontWeight: 700, color: '#0f172a', lineHeight: 1.4, flex: 1 },
  announceDate:  { fontSize: 12, color: '#94a3b8', whiteSpace: 'nowrap', marginTop: 1 },
  announceBody:  { fontSize: 14, color: '#64748b', lineHeight: 1.65, margin: '0 0 12px' },

  emptyCard:     { background: '#fff', borderRadius: 14, border: '1.5px solid #e2e8f0', padding: '44px 24px', textAlign: 'center' },
  emptyText:     { color: '#94a3b8', fontSize: 14, margin: '0 0 16px' },

  btnPrimary:    { width: '100%', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 9, padding: '11px 18px', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer' },
  btnSecondary:  { width: '100%', background: '#f8fafc', color: '#374151', border: '1.5px solid #e2e8f0', borderRadius: 9, padding: '11px 18px', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer' },
};
import { useState, useEffect } from 'react';
import { notificationService } from '../../services';

const TYPE_CONFIG = {
  schedule_change: {
    color: '#2563eb',
    bg: '#dbeafe',
    border: '#93c5fd',
    label: 'Perubahan Jadwal',
  },
  delay: {
    color: '#b45309',
    bg: '#fef3c7',
    border: '#fcd34d',
    label: 'Keterlambatan',
  },
  maintenance: {
    color: '#7c3aed',
    bg: '#ede9fe',
    border: '#c4b5fd',
    label: 'Maintenance',
  },
  announcement: {
    color: '#047857',
    bg: '#d1fae5',
    border: '#6ee7b7',
    label: 'Pengumuman',
  },
  other: {
    color: '#374151',
    bg: '#f3f4f6',
    border: '#d1d5db',
    label: 'Lainnya',
  },
  default: {
  color: '#374151',
  bg: '#f3f4f6',
  border: '#d1d5db',
  label: 'Lainnya',
  },
};

  const NotifTypeBadge = ({ type }) => {
    const safeType = (type || 'other').toLowerCase();
    const t = TYPE_CONFIG[safeType] || TYPE_CONFIG.other;

    return (
      <span style={{
        display: 'inline-block',
        padding: '3px 10px',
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

const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

const isExpired = (expiresAt) =>
  expiresAt && new Date(expiresAt) < new Date();

const NotificationCard = ({ notif }) => {
  const expired = isExpired(notif.expires_at);
  const type = (notif.notification_type ?? notif.type ?? 'other').toLowerCase();
  console.log("TYPE DEBUG:", notif.notification_type, notif.type);
  const t = TYPE_CONFIG[type?.toLowerCase()] ?? TYPE_CONFIG.default;

  return (
    <div style={{
      ...S.card,
      opacity: expired ? 0.55 : 1,
    }}>
      <div style={S.cardTop}>
        <span style={S.cardTitle}>
          {notif.title || notif.message || 'Pengumuman'}
        </span>
        <NotifTypeBadge type={type} />
      </div>

      {notif.message && notif.title && (
        <p style={S.cardBody}>{notif.message}</p>
      )}

      <div style={S.divider} />

      <div style={S.metaRow}>
        <span style={S.metaText}>
          {notif.created_at ? formatDate(notif.created_at) : '-'}
        </span>

        {notif.expires_at && (
          <span style={{ ...S.metaText, color: expired ? '#991b1b' : '#94a3b8' }}>
            {expired
              ? 'Sudah kadaluarsa'
              : `Berlaku hingga ${formatDate(notif.expires_at)}`}
          </span>
        )}
      </div>
    </div>
  );
};

const FilterChip = ({ label, active, onClick }) => (
  <button onClick={onClick} style={{
    padding: '5px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600,
    cursor: 'pointer', border: '1.5px solid',
    fontFamily: 'inherit', transition: 'all 0.15s',
    borderColor: active ? '#2563eb' : '#e2e8f0',
    background: active ? '#2563eb' : '#fff',
    color: active ? '#fff' : '#64748b',
  }}>
    {label}
  </button>
);

export default function UserNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState(null);
  const [filter, setFilter]               = useState('all');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await notificationService.getNotifications({ is_published: 1 });
        setNotifications(res?.data?.data ?? []);
      } catch (err) {
        console.error('LOAD NOTIF ERROR:', err);
        setError('Gagal memuat pengumuman. Silakan coba lagi.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

    const FILTER_OPTIONS = [
      { key: 'all', label: 'Semua' },
      { key: 'schedule_change', label: 'Perubahan Jadwal' },
      { key: 'delay', label: 'Keterlambatan' },
      { key: 'maintenance', label: 'Maintenance' },
      { key: 'announcement', label: 'Pengumuman' },
      { key: 'other', label: 'Lainnya' },
    ];

    const normalize = (t) =>
      (t ?? '')
        .toLowerCase()
        .replace(/[\s_-]/g, '_')
        .trim();

    const filtered = filter === 'all'
      ? notifications
      : notifications.filter(n =>
          normalize(n.notification_type ?? n.type) === filter
        );

    const urgentCount = notifications.filter(n =>
      ['schedule_change', 'delay', 'maintenance', 'emergency']
      .includes((n.notification_type ?? n.type ?? '').toLowerCase())
    ).length;
  return (
    <div style={S.page}>
      <div style={S.inner}>

        {/* Header */}
        <div style={S.header}>
          <div>
            <h1 style={S.headerTitle}>Pengumuman</h1>
            <p style={S.headerSub}>Informasi terbaru seputar layanan transportasi publik</p>
          </div>
          {urgentCount > 0 && (
            <div style={S.urgentBanner}>
              {urgentCount} pengumuman darurat aktif
            </div>
          )}
        </div>

        {/* Stats strip */}
        {!loading && !error && (
          <div style={S.statsRow}>
            {[
              { value: notifications.length, label: 'Total' },
                { value: notifications.filter(n => (n.notification_type ?? n.type) === 'announcement').length, label: 'Informasi' },

                { value: notifications.filter(n => (n.notification_type ?? n.type) === 'maintenance').length, label: 'Maintenance' },
              { value: notifications.filter(n => ['emergency','urgent'].includes(n.notification_type ?? n.type ?? '')).length, label: 'Darurat' },
            ].map(s => (
              <div key={s.label} style={S.statCard}>
                <div style={S.statValue}>{s.value}</div>
                <div style={S.statLabel}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Filter chips */}
        {!loading && !error && notifications.length > 0 && (
          <div style={S.filterRow}>
            {FILTER_OPTIONS.map(opt => (
              <FilterChip
                key={opt.key}
                label={opt.label}
                active={filter === opt.key}
                onClick={() => setFilter(opt.key)}
              />
            ))}
          </div>
        )}

        {/* Content */}
        {loading && (
          <div style={S.emptyCard}>
            <p style={S.emptyText}>Memuat pengumuman...</p>
          </div>
        )}

        {error && (
          <div style={{ ...S.emptyCard, borderColor: '#fca5a5', background: '#fff5f5' }}>
            <p style={{ ...S.emptyText, color: '#991b1b' }}>{error}</p>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div style={S.emptyCard}>
            <p style={S.emptyText}>
              {filter === 'all'
                ? 'Belum ada pengumuman saat ini.'
                : `Tidak ada pengumuman bertipe "${FILTER_OPTIONS.find(o => o.key === filter)?.label}".`}
            </p>
            {filter !== 'all' && (
              <button style={S.btnSecondary} onClick={() => setFilter('all')}>
                Tampilkan semua
              </button>
            )}
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div style={S.list}>
            {filtered.map(n => (
              <NotificationCard key={n.id} notif={n} />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

const S = {
  page:         { fontFamily: "'Inter','Segoe UI',sans-serif", background: '#f1f5f9', minHeight: '100vh', padding: '32px 24px 56px', color: '#1e293b' },
  inner:        { maxWidth: 680, margin: '0 auto' },

  header:       { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  headerTitle:  { fontSize: 24, fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' },
  headerSub:    { fontSize: 14, color: '#64748b', marginTop: 4, marginBottom: 0 },

  urgentBanner: { background: '#fee2e2', border: '1.5px solid #fca5a5', borderRadius: 8, padding: '8px 14px', fontSize: 12, fontWeight: 700, color: '#991b1b' },

  statsRow:     { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 20 },
  statCard:     { background: '#fff', borderRadius: 12, border: '1.5px solid #e2e8f0', padding: '14px 16px' },
  statValue:    { fontSize: 22, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em', lineHeight: 1 },
  statLabel:    { fontSize: 11, color: '#94a3b8', fontWeight: 600, marginTop: 5, textTransform: 'uppercase', letterSpacing: '0.05em' },

  filterRow:    { display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 },

  list:         { display: 'flex', flexDirection: 'column', gap: 10 },

  card:         { background: '#fff', borderRadius: 12, border: '1.5px solid #e2e8f0', padding: '16px 18px' },
  cardTop:      { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, marginBottom: 10 },
  cardTitle:    { fontSize: 14, fontWeight: 700, color: '#0f172a', lineHeight: 1.4, flex: 1, minWidth: 0 },
  cardBody:     { fontSize: 13, color: '#475569', lineHeight: 1.65, margin: '0 0 12px' },

  divider:      { height: '1px', background: '#f1f5f9', margin: '0 0 10px' },

  metaRow:      { display: 'flex', flexWrap: 'wrap', gap: 12 },
  metaText:     { fontSize: 12, color: '#94a3b8' },

  emptyCard:    { background: '#fff', borderRadius: 12, border: '1.5px solid #e2e8f0', padding: '40px 24px', textAlign: 'center' },
  emptyText:    { color: '#94a3b8', fontSize: 13, margin: '0 0 14px' },
  btnSecondary: { background: '#f8fafc', color: '#374151', border: '1.5px solid #e2e8f0', borderRadius: 8, padding: '9px 18px', fontSize: 13, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer' },
};
import { useEffect, useState } from 'react';
import { scheduleService } from "../../services";

const DAY_MAP = {
  senin:   'Monday',
  selasa:  'Tuesday',
  rabu:    'Wednesday',
  kamis:   'Thursday',
  jumat:   'Friday',
  sabtu:   'Saturday',
  minggu:  'Sunday',
};

const DAYS = [
  { key: 'senin',  label: 'Senin',  short: 'Sen' },
  { key: 'selasa', label: 'Selasa', short: 'Sel' },
  { key: 'rabu',   label: 'Rabu',   short: 'Rab' },
  { key: 'kamis',  label: 'Kamis',  short: 'Kam' },
  { key: 'jumat',  label: 'Jumat',  short: 'Jum' },
  { key: 'sabtu',  label: 'Sabtu',  short: 'Sab' },
  { key: 'minggu', label: 'Minggu', short: 'Min' },
];

const DAY_JS_MAP = ['minggu','senin','selasa','rabu','kamis','jumat','sabtu'];

// ── Safely extract array dari berbagai bentuk response ──────────────────────
function extractData(res) {
  const d = res?.data;
  if (!d) return [];
  // { data: { data: [...] } }  ← axios wrapper + { success, data }
  if (Array.isArray(d?.data))       return d.data;
  // { data: [...] }              ← axios wrapper, backend return array langsung
  if (Array.isArray(d))             return d;
  // { data: { rows: [...] } }    ← beberapa format lain
  if (Array.isArray(d?.rows))       return d.rows;
  return [];
}

const formatTime = (timeStr) => {
  if (!timeStr) return '-';
  return timeStr.slice(0, 5); // HH:mm
};

const DAY_LABEL_MAP = {
  monday: 'Senin',
  tuesday: 'Selasa',
  wednesday: 'Rabu',
  thursday: 'Kamis',
  friday: 'Jumat',
  saturday: 'Sabtu',
  sunday: 'Minggu',
};

const formatDay = (day) =>
  DAY_LABEL_MAP[day?.toLowerCase()] || day;


export default function Schedule() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);

  const todayKey                  = DAY_JS_MAP[new Date().getDay()];
  const [activeDay, setActiveDay] = useState(todayKey);

  useEffect(() => { loadSchedules(); }, []);

  const loadSchedules = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await scheduleService.getAll();
      setSchedules(extractData(res));
    } catch (err) {
      console.error('LOAD SCHEDULE ERROR:', err);
      setError('Gagal memuat jadwal. Silakan coba lagi.');
      setSchedules([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredSchedules = schedules.filter(
    s => s.day_of_week === DAY_MAP[activeDay]
  );

  // ── Loading state ───────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={S.outer}>
        <div style={S.loadingBox}>
          <i className="ti ti-loader-2" style={{ fontSize: 20, color: '#94a3b8' }} aria-hidden="true" />
          <span style={{ fontSize: 13, color: '#94a3b8' }}>Memuat jadwal...</span>
        </div>
      </div>
    );
  }

  // ── Error state ─────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div style={S.outer}>
        <div style={S.inner}>
          <div style={S.errorBox}>
            <i className="ti ti-alert-circle" style={{ fontSize: 28, color: '#fca5a5' }} aria-hidden="true" />
            <p style={{ color: '#ef4444', fontSize: 13, margin: '8px 0 12px' }}>{error}</p>
            <button style={S.retryBtn} onClick={loadSchedules}>
              <i className="ti ti-refresh" style={{ fontSize: 13 }} />
              Coba lagi
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Main render ─────────────────────────────────────────────────────────────
  return (
    <>
      <style>{`
        @import url('https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.x/tabler-icons.min.css');
        .sc-day-btn:hover:not(.sc-active) { background: #f8fafc; color: #0f172a; }
      `}</style>

      <div style={S.outer}>
        <div style={S.inner}>

          {/* Header */}
          <div style={S.head}>
            <h2 style={S.title}>Jadwal transportasi</h2>
            <p style={S.sub}>Pilih hari untuk melihat jadwal operasional</p>
          </div>

          {/* Day picker */}
          <div style={S.dayBar}>
            {DAYS.map(d => {
              const isActive = d.key === activeDay;
              const isToday  = d.key === todayKey;
              return (
                <button
                  key={d.key}
                  className={`sc-day-btn${isActive ? ' sc-active' : ''}`}
                  onClick={() => setActiveDay(d.key)}
                  style={{ ...S.dayBtn, ...(isActive ? S.dayBtnActive : {}) }}
                >
                  {d.short}
                  {isToday && (
                    <span style={{
                      ...S.todayDot,
                      background: isActive ? '#FAC775' : '#EF9F27',
                    }} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active day label */}
          <div style={S.labelRow}>
            <span style={S.labelDay}>{DAYS.find(d => d.key === activeDay)?.label}</span>
            {activeDay === todayKey && <span style={S.todayChip}>Hari ini</span>}
          </div>

          {/* Cards */}
          {filteredSchedules.length === 0 ? (
            <div style={S.empty}>
              <i className="ti ti-calendar-off" style={{ fontSize: 28, color: '#cbd5e1' }} aria-hidden="true" />
              <p style={{ color: '#94a3b8', fontSize: 13, margin: '8px 0 0' }}>
                Tidak ada jadwal untuk hari ini.
              </p>
            </div>
          ) : (
            <div style={S.grid}>
              {filteredSchedules.map(item => (
                <div key={item.id} style={S.card}>
                  <div style={S.cardTop}>
                    <p style={S.cardTitle}>
                      {item.route_name}
                      {item.route_code && (
                        <span style={S.routeCode}> ({item.route_code})</span>
                      )}
                    </p>
                  </div>
                  <div style={S.cardDivider} />
                  <div style={S.cardBody}>
                    <div style={S.detail}>
                      <i className="ti ti-clock" style={S.detailIcon} aria-hidden="true" />
                      <span style={S.detailLabel}>Jam operasional</span>
                      <span style={S.detailValue}>
                        {formatTime(item.departure_time)} – {formatTime(item.arrival_time)}
                      </span>
                    </div>
                    <div style={S.detail}>
                      <i className="ti ti-calendar" style={S.detailIcon} aria-hidden="true" />
                      <span style={S.detailLabel}>Hari</span>
                      <span style={S.detailValue}>{formatDay(item.day_of_week)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </>
  );
}

const S = {
  /* ── Layout ──────────────────────────────────────── */
  outer: {
    fontFamily: "'Inter','Segoe UI',sans-serif",
    color: '#1e293b',
    padding: '32px 20px',
  },
  inner: {
    maxWidth: 860,
    margin: '0 auto',
  },

  /* ── Header ──────────────────────────────────────── */
  head:       { marginBottom: 24 },
  title:      { fontSize: 22, fontWeight: 600, color: '#0f172a', margin: '0 0 4px' },
  sub:        { fontSize: 14, color: '#64748b', margin: 0 },
  loadingBox: { display: 'flex', alignItems: 'center', gap: 10, padding: '40px 0' },

  /* ── Error ───────────────────────────────────────── */
  errorBox:  { background: '#fff', borderRadius: 12, border: '0.5px solid #fecaca', padding: '48px 20px', textAlign: 'center' },
  retryBtn:  { display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: 'inherit', fontSize: 13, fontWeight: 500, color: '#0f172a', background: '#f1f5f9', border: '0.5px solid #e2e8f0', borderRadius: 8, padding: '8px 16px', cursor: 'pointer' },

  /* ── Day bar ─────────────────────────────────────── */
  dayBar:       { display: 'flex', gap: 6, marginBottom: 20, background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 10, padding: 5 },
  dayBtn:       { flex: 1, fontFamily: 'inherit', fontSize: 13, fontWeight: 500, padding: '8px 4px', borderRadius: 7, border: 'none', background: 'transparent', color: '#64748b', cursor: 'pointer', position: 'relative', transition: 'all 0.15s' },
  dayBtnActive: { background: '#0f172a', color: '#fff' },
  todayDot:     { position: 'absolute', top: 4, right: 4, width: 5, height: 5, borderRadius: '50%', display: 'block' },

  /* ── Label row ───────────────────────────────────── */
  labelRow:  { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 },
  labelDay:  { fontSize: 15, fontWeight: 600, color: '#0f172a' },
  todayChip: { fontSize: 11, fontWeight: 500, background: '#FAEEDA', color: '#854F0B', border: '0.5px solid #FAC775', borderRadius: 20, padding: '2px 9px' },

  /* ── Grid / cards ────────────────────────────────── */
  grid:        { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 },
  card:        { background: '#fff', borderRadius: 12, border: '0.5px solid #e2e8f0', overflow: 'hidden' },
  cardTop:     { padding: '16px 18px 14px' },
  cardTitle:   { fontSize: 14, fontWeight: 600, color: '#0f172a', lineHeight: 1.4, margin: 0 },
  routeCode:   { fontWeight: 400, color: '#64748b' },
  cardDivider: { height: '0.5px', background: '#f1f5f9' },
  cardBody:    { padding: '12px 18px 16px', display: 'flex', flexDirection: 'column', gap: 10 },

  /* ── Detail row ──────────────────────────────────── */
  detail:      { display: 'flex', alignItems: 'center', gap: 10 },
  detailIcon:  { fontSize: 14, color: '#94a3b8', flexShrink: 0, width: 16 },
  detailLabel: { fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8', minWidth: 108 },
  detailValue: { fontSize: 13, color: '#0f172a', fontWeight: 500 },

  /* ── Empty state ─────────────────────────────────── */
  empty: { background: '#fff', borderRadius: 12, border: '0.5px solid #e2e8f0', padding: '48px 20px', textAlign: 'center' },
};
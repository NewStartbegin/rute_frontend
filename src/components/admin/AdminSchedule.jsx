import { useEffect, useState } from 'react';
import { scheduleService } from '../../services';
import { routeService } from '../../services';

const DAY_OPTIONS = [
  { value: 'Monday',    label: 'Senin'   },
  { value: 'Tuesday',   label: 'Selasa'  },
  { value: 'Wednesday', label: 'Rabu'    },
  { value: 'Thursday',  label: 'Kamis'   },
  { value: 'Friday',    label: 'Jumat'   },
  { value: 'Saturday',  label: 'Sabtu'   },
  { value: 'Sunday',    label: 'Minggu'  },
];

const DAY_ID = {
  Monday: 'Senin', Tuesday: 'Selasa', Wednesday: 'Rabu',
  Thursday: 'Kamis', Friday: 'Jumat', Saturday: 'Sabtu', Sunday: 'Minggu',
};

const EMPTY_FORM = {
  route_id: '',
  day_of_week: 'Monday',
  departure_time: '',
  arrival_time: '',
};

function extractData(res) {
  const d = res?.data;
  if (!d) return [];
  if (Array.isArray(d?.data)) return d.data;
  if (Array.isArray(d))       return d;
  if (Array.isArray(d?.rows)) return d.rows;
  return [];
}

function toMinutes(t) {
  if (!t) return 0;
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function duration(dep, arr) {
  const diff = toMinutes(arr) - toMinutes(dep);
  if (diff <= 0) return null;
  const h = Math.floor(diff / 60), m = diff % 60;
  return h > 0 ? `${h}j ${m > 0 ? m + 'm' : ''}`.trim() : `${m}m`;
}

const formatTime = (timeStr) => {
  if (!timeStr) return '-';
  return timeStr.slice(0, 5);
};

/* ─────────────────────────────────────────────────────────────── */

export default function AdminSchedule() {
  const [schedules, setSchedules]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [modalOpen, setModalOpen]   = useState(false);
  const [editItem, setEditItem]     = useState(null);
  const [formData, setFormData]     = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [filterDay, setFilterDay]   = useState('ALL');
  const [routes, setRoutes]         = useState([]);

  useEffect(() => {
    loadSchedules();
    loadRoutes();
  }, []);

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') closeModal(); };
    if (modalOpen) window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [modalOpen]);

  const loadSchedules = async () => {
    try {
      setLoading(true); setError(null);
      const res = await scheduleService.getAll();
      setSchedules(extractData(res));
    } catch (err) {
      console.error(err);
      setError('Gagal memuat jadwal.');
    } finally {
      setLoading(false);
    }
  };

  const loadRoutes = async () => {
    try {
      const res = await routeService.getAll();
      setRoutes(res?.data?.data || []);
    } catch (err) {
      console.error("LOAD ROUTES ERROR:", err);
    }
  };

  const openAdd = () => {
    setEditItem(null);
    setFormData(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setFormData({
      route_id: item.route_id || '',
      day_of_week: item.day_of_week || 'Monday',
      departure_time: item.departure_time || '',
      arrival_time: item.arrival_time || '',
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditItem(null);
    setFormData(EMPTY_FORM);
  };

  const handleInput = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.route_id || !formData.departure_time || !formData.arrival_time) {
      alert('Rute, jam berangkat, dan jam tiba wajib diisi');
      return;
    }
    try {
      setSubmitting(true);
      const payload = {
        route_id: formData.route_id,
        day_of_week: formData.day_of_week,
        departure_time: formData.departure_time,
        arrival_time: formData.arrival_time,
      };
      if (editItem) {
        await scheduleService.update(editItem.id, payload);
      } else {
        await scheduleService.create(payload);
      }
      closeModal();
      loadSchedules();
    } catch (err) {
      console.error(err);
      alert(editItem ? 'Gagal mengubah jadwal' : 'Gagal membuat jadwal');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus jadwal ini?')) return;
    try {
      setDeletingId(id);
      await scheduleService.delete(id);
      setSchedules(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      console.error(err);
      alert('Gagal hapus jadwal');
    } finally {
      setDeletingId(null);
    }
  };

  const displayed = filterDay === 'ALL'
    ? schedules
    : schedules.filter(s => s.day_of_week === filterDay);

  /* ── Loading ── */
  if (loading) return (
    <div style={S.outer}>
      <div style={S.loadingBox}>
        <i className="ti ti-loader-2" style={{ fontSize: 20, color: '#94a3b8' }} aria-hidden="true" />
        <span style={{ fontSize: 13, color: '#94a3b8' }}>Memuat jadwal...</span>
      </div>
    </div>
  );

  if (error) return (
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

  return (
    <>
      <style>{`
        @import url('https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.x/tabler-icons.min.css');
        * { box-sizing: border-box; }

        /* Day filter bar — mirrors user schedule day picker */
        .as-day-filter { transition: all 0.15s; }
        .as-day-filter:hover:not(.as-active) { background: #f8fafc !important; color: #0f172a !important; }
        .as-day-filter.as-active { background: #0f172a !important; color: #fff !important; }

        /* Card hover */
        .as-card { transition: box-shadow 0.2s, transform 0.2s; }
        .as-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.08); transform: translateY(-1px); }

        /* Input focus */
        .as-input:focus { outline: none; border-color: #0f172a !important; box-shadow: 0 0 0 3px rgba(15,23,42,0.1); }

        /* Action buttons */
        .as-del-btn:hover { background: #fee2e2 !important; color: #dc2626 !important; }
        .as-edit-btn:hover { background: #f1f5f9 !important; color: #0f172a !important; }

        /* Add ghost card */
        .as-add-card:hover { border-color: #94a3b8 !important; }

        /* Modal animation */
        .as-modal-overlay { animation: fadeIn 0.15s ease; }
        .as-modal-box { animation: slideUp 0.2s ease; }
        @keyframes fadeIn { from { opacity:0 } to { opacity:1 } }
        @keyframes slideUp { from { opacity:0; transform:translateY(16px) } to { opacity:1; transform:translateY(0) } }
      `}</style>

      {/* ── MODAL ── */}
      {modalOpen && (
        <div
          className="as-modal-overlay"
          onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}
          style={S.overlay}
        >
          <div className="as-modal-box" style={S.modalBox}>

            {/* Modal header */}
            <div style={S.modalHeader}>
              <div>
                <h3 style={S.modalTitle}>
                  {editItem ? 'Edit Jadwal' : 'Tambah Jadwal Baru'}
                </h3>
                <p style={S.modalSub}>
                  {editItem ? `Mengubah: ${editItem.route_name}` : 'Isi detail jadwal di bawah'}
                </p>
              </div>
              <button style={S.closeBtn} onClick={closeModal} aria-label="Tutup">
                <i className="ti ti-x" style={{ fontSize: 15 }} />
              </button>
            </div>

            <div style={S.divider} />

            {/* Modal form */}
            <form onSubmit={handleSubmit} style={S.modalBody}>

              {/* Route */}
              <div style={{ marginBottom: 14 }}>
                <label style={S.label}>Rute <span style={{ color: '#ef4444' }}>*</span></label>
                <select
                  className="as-input"
                  style={S.input}
                  name="route_id"
                  value={formData.route_id}
                  onChange={handleInput}
                >
                  <option value="">Pilih rute</option>
                  {routes.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Day + times */}
              <div style={S.formRow}>
                <div style={{ flex: 1 }}>
                  <label style={S.label}>Hari <span style={{ color: '#ef4444' }}>*</span></label>
                  <select className="as-input" style={S.input} name="day_of_week"
                    value={formData.day_of_week} onChange={handleInput}>
                    {DAY_OPTIONS.map(d => (
                      <option key={d.value} value={d.value}>{d.label}</option>
                    ))}
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={S.label}>Jam Berangkat <span style={{ color: '#ef4444' }}>*</span></label>
                  <input className="as-input" style={S.input} type="time" name="departure_time"
                    value={formData.departure_time} onChange={handleInput} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={S.label}>Jam Tiba <span style={{ color: '#ef4444' }}>*</span></label>
                  <input className="as-input" style={S.input} type="time" name="arrival_time"
                    value={formData.arrival_time} onChange={handleInput} />
                </div>
              </div>

              {/* Duration preview */}
              {formData.departure_time && formData.arrival_time && (
                <div style={S.durationPreview}>
                  <i className="ti ti-clock" style={{ fontSize: 13, color: '#64748b' }} />
                  <span style={{ fontSize: 12, color: '#64748b', fontWeight: 500 }}>
                    Durasi: {duration(formData.departure_time, formData.arrival_time) ?? '—'}
                  </span>
                </div>
              )}

              <div style={{ ...S.divider, margin: '4px 0 16px' }} />

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" style={S.btnSecondary} onClick={closeModal}>Batal</button>
                <button type="submit" style={{ ...S.btnPrimary, opacity: submitting ? 0.7 : 1 }}
                  disabled={submitting}>
                  <i className={`ti ${submitting ? 'ti-loader-2' : 'ti-check'}`} style={{ fontSize: 13 }} />
                  {submitting ? 'Menyimpan...' : editItem ? 'Simpan Perubahan' : 'Tambah Jadwal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MAIN PAGE ── */}
      <div style={S.outer}>
        <div style={S.inner}>

          {/* Header — sama persis dengan user schedule */}
          <div style={S.head}>
            <div>
              <h2 style={S.title}>Manajemen Jadwal</h2>
              <p style={S.sub}>{schedules.length} jadwal terdaftar</p>
            </div>
            <button style={S.btnPrimary} onClick={openAdd}>
              <i className="ti ti-plus" style={{ fontSize: 13 }} /> Tambah Jadwal
            </button>
          </div>

          {/* Day filter bar — sama dengan user schedule day picker */}
          <div style={S.dayBar}>
            <button
              className={`as-day-filter${filterDay === 'ALL' ? ' as-active' : ''}`}
              style={S.dayBtn}
            onClick={() => setFilterDay('ALL')}
            >
              Semua
            </button>
            {DAY_OPTIONS.map(d => (
              <button
                key={d.value}
                className={`as-day-filter${filterDay === d.value ? ' as-active' : ''}`}
                style={S.dayBtn}
                onClick={() => setFilterDay(d.value)}
              >
                {d.label}
              </button>
            ))}
          </div>

          {/* Active label row */}
          <div style={S.labelRow}>
            <span style={S.labelDay}>
              {filterDay === 'ALL' ? 'Semua Hari' : DAY_ID[filterDay]}
            </span>
            <span style={S.countChip}>{displayed.length} jadwal</span>
          </div>

          {/* Cards */}
          {displayed.length === 0 ? (
            <div style={S.empty}>
              <i className="ti ti-calendar-off" style={{ fontSize: 28, color: '#cbd5e1' }} aria-hidden="true" />
              <p style={{ color: '#94a3b8', fontSize: 13, margin: '8px 0 16px' }}>
                {filterDay === 'ALL'
                  ? 'Belum ada jadwal. Klik "Tambah Jadwal" untuk memulai.'
                  : `Tidak ada jadwal untuk hari ${DAY_ID[filterDay]}.`}
              </p>
              <button style={S.btnPrimary} onClick={openAdd}>
                <i className="ti ti-plus" style={{ fontSize: 13 }} /> Tambah Jadwal
              </button>
            </div>
          ) : (
            <div style={S.grid}>
              {displayed.map(item => {
                const dur = duration(item.departure_time, item.arrival_time);
                return (
                  <div key={item.id} className="as-card" style={S.card}>

                    {/* Card top */}
                    <div style={S.cardTop}>
                      <p style={S.cardTitle}>
                        {item.route_name}
                        {item.route_code && (
                          <span style={S.routeCode}> ({item.route_code})</span>
                        )}
                      </p>
                    </div>

                    <div style={S.cardDivider} />

                    {/* Card body — sama struktur detail dengan user schedule */}
                    <div style={S.cardBody}>
                      <div style={S.detail}>
                        <i className="ti ti-clock" style={S.detailIcon} aria-hidden="true" />
                        <span style={S.detailLabel}>Jam operasional</span>
                        <span style={S.detailValue}>
                          {formatTime(item.departure_time)} – {formatTime(item.arrival_time)}
                          {dur && <span style={{ color: '#94a3b8', fontWeight: 400 }}> ({dur})</span>}
                        </span>
                      </div>
                      <div style={S.detail}>
                        <i className="ti ti-calendar" style={S.detailIcon} aria-hidden="true" />
                        <span style={S.detailLabel}>Hari</span>
                        <span style={S.detailValue}>{DAY_ID[item.day_of_week] ?? item.day_of_week}</span>
                      </div>
                    </div>

                    {/* Card footer actions */}
                    <div style={S.cardFooter}>
                      <button
                        className="as-edit-btn"
                        style={S.actionBtn}
                        onClick={() => openEdit(item)}
                      >
                        <i className="ti ti-pencil" style={{ fontSize: 12 }} /> Edit
                      </button>
                      <div style={{ width: '0.5px', background: '#f1f5f9', alignSelf: 'stretch' }} />
                      <button
                        className="as-del-btn"
                        style={S.actionBtn}
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                      >
                        <i className={`ti ${deletingId === item.id ? 'ti-loader-2' : 'ti-trash'}`} style={{ fontSize: 12 }} />
                        {deletingId === item.id ? 'Hapus...' : 'Hapus'}
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Ghost add card */}
              <button className="as-add-card" style={S.addCard} onClick={openAdd}>
                <i className="ti ti-plus" style={{ fontSize: 20, color: '#cbd5e1' }} />
                <span style={{ fontSize: 13, color: '#94a3b8', marginTop: 6 }}>Tambah Jadwal</span>
              </button>
            </div>
          )}

        </div>
      </div>
    </>
  );
}

/* ── Styles — mengikuti tema user schedule ──────────────────────── */
const S = {
  /* Layout */
  outer:      { fontFamily: "'Inter','Segoe UI',sans-serif", color: '#1e293b', padding: '32px 20px' },
  inner:      { maxWidth: 860, margin: '0 auto' },
  loadingBox: { display: 'flex', alignItems: 'center', gap: 10, padding: '40px 0' },

  /* Error */
  errorBox:  { background: '#fff', borderRadius: 12, border: '0.5px solid #fecaca', padding: '48px 20px', textAlign: 'center' },
  retryBtn:  { display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: 'inherit', fontSize: 13, fontWeight: 500, color: '#0f172a', background: '#f1f5f9', border: '0.5px solid #e2e8f0', borderRadius: 8, padding: '8px 16px', cursor: 'pointer' },

  /* Header */
  head:  { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 24, flexWrap: 'wrap' },
  title: { fontSize: 22, fontWeight: 600, color: '#0f172a', margin: '0 0 4px' },
  sub:   { fontSize: 14, color: '#64748b', margin: 0 },

  /* Day bar — identik dengan user schedule */
  dayBar:       { display: 'flex', gap: 6, marginBottom: 20, background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 10, padding: 5, flexWrap: 'wrap' },
  dayBtn:       { flex: 1, fontFamily: 'inherit', fontSize: 13, fontWeight: 500, padding: '8px 10px', borderRadius: 7, border: 'none', background: 'transparent', color: '#64748b', cursor: 'pointer', position: 'relative', transition: 'all 0.15s', whiteSpace: 'nowrap' },

  /* Label row — identik dengan user schedule */
  labelRow:  { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 },
  labelDay:  { fontSize: 15, fontWeight: 600, color: '#0f172a' },
  countChip: { fontSize: 11, fontWeight: 500, background: '#FAEEDA', color: '#854F0B', border: '0.5px solid #FAC775', borderRadius: 20, padding: '2px 9px' },

  /* Grid / cards — identik dengan user schedule */
  grid:        { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 },
  card:        { background: '#fff', borderRadius: 12, border: '0.5px solid #e2e8f0', overflow: 'hidden', display: 'flex', flexDirection: 'column' },
  cardTop:     { padding: '16px 18px 14px' },
  cardTitle:   { fontSize: 14, fontWeight: 600, color: '#0f172a', lineHeight: 1.4, margin: 0 },
  routeCode:   { fontWeight: 400, color: '#64748b' },
  cardDivider: { height: '0.5px', background: '#f1f5f9' },
  cardBody:    { padding: '12px 18px 16px', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 },

  /* Detail row — identik dengan user schedule */
  detail:      { display: 'flex', alignItems: 'center', gap: 10 },
  detailIcon:  { fontSize: 14, color: '#94a3b8', flexShrink: 0, width: 16 },
  detailLabel: { fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8', minWidth: 108 },
  detailValue: { fontSize: 13, color: '#0f172a', fontWeight: 500 },

  /* Card footer actions */
  cardFooter: { display: 'flex', borderTop: '0.5px solid #f1f5f9' },
  actionBtn:  { flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontFamily: 'inherit', fontSize: 12, fontWeight: 500, color: '#64748b', background: 'transparent', border: 'none', padding: '10px 0', cursor: 'pointer', transition: 'all 0.15s' },

  /* Ghost add card */
  addCard: { background: '#f8fafc', borderRadius: 12, border: '1.5px dashed #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 160, cursor: 'pointer', transition: 'border-color 0.2s', fontFamily: 'inherit' },

  /* Empty state */
  empty: { background: '#fff', borderRadius: 12, border: '0.5px solid #e2e8f0', padding: '48px 20px', textAlign: 'center' },

  /* Buttons */
  btnPrimary:   { display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: 'inherit', fontSize: 13, fontWeight: 600, color: '#fff', background: '#0f172a', border: 'none', borderRadius: 9, padding: '10px 18px', cursor: 'pointer' },
  btnSecondary: { display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: 'inherit', fontSize: 13, fontWeight: 500, color: '#374151', background: '#f1f5f9', border: '0.5px solid #e2e8f0', borderRadius: 9, padding: '10px 18px', cursor: 'pointer' },

  /* Modal */
  overlay:     { position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 },
  modalBox:    { background: '#fff', borderRadius: 16, width: '100%', maxWidth: 560, boxShadow: '0 20px 60px rgba(0,0,0,0.12)', overflow: 'hidden' },
  modalHeader: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '20px 24px' },
  modalTitle:  { fontSize: 16, fontWeight: 600, color: '#0f172a', margin: '0 0 2px' },
  modalSub:    { fontSize: 12, color: '#94a3b8', margin: 0 },
  closeBtn:    { width: 30, height: 30, borderRadius: 8, border: '0.5px solid #e2e8f0', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#64748b', flexShrink: 0 },
  modalBody:   { padding: '20px 24px 24px' },

  divider:  { height: '0.5px', background: '#f1f5f9' },
  formRow:  { display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 14 },
  label:    { display: 'block', fontSize: 11, fontWeight: 600, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 },
  input:    { width: '100%', fontFamily: 'inherit', fontSize: 13, color: '#0f172a', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '9px 12px', transition: 'border-color 0.15s, box-shadow 0.15s' },
  durationPreview: { display: 'inline-flex', alignItems: 'center', gap: 6, background: '#f8fafc', border: '0.5px solid #e2e8f0', borderRadius: 8, padding: '6px 12px', marginBottom: 14 },
};
import { useState, useEffect } from 'react';
import { reportService, routeService } from '../../services';

// ── Badge config ─────────────────────────────────────────────────────────────
const INCIDENT_TYPES = {
  delay:     { label: 'Keterlambatan', color: '#b45309', bg: '#fef3c7', border: '#fcd34d' },
  accident:  { label: 'Kecelakaan',    color: '#991b1b', bg: '#fee2e2', border: '#fca5a5' },
  breakdown: { label: 'Kendaraan Rusak', color: '#065f46', bg: '#d1fae5', border: '#6ee7b7' },
  traffic:   { label: 'Kemacetan',     color: '#3730a3', bg: '#e0e7ff', border: '#a5b4fc' },
  other:     { label: 'Lainnya',       color: '#374151', bg: '#f3f4f6', border: '#d1d5db' },
};

const IncidentBadge = ({ type }) => {
  const t = INCIDENT_TYPES[type] || INCIDENT_TYPES.other;
  return (
    <span style={{
      display: 'inline-block', padding: '2px 9px', borderRadius: 20,
      fontSize: 11, fontWeight: 700, letterSpacing: '0.04em', whiteSpace: 'nowrap',
      color: t.color, background: t.bg, border: `1px solid ${t.border}`,
    }}>
      {t.label}
    </span>
  );
};

// ── Detail Modal ──────────────────────────────────────────────────────────────
const DetailModal = ({ report, onClose, onDelete }) => {
  if (!report) return null;
  return (
    <div style={S.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={S.modal}>
        <div style={S.modalHeader}>
          <span style={S.modalTitle}>{report.title}</span>
          <button style={S.modalClose} onClick={onClose}>✕</button>
        </div>
        <div style={S.modalBody}>
          {[
            ['Rute',          report.route_name || report.route_id],
            ['Jenis Kendala', <IncidentBadge type={report.incident_type} />],
            ['Tanggal',       report.created_at?.slice(0, 10) || '—'],
            ['Deskripsi',     report.description],
          ].map(([label, value]) => (
            <div key={label} style={S.detailRow}>
              <span style={S.detailLabel}>{label}</span>
              <span style={S.detailValue}>{value}</span>
            </div>
          ))}
          {report.file_url && (
            <div style={S.detailRow}>
              <span style={S.detailLabel}>Bukti</span>
              <a href={report.file_url} target="_blank" rel="noreferrer" style={{ color: '#2563eb', fontSize: 13 }}>
                Lihat File
              </a>
            </div>
          )}
        </div>
        <div style={S.modalFooter}>
          <button style={S.btnCancel} onClick={onClose}>Tutup</button>
          <button style={S.btnDel} onClick={() => onDelete(report.id)}>Hapus</button>
        </div>
      </div>
    </div>
  );
};

// ── Create Modal ──────────────────────────────────────────────────────────────
const CreateModal = ({ routes, onClose, onSubmit }) => {
  const [form, setForm] = useState({ title: '', description: '', incident_type: 'other', route_id: '' });
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (f && f.size > 10 * 1024 * 1024) { setError('File maksimal 10MB'); return; }
    setFile(f);
  };

  const submit = async () => {
    if (!form.title || !form.description || !form.route_id) {
      setError('Judul, rute, dan deskripsi harus diisi');
      return;
    }
    setLoading(true);
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    if (file) data.append('file', file);
    try {
      await onSubmit(data);
      onClose();
    } catch (e) {
      setError(e.response?.data?.message || 'Gagal mengirim laporan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={S.modal}>
        <div style={S.modalHeader}>
          <span style={S.modalTitle}>Tambah Laporan</span>
          <button style={S.modalClose} onClick={onClose}>✕</button>
        </div>
        <div style={S.modalBody}>
          {error && <div style={S.errorBox}>{error}</div>}
          {[
            { label: 'Rute yang Bermasalah', el: (
              <select name="route_id" value={form.route_id} onChange={change} style={S.input}>
                <option value="">-- Pilih Rute --</option>
                {routes.map(r => (
                  <option key={r.id} value={r.id}>{r.name} ({r.origin_name} → {r.destination_name})</option>
                ))}
              </select>
            )},
            { label: 'Jenis Kendala', el: (
              <select name="incident_type" value={form.incident_type} onChange={change} style={S.input}>
                {Object.entries(INCIDENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            )},
            { label: 'Judul Laporan', el: (
              <input name="title" value={form.title} onChange={change} placeholder="Contoh: Bus terputus dari rute utama" style={S.input} />
            )},
            { label: 'Deskripsi Detail', el: (
              <textarea name="description" value={form.description} onChange={change} rows={4} placeholder="Jelaskan kendala secara detail..." style={{ ...S.input, resize: 'vertical' }} />
            )},
            { label: 'Upload Bukti (JPG/PNG/PDF, maks 10MB)', el: (
              <>
                <input type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={handleFile} style={{ fontSize: 13 }} />
                {file && <p style={{ fontSize: 12, color: '#27ae60', marginTop: 4 }}>✓ {file.name}</p>}
              </>
            )},
          ].map(({ label, el }) => (
            <div key={label} style={S.formGroup}>
              <label style={S.formLabel}>{label}</label>
              {el}
            </div>
          ))}
        </div>
        <div style={S.modalFooter}>
          <button style={S.btnCancel} onClick={onClose}>Batal</button>
          <button style={{ ...S.btnCreate, opacity: loading ? 0.7 : 1 }} onClick={submit} disabled={loading}>
            {loading ? 'Mengirim...' : 'Kirim Laporan'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────
export default function AdminReportTable() {
  const [reports, setReports]         = useState([]);
  const [routes, setRoutes]           = useState([]);
  const [search, setSearch]           = useState('');
  const [selected, setSelected]       = useState(null); // detail modal
  const [showCreate, setShowCreate]   = useState(false);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
        const [rRes, routeRes] = await Promise.all([
        reportService.getReports(),
        routeService.getAllRoutes(200),
        ]);
      setReports(rRes.data.data || []);
      setRoutes(routeRes.data.data || []);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin hapus laporan ini?')) return;
    await reportService.deleteReport(id);
    setSelected(null);
    loadAll();
  };

  const handleCreate = async (formData) => {
    await reportService.createReport(formData);
    loadAll();
  };

  const filtered = reports.filter(r =>
    !search || r.title?.toLowerCase().includes(search.toLowerCase()) ||
    r.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <style>{`
        .rpt-row:hover td { background: #f8fafc !important; }
        .rpt-row td { transition: background 0.1s; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 3px; }
      `}</style>

      <div style={S.page}>
        <h2 style={S.heading}>Kelola Laporan</h2>

        {/* Toolbar */}
        <div style={S.toolbar}>
          <div style={{ position: 'relative' }}>
            <span style={S.searchIcon}>🔍</span>
            <input
              style={S.searchInput}
              placeholder="Cari judul laporan..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button style={S.btnCreate} onClick={() => setShowCreate(true)}>
            + Tambah Laporan
          </button>
        </div>

        {/* Table card */}
        <div style={S.card}>
          <div style={S.tableHeader}>
            <span style={S.tableTitle}>Daftar Laporan</span>
            <span style={S.countBadge}>{filtered.length} laporan</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={S.table}>
              <thead>
                <tr>
                  {['Judul', 'Rute', 'Jenis Kendala', 'Deskripsi', 'Tanggal', 'Aksi'].map(h => (
                    <th key={h} style={S.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} style={S.empty}>Memuat data...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={6} style={S.empty}>Tidak ada laporan ditemukan.</td></tr>
                ) : filtered.map(r => (
                  <tr key={r.id} className="rpt-row">
                    <td style={{ ...S.td, fontWeight: 600, maxWidth: 150, ...S.ellipsis }}>{r.title}</td>
                    <td style={{ ...S.td, fontSize: 12, color: '#64748b', maxWidth: 140, ...S.ellipsis }}>
                      {r.route_name || r.route_id}
                    </td>
                    <td style={S.td}><IncidentBadge type={r.incident_type} /></td>
                    <td style={{ ...S.td, fontSize: 12, color: '#64748b', maxWidth: 200, ...S.ellipsis }}>
                      {r.description}
                    </td>
                    <td style={{ ...S.td, fontSize: 12, color: '#94a3b8', whiteSpace: 'nowrap' }}>
                      {r.created_at?.slice(0, 10) || '—'}
                    </td>
                    <td style={{ ...S.td, whiteSpace: 'nowrap' }}>
                      <button style={S.btnDetail} onClick={() => setSelected(r)}>Detail</button>
                      <button style={S.btnDel} onClick={() => handleDelete(r.id)}>Hapus</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selected && (
        <DetailModal report={selected} onClose={() => setSelected(null)} onDelete={handleDelete} />
      )}
      {showCreate && (
        <CreateModal routes={routes} onClose={() => setShowCreate(false)} onSubmit={handleCreate} />
      )}
    </>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const S = {
  page:       { fontFamily: "'Inter','Segoe UI',sans-serif", background: '#f1f5f9', minHeight: '100vh', padding: '28px 32px 48px', color: '#1e293b' },
  heading:    { fontSize: 20, fontWeight: 700, color: '#0f172a', marginBottom: 20, marginTop: 0, letterSpacing: '-0.01em' },
  toolbar:    { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 },
  searchIcon: { position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: '#94a3b8' },
  searchInput:{ background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 8, padding: '7px 12px 7px 34px', fontSize: 13, fontFamily: 'inherit', outline: 'none', width: 220 },
  btnCreate:  { background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer' },
  card:       { background: '#fff', borderRadius: 12, border: '1.5px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' },
  tableHeader:{ padding: '14px 18px', borderBottom: '1.5px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  tableTitle: { fontSize: 14, fontWeight: 700, color: '#0f172a' },
  countBadge: { fontSize: 11, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 20, padding: '2px 10px', color: '#64748b', fontWeight: 600 },
  table:      { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
  th:         { padding: '9px 16px', textAlign: 'left', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#94a3b8', background: '#f8fafc', borderBottom: '1.5px solid #e2e8f0', whiteSpace: 'nowrap' },
  td:         { padding: '11px 16px', borderBottom: '1px solid #f8fafc', verticalAlign: 'middle', color: '#374151' },
  ellipsis:   { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  empty:      { textAlign: 'center', padding: '40px', color: '#94a3b8', fontSize: 13 },
  btnDetail:  { fontSize: 11, padding: '4px 10px', borderRadius: 6, border: '1.5px solid #e2e8f0', background: '#fff', color: '#374151', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, marginRight: 6 },
  btnDel:     { fontSize: 11, padding: '4px 10px', borderRadius: 6, border: '1.5px solid #fca5a5', background: '#fff1f2', color: '#dc2626', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 },
  overlay:    { position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  modal:      { background: '#fff', borderRadius: 14, border: '1.5px solid #e2e8f0', width: 480, maxWidth: '95vw', boxShadow: '0 8px 32px rgba(0,0,0,0.14)' },
  modalHeader:{ padding: '18px 20px 14px', borderBottom: '1.5px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { fontSize: 16, fontWeight: 700, color: '#0f172a' },
  modalClose: { background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: '#94a3b8', lineHeight: 1 },
  modalBody:  { padding: '20px' },
  modalFooter:{ padding: '14px 20px', borderTop: '1.5px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end', gap: 8 },
  detailRow:  { display: 'flex', gap: 8, marginBottom: 14 },
  detailLabel:{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8', minWidth: 110, paddingTop: 1 },
  detailValue:{ fontSize: 13, color: '#374151', flex: 1, lineHeight: 1.5 },
  formGroup:  { marginBottom: 14 },
  formLabel:  { display: 'block', fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#64748b', marginBottom: 5 },
  input:      { width: '100%', background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 8, padding: '8px 12px', fontSize: 13, fontFamily: 'inherit', color: '#374151', outline: 'none', boxSizing: 'border-box' },
  btnCancel:  { background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer', color: '#374151' },
  errorBox:   { background: '#fff1f2', border: '1px solid #fca5a5', borderRadius: 8, padding: '8px 12px', fontSize: 13, color: '#dc2626', marginBottom: 14 },
};
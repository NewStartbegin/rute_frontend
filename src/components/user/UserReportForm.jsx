import { useState, useEffect } from 'react';
import { reportService, routeService } from '../../services';

const INCIDENT_TYPES = [
  { value: 'delay',     label: 'Keterlambatan', color: '#EF9F27' },
  { value: 'accident',  label: 'Kecelakaan',    color: '#E24B4A' },
  { value: 'breakdown', label: 'Kendaraan rusak', color: '#639922' },
  { value: 'traffic',   label: 'Kemacetan',     color: '#378ADD' },
  { value: 'other',     label: 'Lainnya',       color: '#888780', full: true },
];

export default function Report() {
  const [routes, setRoutes] = useState([]);
  const [formData, setFormData] = useState({ title: '', description: '', incident_type: 'other', route_id: '' });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    routeService.getAllRoutes(50)
      .then(res => setRoutes(res?.data?.data || []))
      .catch(() => setError('Gagal memuat data rute'));
  }, []);

  const handleInput = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) { setError('Ukuran file maksimal 10MB'); return; }
    setFile(f);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.route_id) {
      setError('Judul, deskripsi, dan rute harus diisi');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([k, v]) => data.append(k, v));
      if (file) data.append('file', file);
      await reportService.createReport(data);
      setSuccess('Laporan berhasil dikirim. Terima kasih atas laporannya!');
      setFormData({ title: '', description: '', incident_type: 'other', route_id: '' });
      setFile(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mengirim laporan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.x/tabler-icons.min.css');
        .rp-select:focus, .rp-input:focus, .rp-textarea:focus { border-color: #94a3b8; }
        .rp-type-opt:hover { border-color: #94a3b8; }
        .rp-upload-area:hover { border-color: #94a3b8; }
      `}</style>

      <div style={S.page}>
        <div style={S.pageHeader}>
          <h1 style={S.pageTitle}>Lapor kendala transportasi</h1>
          <p style={S.pageSub}>Bantu kami meningkatkan layanan dengan melaporkan kendala yang Anda temukan.</p>
        </div>

        <div style={S.layout}>
          {/* ── Form utama ── */}
          <div style={S.card}>
            <div style={S.cardHead}>
              <p style={S.cardTitle}>Detail laporan</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={S.cardBody}>
                {error   && <div style={S.alertDanger}><i className="ti ti-alert-circle" style={{ fontSize: 15 }} aria-hidden="true" />{error}</div>}
                {success && <div style={S.alertSuccess}><i className="ti ti-circle-check" style={{ fontSize: 15 }} aria-hidden="true" />{success}</div>}

                {/* Rute */}
                <div style={S.group}>
                  <label style={S.label}>Rute yang bermasalah</label>
                  <div style={S.selectWrap}>
                    <select className="rp-select" name="route_id" value={formData.route_id} onChange={handleInput} required style={S.select}>
                      <option value="">— Pilih rute —</option>
                      {routes.map(r => (
                        <option key={r.id} value={r.id}>{r.name} ({r.origin_name} → {r.destination_name})</option>
                      ))}
                    </select>
                    <i className="ti ti-chevron-down" style={S.chevron} aria-hidden="true" />
                  </div>
                </div>

                {/* Jenis kendala — pill selector */}
                <div style={S.group}>
                  <label style={S.label}>Jenis kendala</label>
                  <div style={S.typeGrid}>
                    {INCIDENT_TYPES.map(t => (
                      <button
                        key={t.value}
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, incident_type: t.value }))}
                        style={{
                          ...S.typeOpt,
                          ...(t.full ? { gridColumn: 'span 2' } : {}),
                          borderColor: formData.incident_type === t.value ? t.color : '#e2e8f0',
                          background:  formData.incident_type === t.value ? `${t.color}15` : '#f8fafc',
                          color:       formData.incident_type === t.value ? t.color : '#64748b',
                        }}
                      >
                        <span style={{ ...S.typeDot, background: t.color }} />
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Judul */}
                <div style={S.group}>
                  <label style={S.label}>Judul laporan</label>
                  <input
                    className="rp-input"
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInput}
                    placeholder="Contoh: Bus terputus dari rute utama"
                    required
                    style={S.input}
                  />
                </div>

                {/* Deskripsi */}
                <div style={S.group}>
                  <label style={S.label}>Deskripsi detail</label>
                  <textarea
                    className="rp-textarea"
                    name="description"
                    value={formData.description}
                    onChange={handleInput}
                    placeholder="Jelaskan kendala yang Anda alami secara detail..."
                    rows={5}
                    required
                    style={S.textarea}
                  />
                </div>

                {/* Upload */}
                <div style={S.group}>
                  <label style={S.label}>Bukti pendukung</label>
                  <label className="rp-upload-area" style={S.uploadArea}>
                    <input type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={handleFileChange} style={{ display: 'none' }} />
                    <i className="ti ti-cloud-upload" style={{ fontSize: 24, color: '#94a3b8' }} aria-hidden="true" />
                    {file
                      ? <span style={{ fontSize: 13, color: '#1D9E75', fontWeight: 500 }}>{file.name}</span>
                      : <span style={{ fontSize: 13, color: '#64748b' }}>Klik untuk memilih file</span>
                    }
                    <span style={{ fontSize: 11, color: '#94a3b8' }}>JPG, PNG, atau PDF — maksimal 10MB</span>
                  </label>
                </div>
              </div>

              <div style={S.footer}>
                <span style={S.footerHint}>Semua laporan ditinjau oleh tim kami</span>
                <button
                  type="submit"
                  disabled={loading}
                  style={{ ...S.btnSubmit, opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
                >
                  {loading ? (
                    <><i className="ti ti-loader-2" style={{ fontSize: 15 }} aria-hidden="true" />Mengirim...</>
                  ) : (
                    <><i className="ti ti-send" style={{ fontSize: 15 }} aria-hidden="true" />Kirim laporan</>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* ── Sidebar ── */}
          <div style={S.sidebar}>
            <div style={S.infoCard}>
              <p style={S.infoTitle}>
                <i className="ti ti-info-circle" style={{ fontSize: 16, color: '#94a3b8' }} aria-hidden="true" />
                Panduan pelaporan
              </p>
              <div style={S.infoList}>
                {[
                  'Pilih rute yang paling terdampak oleh kendala.',
                  'Deskripsikan kejadian secara jelas dan objektif.',
                  'Lampirkan foto atau dokumen jika tersedia.',
                  'Laporan palsu dapat dikenakan sanksi.',
                ].map(t => (
                  <div key={t} style={S.infoItem}>
                    <i className="ti ti-check" style={{ fontSize: 14, color: '#94a3b8', marginTop: 1, flexShrink: 0 }} aria-hidden="true" />
                    <span>{t}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={S.infoCard}>
              <p style={S.infoTitle}>
                <i className="ti ti-tag" style={{ fontSize: 16, color: '#94a3b8' }} aria-hidden="true" />
                Jenis kendala
              </p>
              <div style={S.badgeList}>
                {INCIDENT_TYPES.map(t => (
                  <div key={t.value} style={S.badgeRow}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: t.color, flexShrink: 0, display: 'inline-block' }} />
                    <span style={{ fontSize: 13, color: '#475569' }}>{t.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

const S = {
  page:        { fontFamily: "'Inter','Segoe UI',sans-serif", background: '#f1f5f9', minHeight: '100vh', padding: '32px 24px 56px' },
  pageHeader:  { marginBottom: 24, maxWidth: 1200, margin: '0 auto 24px' },
  pageTitle:   { fontSize: 22, fontWeight: 600, color: '#0f172a', margin: '0 0 6px' },
  pageSub:     { fontSize: 14, color: '#64748b', margin: 0 },
  layout:      { display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20, alignItems: 'start', maxWidth: 1200, margin: '0 auto' },
  card:        { background: '#fff', borderRadius: 12, border: '0.5px solid #e2e8f0', overflow: 'hidden' },
  cardHead:    { padding: '18px 24px', borderBottom: '0.5px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: 10 },
  cardIcon:    { width: 34, height: 34, borderRadius: 8, background: '#f8fafc', border: '0.5px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardTitle:   { fontSize: 14, fontWeight: 600, color: '#0f172a', margin: 0 },
  cardBody:    { padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 },
  alertDanger: { display: 'flex', alignItems: 'center', gap: 8, background: '#fff1f2', border: '0.5px solid #fca5a5', color: '#dc2626', borderRadius: 8, padding: '9px 12px', fontSize: 13 },
  alertSuccess:{ display: 'flex', alignItems: 'center', gap: 8, background: '#f0fdf4', border: '0.5px solid #86efac', color: '#16a34a', borderRadius: 8, padding: '9px 12px', fontSize: 13 },
  group:       { display: 'flex', flexDirection: 'column', gap: 6 },
  label:       { fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b' },
  selectWrap:  { position: 'relative' },
  select:      { width: '100%', appearance: 'none', WebkitAppearance: 'none', background: '#f8fafc', border: '0.5px solid #e2e8f0', borderRadius: 8, padding: '10px 36px 10px 14px', fontSize: 14, color: '#1e293b', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', cursor: 'pointer' },
  chevron:     { position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 13, color: '#94a3b8', pointerEvents: 'none' },
  input:       { background: '#f8fafc', border: '0.5px solid #e2e8f0', borderRadius: 8, padding: '10px 14px', fontSize: 14, color: '#1e293b', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', width: '100%' },
  textarea:    { background: '#f8fafc', border: '0.5px solid #e2e8f0', borderRadius: 8, padding: '10px 14px', fontSize: 14, color: '#1e293b', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', width: '100%', resize: 'vertical', lineHeight: 1.6 },
  typeGrid:    { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 },
  typeOpt:     { border: '0.5px solid #e2e8f0', borderRadius: 8, padding: '10px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontFamily: 'inherit', transition: 'all 0.1s', background: '#f8fafc' },
  typeDot:     { width: 8, height: 8, borderRadius: '50%', flexShrink: 0 },
  uploadArea:  { border: '0.5px dashed #e2e8f0', borderRadius: 8, padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, cursor: 'pointer', background: '#f8fafc', transition: 'border-color 0.15s' },
  footer:      { padding: '14px 24px', borderTop: '0.5px solid #f1f5f9', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  footerHint:  { fontSize: 12, color: '#94a3b8' },
  btnSubmit:   { background: '#0f172a', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 8, transition: 'opacity 0.15s' },
  sidebar:     { display: 'flex', flexDirection: 'column', gap: 12 },
  infoCard:    { background: '#fff', borderRadius: 12, border: '0.5px solid #e2e8f0', padding: '18px 20px' },
  infoTitle:   { fontSize: 13, fontWeight: 600, color: '#0f172a', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 7 },
  infoList:    { display: 'flex', flexDirection: 'column', gap: 10 },
  infoItem:    { display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13, color: '#475569', lineHeight: 1.5 },
  badgeList:   { display: 'flex', flexDirection: 'column', gap: 8 },
  badgeRow:    { display: 'flex', alignItems: 'center', gap: 8 },
};
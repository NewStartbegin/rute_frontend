import { useState, useEffect } from 'react';
import { reportService } from '../../services';

export default function AdminIncidentReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadReports();
  }, [filterStatus]);

  const loadReports = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = filterStatus !== 'all' ? { status: filterStatus } : {};
      const { data } = await reportService.getReports(params);
      setReports(data.data ?? []);
      // Auto-select first report
      if (data.data?.length > 0 && !selectedReportId) {
        setSelectedReportId(data.data[0].id);
      }
    } catch (err) {
      console.error('Gagal memuat laporan:', err);
      setError('Gagal memuat laporan kendala');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (reportId, newStatus) => {
    try {
      await reportService.updateReportStatus(reportId, newStatus);
      setReports(reports.map(r => r.id === reportId ? { ...r, status: newStatus } : r));
    } catch (err) {
      console.error('Gagal update status:', err);
      alert('Gagal update status laporan');
    }
  };

  const handleApprove = async (reportId) => {
    try {
      await reportService.approveReport(reportId);
      loadReports();
      setSelectedReportId(null);
    } catch (err) {
      console.error('Gagal approve:', err);
      alert('Gagal approve laporan');
    }
  };

  const handleReject = async (reportId) => {
    try {
      await reportService.rejectReport(reportId);
      loadReports();
      setSelectedReportId(null);
    } catch (err) {
      console.error('Gagal reject:', err);
      alert('Gagal reject laporan');
    }
  };

  const handleDelete = async (reportId) => {
    if (!window.confirm('Hapus laporan ini?')) return;
    try {
      await reportService.deleteReport(reportId);
      setReports(reports.filter(r => r.id !== reportId));
      setSelectedReportId(null);
    } catch (err) {
      console.error('Gagal hapus:', err);
      alert('Gagal hapus laporan');
    }
  };

  const selectedReport = reports.find(r => r.id === selectedReportId);

  const filteredReports = reports.filter(report =>
    report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusIcon = (status) => {
    const icons = {
      new: '🆕',
      in_progress: '⚙️',
      resolved: '✅',
      rejected: '❌'
    };
    return icons[status] || '•';
  };

  const getStatusColor = (status) => {
    const colors = {
      new: '#0277bd',
      in_progress: '#f57c00',
      resolved: '#388e3c',
      rejected: '#d32f2f'
    };
    return colors[status] || '#666';
  };

  if (loading) return <div className="loading">⏳ Memuat laporan...</div>;
  if (error) return <div className="error-box">{error}</div>;

  return (
    <div className="admin-section reports-section">
      <h2>📋 Laporan Kendala Pengguna</h2>

      <div className="reports-container">
        {/* LEFT PANEL - List */}
        <div className="reports-list-panel">
          <div className="list-controls">
            <input
              type="text"
              placeholder="🔍 Cari laporan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input search-input"
            />
            
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input filter-select"
            >
              <option value="all">📊 Semua Status</option>
              <option value="new">🆕 Baru</option>
              <option value="in_progress">⚙️ Sedang Diproses</option>
              <option value="resolved">✅ Selesai</option>
              <option value="rejected">❌ Ditolak</option>
            </select>
          </div>

          <div className="reports-list">
            {filteredReports.length === 0 ? (
              <div className="empty-state">
                <p>📭 Tidak ada laporan</p>
                <small>{searchTerm ? 'Coba ubah pencarian' : 'Pilih filter yang berbeda'}</small>
              </div>
            ) : (
              filteredReports.map(report => (
                <div
                  key={report.id}
                  className={`report-list-item ${selectedReportId === report.id ? 'selected' : ''}`}
                  onClick={() => setSelectedReportId(report.id)}
                >
                  <div className="list-item-header">
                    <span className="status-icon" style={{ color: getStatusColor(report.status) }}>
                      {getStatusIcon(report.status)}
                    </span>
                    <div className="list-item-text">
                      <h4>{report.title}</h4>
                      <small className="list-date">
                        {new Date(report.created_at).toLocaleDateString('id-ID')}
                      </small>
                    </div>
                  </div>
                  <p className="list-preview">{report.description.substring(0, 60)}...</p>
                </div>
              ))
            )}
          </div>

          <div className="list-footer">
            <small>Total: {filteredReports.length} laporan</small>
          </div>
        </div>

        {/* RIGHT PANEL - Detail */}
        <div className="reports-detail-panel">
          {selectedReport ? (
            <div className="detail-content">
              <div className="detail-header">
                <div>
                  <h3>{selectedReport.title}</h3>
                  <div className="detail-meta">
                    <span className="detail-badge" style={{ backgroundColor: getStatusColor(selectedReport.status) }}>
                      {getStatusIcon(selectedReport.status)} {selectedReport.status.replace('_', ' ').toUpperCase()}
                    </span>
                    <span className="detail-id">ID: #{selectedReport.id}</span>
                    <span className="detail-date">
                      📅 {new Date(selectedReport.created_at).toLocaleDateString('id-ID', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="detail-body">
                <div className="detail-row">
                  <label>👤 Pengguna:</label>
                  <span>{selectedReport.user_id ? `ID: ${selectedReport.user_id}` : 'Anonim'}</span>
                </div>

                <div className="detail-row">
                  <label>🚌 Rute:</label>
                  <span>ID Rute: {selectedReport.route_id}</span>
                </div>

                <div className="detail-row">
                  <label>📝 Tipe Kendala:</label>
                  <span className="incident-type">{selectedReport.incident_type}</span>
                </div>

                <div className="detail-section">
                  <label>📄 Deskripsi Lengkap:</label>
                  <div className="description-box">
                    {selectedReport.description}
                  </div>
                </div>

                {selectedReport.file_url && (
                  <div className="detail-section">
                    <label>📎 File Lampiran:</label>
                    <div className="file-box">
                      <span className="file-icon">📁</span>
                      <div className="file-info">
                        <p className="file-name">{selectedReport.file_name}</p>
                        <small className="file-size">
                          {(selectedReport.file_size / 1024).toFixed(1)} KB
                        </small>
                      </div>
                      <a 
                        href={selectedReport.file_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="btn btn-primary-small"
                      >
                        Download
                      </a>
                    </div>
                  </div>
                )}

                <div className="detail-section">
                  <label>🔄 Ubah Status:</label>
                  <select 
                    value={selectedReport.status} 
                    onChange={(e) => handleStatusChange(selectedReport.id, e.target.value)}
                    className="status-select"
                  >
                    <option value="new">🆕 Baru</option>
                    <option value="in_progress">⚙️ Sedang Diproses</option>
                    <option value="resolved">✅ Selesai</option>
                    <option value="rejected">❌ Ditolak</option>
                  </select>
                </div>
              </div>

              <div className="detail-actions">
                <button 
                  className="btn btn-success large"
                  onClick={() => handleApprove(selectedReport.id)}
                >
                  ✓ Setujui Laporan
                </button>
                <button 
                  className="btn btn-warning large"
                  onClick={() => handleReject(selectedReport.id)}
                >
                  ✗ Tolak Laporan
                </button>
                <button 
                  className="btn btn-danger large"
                  onClick={() => handleDelete(selectedReport.id)}
                >
                  🗑️ Hapus
                </button>
              </div>
            </div>
          ) : (
            <div className="empty-detail">
              <p>👈 Pilih laporan untuk melihat detail</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { routeService } from '../../services';

export default function AdminRoutes() {
  const [routes, setRoutes] = useState([]);
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    origin_stop_id: '',
    destination_stop_id: '',
    transport_type_id: 1,
    distance: '',
    estimated_duration: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [routesRes, stopsRes] = await Promise.all([
        routeService.getAllRoutes(200),
        routeService.getAllStops()
      ]);
      setRoutes(routesRes.data.data ?? []);
      setStops(stopsRes.data.data ?? []);
    } catch (err) {
      console.error('Gagal memuat data:', err);
      setError('Gagal memuat data rute dan halte');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.code.trim() || !formData.origin_stop_id || !formData.destination_stop_id) {
      alert('Semua field wajib diisi');
      return;
    }

    if (formData.origin_stop_id === formData.destination_stop_id) {
      alert('Halte asal dan tujuan tidak boleh sama');
      return;
    }

    try {
      const newRoute = {
        name: formData.name,
        code: formData.code.toUpperCase(),
        origin_stop_id: Number(formData.origin_stop_id),
        destination_stop_id: Number(formData.destination_stop_id),
        transport_type_id: Number(formData.transport_type_id),
        distance: formData.distance ? Number(formData.distance) : null,
        estimated_duration: formData.estimated_duration ? Number(formData.estimated_duration) : null
      };

      const { data } = await routeService.createRoute(newRoute);
      setRoutes([data.data, ...routes]);
      setFormData({
        name: '',
        code: '',
        origin_stop_id: '',
        destination_stop_id: '',
        transport_type_id: 1,
        distance: '',
        estimated_duration: ''
      });
      setShowForm(false);
      alert('Rute berhasil ditambahkan');
    } catch (err) {
      console.error('Gagal tambah rute:', err);
      alert('Gagal menambahkan rute: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDelete = async (routeId) => {
    if (!window.confirm('Hapus rute ini? Tindakan ini tidak dapat dibatalkan')) return;
    try {
      await routeService.deleteRoute(routeId);
      setRoutes(routes.filter(r => r.id !== routeId));
      alert('Rute berhasil dihapus');
    } catch (err) {
      console.error('Gagal hapus:', err);
      alert('Gagal menghapus rute');
    }
  };

  const getStopName = (stopId) => {
    const stop = stops.find(s => s.id === stopId);
    return stop ? stop.name : 'Tidak diketahui';
  };

  const filteredRoutes = routes.filter(route =>
    route.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    route.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="loading">⏳ Memuat rute...</div>;
  if (error) return <div className="error-box">{error}</div>;

  return (
    <div className="admin-section">
      <div className="section-header">
        <h2>🛣️ Manajemen Rute</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Batal' : '+ Tambah Rute Baru'}
        </button>
      </div>

      {showForm && (
        <div className="form-box">
          <h3>Tambah Rute Baru</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Nama Rute *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Contoh: Bandung - Yogyakarta"
                  className="input"
                />
              </div>

              <div className="form-group">
                <label>Kode Rute *</label>
                <input
                  type="text"
                  name="code"
                  value={formData.code}
                  onChange={handleInputChange}
                  placeholder="Contoh: BD-YK-03"
                  className="input"
                  maxLength="20"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Halte Asal *</label>
                <select 
                  name="origin_stop_id" 
                  value={formData.origin_stop_id}
                  onChange={handleInputChange}
                  className="input"
                >
                  <option value="">-- Pilih Halte Asal --</option>
                  {stops.map(stop => (
                    <option key={stop.id} value={stop.id}>
                      {stop.name} ({stop.city})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Halte Tujuan *</label>
                <select 
                  name="destination_stop_id" 
                  value={formData.destination_stop_id}
                  onChange={handleInputChange}
                  className="input"
                >
                  <option value="">-- Pilih Halte Tujuan --</option>
                  {stops.map(stop => (
                    <option key={stop.id} value={stop.id}>
                      {stop.name} ({stop.city})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Jarak (km)</label>
                <input
                  type="number"
                  name="distance"
                  value={formData.distance}
                  onChange={handleInputChange}
                  placeholder="Contoh: 250"
                  className="input"
                  step="0.1"
                />
              </div>

              <div className="form-group">
                <label>Durasi Perjalanan (jam)</label>
                <input
                  type="number"
                  name="estimated_duration"
                  value={formData.estimated_duration}
                  onChange={handleInputChange}
                  placeholder="Contoh: 5.5"
                  className="input"
                  step="0.5"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-success">
              ✓ Tambahkan Rute
            </button>
          </form>
        </div>
      )}

      <div className="filter-group">
        <input
          type="text"
          placeholder="Cari rute berdasarkan nama atau kode..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input"
        />
      </div>

      <div className="routes-list">
        {filteredRoutes.length === 0 ? (
          <p className="no-data">
            {searchTerm ? 'Tidak ada rute yang sesuai' : 'Belum ada rute'}
          </p>
        ) : (
          <table className="routes-table">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Rute</th>
                <th>Asal → Tujuan</th>
                <th>Jarak</th>
                <th>Durasi</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredRoutes.map(route => (
                <tr key={route.id}>
                  <td><strong>{route.code}</strong></td>
                  <td>{route.name}</td>
                  <td>
                    {getStopName(route.origin_stop_id)} → {getStopName(route.destination_stop_id)}
                  </td>
                  <td>{route.distance ? `${route.distance} km` : '-'}</td>
                  <td>{route.estimated_duration ? `${route.estimated_duration} jam` : '-'}</td>
                  <td>
                    <button
                      className="btn btn-danger-small"
                      onClick={() => handleDelete(route.id)}
                      title="Hapus rute"
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="stats-box">
        <h3>📊 Statistik</h3>
        <p>Total Rute: {routes.length}</p>
        <p>Total Halte: {stops.length}</p>
      </div>
    </div>
  );
}

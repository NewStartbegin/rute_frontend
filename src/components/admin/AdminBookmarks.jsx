import { useState, useEffect } from 'react';
import { bookmarkService } from '../../services';

export default function AdminBookmarks() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterUser, setFilterUser] = useState('');

  useEffect(() => {
    loadBookmarks();
  }, []);

  const loadBookmarks = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await bookmarkService.getAllBookmarks();
      setBookmarks(data.data ?? []);
    } catch (err) {
      console.error('Gagal memuat daftar favorit:', err);
      setError('Gagal memuat daftar favorit');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (bookmarkId) => {
    if (!window.confirm('Hapus favorit ini?')) return;
    try {
      await bookmarkService.removeBookmarkAdmin(bookmarkId);
      setBookmarks(bookmarks.filter(b => b.id !== bookmarkId));
    } catch (err) {
      console.error('Gagal hapus:', err);
      alert('Gagal hapus favorit');
    }
  };

  // Group bookmarks by user
  const groupedBookmarks = bookmarks.reduce((acc, bookmark) => {
    const userKey = `${bookmark.user_id}-${bookmark.user_name}`;
    if (!acc[userKey]) {
      acc[userKey] = {
        user_id: bookmark.user_id,
        user_name: bookmark.user_name,
        user_email: bookmark.user_email,
        bookmarks: []
      };
    }
    acc[userKey].bookmarks.push(bookmark);
    return acc;
  }, {});

  const filteredGroups = Object.values(groupedBookmarks).filter(group =>
    group.user_name.toLowerCase().includes(filterUser.toLowerCase()) ||
    group.user_email.toLowerCase().includes(filterUser.toLowerCase())
  );

  if (loading) return <div className="loading">⏳ Memuat daftar favorit...</div>;
  if (error) return <div className="error-box">{error}</div>;

  return (
    <div className="admin-section">
      <h2>⭐ Daftar Favorit Pengguna</h2>

      <div className="filter-group">
        <input
          type="text"
          placeholder="Cari berdasarkan nama atau email pengguna..."
          value={filterUser}
          onChange={(e) => setFilterUser(e.target.value)}
          className="input"
        />
      </div>

      <div className="bookmarks-list">
        {filteredGroups.length === 0 ? (
          <p className="no-data">
            {filterUser ? 'Tidak ada pengguna yang sesuai' : 'Belum ada daftar favorit'}
          </p>
        ) : (
          filteredGroups.map(group => (
            <div key={`${group.user_id}`} className="user-bookmarks-group">
              <div className="user-header">
                <div>
                  <h3>👤 {group.user_name}</h3>
                  <p className="user-email">📧 {group.user_email}</p>
                  <p className="count">{group.bookmarks.length} rute favorit</p>
                </div>
              </div>

              <div className="bookmarks-sub-list">
                {group.bookmarks.map(bookmark => (
                  <div key={bookmark.id} className="bookmark-item">
                    <div className="bookmark-info">
                      <h4>{bookmark.route_name}</h4>
                      <p className="route-code">Kode: {bookmark.code}</p>
                      <p className="route-detail">
                        {bookmark.origin_name} → {bookmark.destination_name}
                      </p>
                      {bookmark.notes && (
                        <p className="bookmark-notes">
                          <strong>Catatan:</strong> {bookmark.notes}
                        </p>
                      )}
                      <small className="date">
                        📅 Ditambahkan: {new Date(bookmark.created_at).toLocaleDateString('id-ID')}
                      </small>
                    </div>
                    <button
                      className="btn btn-danger-small"
                      onClick={() => handleDelete(bookmark.id)}
                      title="Hapus dari favorit"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="stats-box">
        <h3>📊 Statistik</h3>
        <p>Total Pengguna: {filteredGroups.length}</p>
        <p>Total Favorit: {bookmarks.length}</p>
        <p>Rata-rata Favorit per Pengguna: {filteredGroups.length > 0 ? (bookmarks.length / filteredGroups.length).toFixed(1) : 0}</p>
      </div>
    </div>
  );
}

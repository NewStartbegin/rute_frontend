import { useState, useEffect } from 'react';
import { notificationService } from '../../services';

const TYPE_LABEL = {
  schedule_change: 'Perubahan Jadwal',
  delay:           'Keterlambatan',
  maintenance:     'Maintenance',
  announcement:    'Pengumuman',
  other:           'Lainnya'
};

const TYPE_COLOR = {
  schedule_change: { bg: '#EEF2FF', text: '#4338CA', dot: '#6366F1' },
  delay:           { bg: '#FEF3C7', text: '#92400E', dot: '#F59E0B' },
  maintenance:     { bg: '#F3F4F6', text: '#374151', dot: '#9CA3AF' },
  announcement:    { bg: '#DBEAFE', text: '#1E40AF', dot: '#3B82F6' },
  other:           { bg: '#F0FDF4', text: '#166534', dot: '#22C55E' }
};

const EMPTY_FORM = {
  title: '',
  message: '',
  notification_type: 'announcement',
  is_published: false
};

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState(null);

  // formMode: null = hidden | 'create' | 'edit'
  const [formMode, setFormMode]   = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData]   = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const [publishingId, setPublishingId] = useState(null);
  const [deletingId, setDeletingId]     = useState(null);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await notificationService.getNotifications();
      setNotifications(data.data ?? []);
    } catch (err) {
      console.error('Gagal memuat pengumuman:', err);
      setError('Gagal memuat pengumuman. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const openCreateForm = () => {
    setFormData(EMPTY_FORM);
    setEditingId(null);
    setFormMode('create');
  };

  const openEditForm = (notif) => {
    setFormData({
      title:             notif.title,
      message:           notif.message,
      notification_type: notif.notification_type,
      is_published:      !!notif.is_published
    });
    setEditingId(notif.id);
    setFormMode('edit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelForm = () => {
    setFormMode(null);
    setEditingId(null);
    setFormData(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.message.trim()) {
      alert('Judul dan pesan tidak boleh kosong');
      return;
    }
    try {
      setSubmitting(true);

      // Use plain JSON — no file upload needed
      const payload = {
        title:             formData.title.trim(),
        message:           formData.message.trim(),
        notification_type: formData.notification_type,
        is_published:      formData.is_published ? '1' : '0'
      };

      if (formMode === 'edit' && editingId) {
        await notificationService.updateNotification(editingId, payload);
        setNotifications(prev =>
          prev.map(n =>
            n.id === editingId
              ? {
                  ...n,
                  title:             formData.title.trim(),
                  message:           formData.message.trim(),
                  notification_type: formData.notification_type,
                  is_published:      formData.is_published
                }
              : n
          )
        );
      } else {
        await notificationService.createNotification(payload);
        await loadNotifications();
      }

      handleCancelForm();
    } catch (err) {
      console.error('Gagal menyimpan pengumuman:', err);
      alert('Gagal menyimpan pengumuman. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublish = async (notificationId) => {
    try {
      setPublishingId(notificationId);
      await notificationService.publishNotification(notificationId);
      setNotifications(prev =>
        prev.map(n =>
          n.id === notificationId
            ? { ...n, is_published: true, published_at: new Date().toISOString() }
            : n
        )
      );
    } catch (err) {
      console.error('Gagal publish:', err);
      alert('Gagal mempublikasikan pengumuman.');
      await loadNotifications();
    } finally {
      setPublishingId(null);
    }
  };

  const handleDelete = async (notificationId) => {
    if (!window.confirm('Yakin ingin menghapus pengumuman ini?')) return;
    try {
      setDeletingId(notificationId);
      await notificationService.deleteNotification(notificationId);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      if (editingId === notificationId) handleCancelForm();
    } catch (err) {
      console.error('Gagal hapus:', err);
      alert('Gagal menghapus pengumuman.');
    } finally {
      setDeletingId(null);
    }
  };

  const publishedCount = notifications.filter(n => n.is_published).length;
  const draftCount     = notifications.filter(n => !n.is_published).length;
  const showForm       = formMode !== null;

  return (
    <div style={styles.container}>

      {/* Page Header */}
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.pageTitle}>Manajemen Pengumuman</h1>
          <p style={styles.pageSubtitle}>
            {notifications.length} total &nbsp;&middot;&nbsp;
            <span style={{ color: '#16A34A' }}>{publishedCount} dipublikasikan</span>
            &nbsp;&middot;&nbsp;
            <span style={{ color: '#9CA3AF' }}>{draftCount} draft</span>
          </p>
        </div>
        <button
          style={showForm ? styles.btnCancel : styles.btnPrimary}
          onClick={showForm ? handleCancelForm : openCreateForm}
        >
          {showForm ? 'Batal' : '+ Tambah Pengumuman'}
        </button>
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <div style={styles.formCard}>
          <h3 style={styles.formTitle}>
            {formMode === 'edit' ? 'Edit Pengumuman' : 'Buat Pengumuman Baru'}
          </h3>
          <form onSubmit={handleSubmit}>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                Judul <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Contoh: Pengumuman libur nasional"
                style={styles.input}
                disabled={submitting}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                Pesan <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                placeholder="Tuliskan isi pengumuman di sini..."
                style={{ ...styles.input, ...styles.textarea }}
                rows={4}
                disabled={submitting}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Tipe</label>
              <select
                name="notification_type"
                value={formData.notification_type}
                onChange={handleInputChange}
                style={styles.input}
                disabled={submitting}
              >
                <option value="schedule_change">Perubahan Jadwal</option>
                <option value="delay">Keterlambatan</option>
                <option value="maintenance">Maintenance</option>
                <option value="announcement">Pengumuman</option>
                <option value="other">Lainnya</option>
              </select>
            </div>

            <label style={styles.checkboxRow}>
              <input
                type="checkbox"
                name="is_published"
                checked={formData.is_published}
                onChange={handleInputChange}
                disabled={submitting}
                style={{ width: 16, height: 16, accentColor: '#2563EB', cursor: 'pointer' }}
              />
              <span style={{ fontSize: 14, color: '#374151' }}>
                {formMode === 'edit'
                  ? 'Publikasikan'
                  : 'Publikasikan segera setelah disimpan'}
              </span>
            </label>

            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button
                type="submit"
                style={submitting ? styles.btnDisabled : styles.btnSuccess}
                disabled={submitting}
              >
                {submitting
                  ? 'Menyimpan...'
                  : formMode === 'edit'
                    ? 'Simpan Perubahan'
                    : 'Simpan Pengumuman'}
              </button>
              <button
                type="button"
                style={styles.btnGhost}
                onClick={handleCancelForm}
                disabled={submitting}
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Notification List */}
      {loading ? (
        <div style={styles.stateBox}>
          <p style={styles.stateText}>Memuat pengumuman...</p>
        </div>
      ) : error ? (
        <div style={{ ...styles.stateBox, borderColor: '#FECACA', background: '#FEF2F2' }}>
          <p style={{ ...styles.stateText, color: '#B91C1C' }}>{error}</p>
          <button style={styles.btnGhost} onClick={loadNotifications}>Coba Lagi</button>
        </div>
      ) : notifications.length === 0 ? (
        <div style={styles.stateBox}>
          <p style={styles.stateText}>Belum ada pengumuman</p>
          <button style={styles.btnPrimary} onClick={openCreateForm}>
            + Buat Pengumuman Pertama
          </button>
        </div>
      ) : (
        <div style={styles.list}>
          {notifications.map(notif => {
            const typeColor     = TYPE_COLOR[notif.notification_type] || TYPE_COLOR.announcement;
            const isPublishing  = publishingId  === notif.id;
            const isDeleting    = deletingId    === notif.id;
            const isEditingThis = editingId     === notif.id;

            return (
              <div
                key={notif.id}
                style={{
                  ...styles.card,
                  outline:       isEditingThis ? '2px solid #2563EB' : 'none',
                  outlineOffset: 1,
                  opacity:       isDeleting ? 0.5 : 1,
                  transition:    'opacity 0.2s, outline 0.15s'
                }}
              >
                <div style={styles.cardHeader}>
                  {/* Title + badges */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={styles.cardTitle}>{notif.title}</h3>
                    <div style={styles.badgeRow}>
                      <span style={{ ...styles.badge, background: typeColor.bg, color: typeColor.text }}>
                        <span style={{
                          display: 'inline-block', width: 6, height: 6,
                          borderRadius: '50%', background: typeColor.dot, marginRight: 5
                        }} />
                        {TYPE_LABEL[notif.notification_type] || notif.notification_type}
                      </span>
                      <span style={{
                        ...styles.badge,
                        background: notif.is_published ? '#F0FDF4' : '#F9FAFB',
                        color:      notif.is_published ? '#16A34A' : '#9CA3AF'
                      }}>
                        {notif.is_published ? 'Dipublikasikan' : 'Draft'}
                      </span>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div style={styles.cardActions}>
                    <button
                      style={isEditingThis ? styles.btnEditActive : styles.btnEdit}
                      onClick={() => isEditingThis ? handleCancelForm() : openEditForm(notif)}
                      disabled={isPublishing || isDeleting}
                    >
                      {isEditingThis ? 'Batal Edit' : 'Edit'}
                    </button>

                    {!notif.is_published && (
                      <button
                        style={isPublishing ? styles.btnDisabled : styles.btnSuccess}
                        onClick={() => handlePublish(notif.id)}
                        disabled={isPublishing || isDeleting}
                      >
                        {isPublishing ? 'Memproses...' : 'Publikasikan'}
                      </button>
                    )}

                    <button
                      style={isDeleting ? styles.btnDisabled : styles.btnDanger}
                      onClick={() => handleDelete(notif.id)}
                      disabled={isPublishing || isDeleting}
                    >
                      {isDeleting ? 'Menghapus...' : 'Hapus'}
                    </button>
                  </div>
                </div>

                <p style={styles.cardMessage}>{notif.message}</p>

                {notif.created_at && (
                  <p style={styles.cardMeta}>
                    Dibuat:{' '}
                    {new Date(notif.created_at).toLocaleString('id-ID', {
                      day: 'numeric', month: 'long', year: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                    })}
                    {notif.published_at && (
                      <>
                        &nbsp;&middot;&nbsp; Dipublikasikan:{' '}
                        {new Date(notif.published_at).toLocaleString('id-ID', {
                          day: 'numeric', month: 'long', year: 'numeric',
                          hour: '2-digit', minute: '2-digit'
                        })}
                      </>
                    )}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = {
  container: {
    maxWidth: 860,
    margin: '0 auto',
    padding: '2rem 1.5rem',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  pageHeader: {
    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
    marginBottom: '1.5rem', gap: 16, flexWrap: 'wrap',
  },
  pageTitle:    { fontSize: 22, fontWeight: 600, color: '#111827', margin: 0, marginBottom: 4 },
  pageSubtitle: { fontSize: 13, color: '#6B7280', margin: 0 },
  formCard: {
    background: '#F9FAFB', border: '1px solid #E5E7EB',
    borderRadius: 12, padding: '1.25rem 1.5rem', marginBottom: '1.5rem',
  },
  formTitle:   { fontSize: 15, fontWeight: 600, color: '#111827', marginBottom: '1rem' },
  formGroup:   { marginBottom: 12 },
  label: {
    display: 'block', fontSize: 12, fontWeight: 500, color: '#6B7280',
    marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.04em',
  },
  input: {
    display: 'block', width: '100%', padding: '8px 12px', fontSize: 14,
    color: '#111827', background: '#FFFFFF', border: '1px solid #D1D5DB',
    borderRadius: 8, outline: 'none', transition: 'border-color 0.15s', boxSizing: 'border-box',
  },
  textarea:    { resize: 'vertical', minHeight: 90, lineHeight: 1.6 },
  checkboxRow: { display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginBottom: '1rem' },
  list:        { display: 'flex', flexDirection: 'column', gap: 10 },
  card: {
    background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 12, padding: '1rem 1.25rem',
  },
  cardHeader: {
    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
    gap: 12, marginBottom: 8, flexWrap: 'wrap',
  },
  cardTitle:   { fontSize: 15, fontWeight: 600, color: '#111827', margin: 0, marginBottom: 6 },
  badgeRow:    { display: 'flex', gap: 6, flexWrap: 'wrap' },
  badge: {
    display: 'inline-flex', alignItems: 'center', fontSize: 11, fontWeight: 500,
    padding: '3px 9px', borderRadius: 999, letterSpacing: '0.01em',
  },
  cardActions: { display: 'flex', gap: 8, flexShrink: 0, flexWrap: 'wrap' },
  cardMessage: {
    fontSize: 14, color: '#4B5563', lineHeight: 1.65,
    margin: '8px 0 6px', whiteSpace: 'pre-wrap', wordBreak: 'break-word',
  },
  cardMeta: {
    fontSize: 11, color: '#9CA3AF', marginTop: 8, paddingTop: 8, borderTop: '1px solid #F3F4F6',
  },
  stateBox: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    padding: '3rem 1rem', background: '#F9FAFB', border: '1px dashed #E5E7EB',
    borderRadius: 12, gap: 8, textAlign: 'center',
  },
  stateText: { fontSize: 14, color: '#6B7280', margin: 0 },

  btnPrimary: {
    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 16px',
    fontSize: 13, fontWeight: 500, color: '#FFFFFF', background: '#2563EB',
    border: '1px solid #2563EB', borderRadius: 8, cursor: 'pointer', whiteSpace: 'nowrap',
  },
  btnSuccess: {
    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px',
    fontSize: 13, fontWeight: 500, color: '#FFFFFF', background: '#16A34A',
    border: '1px solid #16A34A', borderRadius: 8, cursor: 'pointer', whiteSpace: 'nowrap',
  },
  btnEdit: {
    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px',
    fontSize: 13, fontWeight: 500, color: '#2563EB', background: 'transparent',
    border: '1px solid #BFDBFE', borderRadius: 8, cursor: 'pointer', whiteSpace: 'nowrap',
  },
  btnEditActive: {
    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px',
    fontSize: 13, fontWeight: 500, color: '#6B7280', background: '#F3F4F6',
    border: '1px solid #E5E7EB', borderRadius: 8, cursor: 'pointer', whiteSpace: 'nowrap',
  },
  btnDanger: {
    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px',
    fontSize: 13, fontWeight: 500, color: '#DC2626', background: 'transparent',
    border: '1px solid #FECACA', borderRadius: 8, cursor: 'pointer', whiteSpace: 'nowrap',
  },
  btnCancel: {
    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 16px',
    fontSize: 13, fontWeight: 500, color: '#6B7280', background: 'transparent',
    border: '1px solid #D1D5DB', borderRadius: 8, cursor: 'pointer', whiteSpace: 'nowrap',
  },
  btnGhost: {
    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px',
    fontSize: 13, fontWeight: 500, color: '#6B7280', background: 'transparent',
    border: '1px solid #E5E7EB', borderRadius: 8, cursor: 'pointer', whiteSpace: 'nowrap',
  },
  btnDisabled: {
    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px',
    fontSize: 13, fontWeight: 500, color: '#9CA3AF', background: '#F9FAFB',
    border: '1px solid #E5E7EB', borderRadius: 8, cursor: 'not-allowed', whiteSpace: 'nowrap',
  },
};
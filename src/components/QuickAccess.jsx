import '../styles/quick-access.css';

export default function QuickAccess({ onNavigate }) {
  const quickActions = [
    {
      id: 1,
      title: 'Cari Rute',
      description: 'Temukan rute terbaik untuk perjalanan Anda',
      action: 'home'
    },
    {
      id: 2,
      title: 'Peta & Halte',
      description: 'Lihat lokasi halte dan rute di peta',
      action: 'map'
    },
    {
      id: 3,
      title: 'Lapor Kendala',
      description: 'Laporkan masalah atau kendala transportasi',
      action: 'report'
    },
    {
      id: 4,
      title: 'Pengumuman',
      description: 'Berita dan pengumuman terbaru',
      action: 'notifications'
    },
    {
      id: 5,
      title: 'Rute Favorit',
      description: 'Lihat rute yang sudah disimpan',
      action: 'bookmarks'
    }
  ];

  return (
    <section className="quick-access-section">
      <h2>Akses Cepat</h2>
      <div className="quick-access-grid">
        {quickActions.map((action) => (
          <div 
            key={action.id} 
            className="quick-access-box"
            onClick={() => onNavigate(action.action)}
          >
            <h3>{action.title}</h3>
            <p>{action.description}</p>
            <span className="arrow">→</span>
          </div>
        ))}
      </div>
    </section>
  );
}

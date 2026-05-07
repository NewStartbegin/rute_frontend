export default function Navbar({ currentPage, onNavigate, user, onLogout }) {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <a 
          className="navbar-brand" 
          onClick={() => onNavigate('dashboard')}
          style={{ cursor: 'pointer' }}
        >
          Rutein
        </a>
        <ul className="navbar-nav">
          <li>
            <a 
              className={currentPage === 'dashboard' ? 'active' : ''} 
              onClick={() => onNavigate('dashboard')}
              style={{ cursor: 'pointer' }}
            >
              Dashboard
            </a>
          </li>
          <li>
            <a 
              className={currentPage === 'home' ? 'active' : ''}
              onClick={() => onNavigate('home')}
              style={{ cursor: 'pointer' }}
            >
              Cari Rute
            </a>
          </li>
          <li>
            <a 
              className={currentPage === 'map' ? 'active' : ''}
              onClick={() => onNavigate('map')}
              style={{ cursor: 'pointer' }}
            >
              Peta & Halte
            </a>
          </li>
          <li>
            <a 
              className={currentPage === 'schedule' ? 'active' : ''}
              onClick={() => onNavigate('schedule')}
              style={{ cursor: 'pointer' }}
            >
              Jadwal
            </a>
          </li>
          <li>
            <a 
              className={currentPage === 'report' ? 'active' : ''}
              onClick={() => onNavigate('report')}
              style={{ cursor: 'pointer' }}
            >
              Lapor Kendala
            </a>
          </li>
          <li>
            <a 
              className={currentPage === 'notifications' ? 'active' : ''}
              onClick={() => onNavigate('notifications')}
              style={{ cursor: 'pointer' }}
            >
              Pengumuman
            </a>
          </li>
          <li>
            <a 
              className={currentPage === 'bookmarks' ? 'active' : ''}
              onClick={() => onNavigate('bookmarks')}
              style={{ cursor: 'pointer' }}
            >
              Favorit
            </a>
          </li>
        </ul>
        <div className="navbar-right">
          {user ? (
            <div className="navbar-user">
              <span className="user-info">
                {user.name}
                {user.role === 'admin' && <span className="badge-admin">ADMIN</span>}
              </span>
              <button 
                className="btn-logout"
                onClick={onLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <button 
              className="btn-login"
              onClick={() => onNavigate('login')}
            >
              Login
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

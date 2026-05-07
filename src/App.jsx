import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
import Map from './pages/Map';
import Report from './pages/Report';
import Notifications from './components/Notifications';
import Bookmarks from './pages/Bookmarks';
import Schedule from './pages/Schedule';

import ConfirmationModal from './components/ConfirmationModal';
import { authService } from './services/authService';

export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [modal, setModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'confirm',
    onConfirm: null,
    onCancel: null,
    confirmText: 'Konfirmasi',
    cancelText: 'Batal',
    loading: false
  });

  // Check auth on mount
  useEffect(() => {
    const token = localStorage.getItem('authToken');

    if (!token) {
      setIsAuthLoading(false);
      return;
    }

    // 🔥 VALIDASI KE BACKEND
    authService.getCurrentUser()
      .then(res => {
        if (res.data.success) {
          setUser(res.data.data);
          setCurrentPage('dashboard');
        } else {
          authService.logout();
        }
      })
      .catch(() => {
        authService.logout();
      })
      .finally(() => {
        setIsAuthLoading(false);
      });

  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setCurrentPage('dashboard');
    showModal('success', 'Login Berhasil', `Selamat datang, ${userData.name}!`);
  };

  const handleLogout = () => {
    showModal('warning', 'Logout?', 'Anda yakin ingin logout?', {
      onConfirm: () => {
        authService.logout();
        setUser(null);
        setCurrentPage('login');
        showModal('success', 'Logout Berhasil', 'Anda telah logout dari aplikasi.');
      }
    });
  };

  const showModal = (type, title, message, options = {}) => {
    setModal({
      isOpen: true,
      title,
      message,
      type,
      loading: options.loading || false,
      onConfirm: options.onConfirm || (() => setModal(prev => ({ ...prev, isOpen: false }))),
      onCancel: options.onCancel || (() => setModal(prev => ({ ...prev, isOpen: false }))),
      confirmText: options.confirmText || 'Konfirmasi',
      cancelText: options.cancelText || 'Batal'
    });
  };

  const handleNavigate = (page) => {
    console.log("NAVIGATE TO:", page); // 🔥 DEBUG

    // tetap boleh pakai guard login
    if (!user && page !== 'login') {
      showModal(
        'info',
        'Login Diperlukan',
        'Silakan login terlebih dahulu untuk mengakses fitur ini.'
      );
      setCurrentPage('login');
      return;
    }

    // admin guard tetap aman
    if (page === 'admin' && user?.role !== 'admin') {
      showModal('warning', 'Akses Ditolak', 'Hanya admin yang dapat mengakses halaman ini.');
      return;
    }

    // 🔥 INI YANG PENTING
    setCurrentPage(page);
  };

  // Simple router
  const renderPage = () => {
    if (isAuthLoading) {
      return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;
    }

    if (!user && currentPage !== 'login') {
      return <Login onLoginSuccess={handleLoginSuccess} />;
    }

    switch (currentPage) {
      case 'login':
        return <Login onLoginSuccess={handleLoginSuccess} />;
      case 'dashboard':
        return <Dashboard onNavigate={handleNavigate} />;
      case 'home':
        return <Home />;
      case 'map':
        return <Map />;
      case 'schedule':
        return <Schedule />;
      case 'report':
        return <Report />;
      case 'notifications':
        return <Notifications />;
      case 'bookmarks':
        return <Bookmarks />;
      case 'admin':
        return user?.role === 'admin' ? <Admin /> : <Dashboard onNavigate={handleNavigate} />;
      default:
        return <div>Page not found</div>;
    }
  };

  return (
    <div className="app">
      {user && <Navbar currentPage={currentPage} onNavigate={handleNavigate} user={user} onLogout={handleLogout} />}
      <main style={{ minHeight: 'calc(100vh - 60px)' }}>
        {renderPage()}
      </main>
      {user && (
        <footer style={{
          backgroundColor: '#001f3f',
          color: '#white',
          padding: '24px',
          textAlign: 'center',
          marginTop: '32px',
          borderTop: '1px solid #bdc3c7'
        }}>
          <p style={{ color: '#ecf0f1', margin: 0 }}>
            © 2024 Rutein - Sistem Transportasi Kota. Semua hak dilindungi.
          </p>
        </footer>
      )}
      <ConfirmationModal {...modal} />
    </div>
  );
}

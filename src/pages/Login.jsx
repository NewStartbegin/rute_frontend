import { useState } from 'react';
import { authService } from '../services/authService';

export default function Login({ onLoginSuccess }) {
  const [isLogin, setIsLogin]   = useState(true);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', phone: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await authService.login(formData.email, formData.password);
      if (response.data.success) {
        const { token, ...user } = response.data.data;
        localStorage.setItem('authToken', token);
        localStorage.setItem('user', JSON.stringify(user));
        onLoginSuccess(user);
      } else {
        setError(response.data.message || 'Login gagal');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Terjadi kesalahan saat login');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    if (formData.password.length < 6) {
      setError('Password minimal 6 karakter');
      setLoading(false);
      return;
    }
    try {
      const response = await authService.register(
        formData.name, formData.email, formData.password, formData.phone
      );
      if (response.data.success) {
        setFormData({ name: '', email: '', password: '', phone: '' });
        setIsLogin(true);
        alert('Registrasi berhasil!');
      } else {
        setError(response.data.message || 'Registrasi gagal');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Terjadi kesalahan saat registrasi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.page}>
      <div style={S.card}>

        {/* Brand */}
        <div style={S.brand}>
          <div style={S.logo}>R</div>
          <div>
            <div style={S.brandName}>Rutein</div>
            <div style={S.brandSub}>Sistem Manajemen Transportasi Publik</div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={S.errorBox}>
            {error}
          </div>
        )}

        {/* Login Form */}
        {isLogin ? (
          <form onSubmit={handleLogin} style={S.form}>
            <div style={S.field}>
              <label style={S.label}>Email</label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="nama@email.com"
                required
                style={S.input}
              />
            </div>
            <div style={S.field}>
              <label style={S.label}>Password</label>
              <input
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Masukkan password"
                required
                style={S.input}
              />
            </div>
            <button type="submit" disabled={loading} style={{ ...S.btnPrimary, opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Memuat...' : 'Masuk'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} style={S.form}>
            <div style={S.field}>
              <label style={S.label}>Nama Lengkap</label>
              <input
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="Nama lengkap"
                required
                style={S.input}
              />
            </div>
            <div style={S.field}>
              <label style={S.label}>Email</label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="nama@email.com"
                required
                style={S.input}
              />
            </div>
            <div style={S.field}>
              <label style={S.label}>Nomor Telepon</label>
              <input
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="08xxxxxxxxxx"
                style={S.input}
              />
            </div>
            <div style={S.field}>
              <label style={S.label}>Password</label>
              <input
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimal 6 karakter"
                required
                style={S.input}
              />
            </div>
            <button type="submit" disabled={loading} style={{ ...S.btnPrimary, opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Memuat...' : 'Buat Akun'}
            </button>
          </form>
        )}

        {/* Footer switch */}
        <p style={S.switchText}>
          {isLogin ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
          <button
            style={S.switchBtn}
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
          >
            {isLogin ? 'Daftar sekarang' : 'Masuk di sini'}
          </button>
        </p>

      </div>
    </div>
  );
}

const S = {
  page:       { fontFamily: "'Inter','Segoe UI',sans-serif", background: '#f1f5f9', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' },

  card:       { background: '#fff', borderRadius: 16, border: '1.5px solid #e2e8f0', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', padding: '36px 32px', width: '100%', maxWidth: 400 },

  brand:      { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 },
  logo:       { width: 42, height: 42, borderRadius: 12, background: '#2563eb', color: '#fff', fontSize: 20, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, letterSpacing: '-0.02em' },
  brandName:  { fontSize: 20, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em', lineHeight: 1.2 },
  brandSub:   { fontSize: 12, color: '#94a3b8', marginTop: 2 },

  tabs:       { display: 'flex', background: '#f1f5f9', borderRadius: 10, padding: 4, marginBottom: 24, gap: 4 },
  tab:        { flex: 1, padding: '8px 0', borderRadius: 8, fontSize: 13, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer', border: 'none', transition: 'all 0.15s' },
  tabActive:  { background: '#fff', color: '#0f172a', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' },
  tabInactive:{ background: 'transparent', color: '#94a3b8' },

  errorBox:   { background: '#fee2e2', border: '1.5px solid #fca5a5', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#991b1b', marginBottom: 18, fontWeight: 500 },

  form:       { display: 'flex', flexDirection: 'column', gap: 16 },
  field:      { display: 'flex', flexDirection: 'column', gap: 6 },
  label:      { fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' },
  input:      { padding: '10px 13px', borderRadius: 9, border: '1.5px solid #e2e8f0', fontSize: 14, fontFamily: 'inherit', color: '#0f172a', background: '#f8fafc', outline: 'none', width: '100%', boxSizing: 'border-box' },

  btnPrimary: { marginTop: 4, width: '100%', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 9, padding: '11px 18px', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer' },

  switchText: { textAlign: 'center', fontSize: 13, color: '#94a3b8', marginTop: 20, marginBottom: 0 },
  switchBtn:  { background: 'none', border: 'none', color: '#2563eb', fontWeight: 600, fontSize: 13, fontFamily: 'inherit', cursor: 'pointer', padding: 0 },
};
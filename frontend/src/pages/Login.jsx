import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import './Login.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+\$/;

    if (!emailRegex.test(trimmedEmail)) {
      setError('Format email tidak valid');
      return;
    }

    if (!password) {
      setError('Password wajib diisi');
      return;
    }

    setLoading(true);

    try {
      const response = await API.post('/api/auth/login', {
        email: trimmedEmail,
        password,
      });

      const payload = response.data?.data || response.data;
      const token = payload?.token;
      const user = payload?.user;

      if (!token || !user) {
        setError('Respons server tidak valid');
        return;
      }

      const verifyResponse = await API.get('/api/auth/verify', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const verifiedUser =
        verifyResponse.data?.user ||
        verifyResponse.data?.data?.user ||
        user;

      const verifiedRole = String(verifiedUser?.role || user.role || '')
        .toLowerCase()
        .trim();

      const verifiedUserData = {
        ...user,
        ...verifiedUser,
        role: verifiedRole,
      };

      localStorage.setItem('infraview_token', token);
      localStorage.setItem('infraview_user', JSON.stringify(verifiedUserData));

      if (verifiedRole === 'warga') {
        navigate('/dashboard/warga', { replace: true });
      } else if (verifiedRole === 'pupr') {
        navigate('/dashboard/pupr', { replace: true });
      } else {
        localStorage.removeItem('infraview_token');
        localStorage.removeItem('infraview_user');
        setError('Role tidak dikenali');
      }
    } catch (err) {
      console.error('Login error:', err.response?.data || err.message);

      if (err.response?.status === 401) {
        setError('Email atau password salah');
      } else if (err.response?.status === 429) {
        setError('Terlalu banyak percobaan login. Silakan coba lagi nanti.');
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Login gagal. Pastikan server backend berjalan dan coba lagi.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-wrapper">
        <div className="login-illustration" aria-hidden="true">
          <div className="clouds">
            <div className="cloud c-left" />
            <div className="cloud c-right" />
          </div>

          <div className="login-illust-copy">
            <span className="illust-badge">Transparansi Infrastruktur</span>
            <h1>Pantau Proyek &amp; Lapor Kerusakan Sekitarmu</h1>
            <p>
              Masuk ke InfraView untuk melihat progres pembangunan daerah dan
              menyampaikan laporan langsung ke Dinas PUPR.
            </p>
          </div>

          <div className="login-city-scape">
            <div className="city-scroll-track">
              <div className="city-buildings">
                <div className="building b1" />
                <div className="building b2" />
                <div className="building b3" />
                <div className="building b4" />
                <div className="building b5" />
                <div className="building b2" />
                <div className="building b4" />
                <div className="building b1" />
              </div>
              <div className="city-buildings">
                <div className="building b1" />
                <div className="building b2" />
                <div className="building b3" />
                <div className="building b4" />
                <div className="building b5" />
                <div className="building b2" />
                <div className="building b4" />
                <div className="building b1" />
              </div>
            </div>

            <div className="construction-crane">
              <div className="crane-arm" />
              <div className="crane-hook" />
              <div className="crane-body" />
            </div>
          </div>

          <div className="login-sidewalk">
            <div className="mascot-container">
              <img src="/images/mascot.png" alt="Maskot InfraView" />
              <div className="mascot-shadow" />
            </div>
            <div className="road">
              <div className="road-lines" />
            </div>
          </div>
        </div>

        <div className="login-form-area">
          <div className="login-card">
            <Link to="/" className="auth-back-link">
              ← Kembali ke Beranda
            </Link>

            <div className="login-brand">
              <img
                src="/images/logo.png"
                alt="InfraView Logo"
                className="login-logo-img"
              />
              <h2>Welcome Back!</h2>
              <p className="login-subtitle">Masuk ke akun InfraView kamu</p>
            </div>

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="login-form">
              <div className="form-group">
                <label htmlFor="login-email" className="form-label">
                  Email
                </label>
                <input
                  type="email"
                  id="login-email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  required
                  autoComplete="email"
                  className="form-input"
                  placeholder="Masukkan email"
                />
              </div>

              <div className="form-group">
                <label htmlFor="login-password" className="form-label">
                  Password
                </label>
                <div className="form-input-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="login-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    required
                    autoComplete="current-password"
                    className="form-input has-toggle"
                    placeholder="Masukkan password"
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? 'Sembunyikan password' : 'Tampilkan password'
                    }
                  >
                    {showPassword ? 'Sembunyikan' : 'Lihat'}
                  </button>
                </div>
              </div>

              <button type="submit" className="login-btn" disabled={loading}>
                {loading ? 'Memproses...' : 'Login'}
              </button>

              <div className="login-links">
                <span className="login-link-text">
                  Belum punya akun?
                  <Link to="/register" className="login-link">
                    Daftar
                  </Link>
                </span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
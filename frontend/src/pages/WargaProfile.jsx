import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/global.css';

export default function WargaProfile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    const fetchUser = async () => {
      const token = localStorage.getItem('infraview_token');
      if (!token) {
        navigate('/login', { replace: true });
        return;
      }

      try {
        const res = await axios.get('/api/auth/verify', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const verifiedUser = res.data?.user;
        if (verifiedUser?.role !== 'warga') {
          navigate('/', { replace: true });
          return;
        }
        if (!cancelled) setUser(verifiedUser);
      } catch (err) {
        console.error('Fetch profile error:', err.response?.data || err.message);
        if (!cancelled) navigate('/login', { replace: true });
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchUser();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  if (loading) {
    return (
      <div className="warga-loading">
        <p>Memuat profil...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="warga-section">
        <div className="warga-alert-error">Profil tidak ditemukan</div>
        <Link to="/dashboard/warga" className="warga-action-link">
          ← Kembali ke Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="warga-section">
      <div className="warga-page-header">
        <div>
          <h1 className="warga-page-title">Profil Saya</h1>
          <p className="warga-page-subtitle">
            Informasi akun warga yang terdaftar pada sistem InfraView.
          </p>
        </div>
      </div>

      {/* User Info Card */}
      <div className="warga-profile-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--yellow), var(--rose-pink))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <span style={{ fontFamily: 'Sora', fontSize: '1.75rem', color: 'var(--midnight-navy)', fontWeight: '800' }}>
              {user.name?.charAt(0)?.toUpperCase() || 'W'}
            </span>
          </div>
          <div>
            <div style={{ fontSize: '1.25rem', color: 'var(--off-white)', fontWeight: '700', marginBottom: 4 }}>
              {user.name || 'Nama Tidak Diketahui'}
            </div>
            <div style={{ fontSize: '.9rem', color: 'var(--text-muted)' }}>
              {user.email || 'Email tidak tersedia'}
            </div>
          </div>
        </div>

        <div style={{ marginTop: '20px', paddingTop: '18px', borderTop: '1px solid rgba(255,255,255,.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span className="warga-meta">Peran Akun</span>
            <span className="warga-badge status-active">Warga</span>
          </div>
          <p>
            Akun terdaftar dalam sistem transparansi pembangunan infrastruktur InfraView. Anda dapat memantau proyek pembangunan dan melaporkan kerusakan infrastruktur di lingkungan sekitar.
          </p>
        </div>
      </div>

      {/* Account Status */}
      <section className="warga-profile-card">
        <h2>Ringkasan Aktivitas</h2>
        <div className="warga-profile-stats">
          <div className="warga-profile-stat-item">
            <div className="warga-profile-stats-label">Terdaftar sejak</div>
            <div className="warga-profile-stats-value">{user.createdAt || 'Aktif'}</div>
          </div>
          <div className="warga-profile-stat-item">
            <div className="warga-profile-stats-label">Total laporan</div>
            <div className="warga-profile-stats-value">{user.totalReports ?? 0}</div>
          </div>
          <div className="warga-profile-stat-item">
            <div className="warga-profile-stats-label">Laporan aktif</div>
            <div className="warga-profile-stats-value">{user.activeReports ?? 0}</div>
          </div>
          <div className="warga-profile-stat-item">
            <div className="warga-profile-stats-label">Selesai</div>
            <div className="warga-profile-stats-value">{user.completedReports ?? 0}</div>
          </div>
        </div>
      </section>

      {/* Logout */}
      <div style={{ marginTop: '24px', maxWidth: 320 }}>
        <button
          type="button"
          className="warga-profile-logout"
          onClick={() => {
            localStorage.removeItem('infraview_token');
            localStorage.removeItem('infraview_user');
            navigate('/login');
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
}

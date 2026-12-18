import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import '../styles/global.css';

export default function PuprProfile() {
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
        const storedUser = JSON.parse(localStorage.getItem('infraview_user') || 'null');
        if (storedUser && !cancelled) setUser(storedUser);
      } catch {
        // abaikan jika JSON rusak
      }

      try {
        const res = await API.get('/api/auth/verify', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const verifiedUser = res.data?.user || res.data?.data?.user;
        const verifiedRole = String(verifiedUser?.role || '').toLowerCase().trim();

        if (verifiedRole !== 'pupr') {
          navigate('/', { replace: true });
          return;
        }

        if (!cancelled && verifiedUser) {
          setUser((prev) => ({ ...(prev || {}), ...verifiedUser, role: verifiedRole }));
        }
      } catch (err) {
        console.error('Fetch PUPR profile error:', err.response?.data || err.message);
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

  const handleLogout = () => {
    localStorage.removeItem('infraview_token');
    localStorage.removeItem('infraview_user');
    navigate('/login', { replace: true });
  };

  if (loading) {
    return (
      <div className="skeleton-stack">
        <div className="skeleton skeleton-header" />
        <div className="skeleton skeleton-hero" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="warga-dashboard-wrap">
        <div className="warga-alert-error">Profil petugas tidak ditemukan</div>
        <Link to="/dashboard/pupr" className="warga-action-link">
          ← Kembali ke Dashboard PUPR
        </Link>
      </div>
    );
  }

  const displayName =
    user.name ||
    user.full_name ||
    user.fullName ||
    user.nama ||
    user.username ||
    user.email?.split('@')[0] ||
    'Petugas Dinas PUPR';

  const avatarInitial = displayName.charAt(0).toUpperCase();

  return (
    <div className="warga-dashboard-wrap">
      <header className="warga-hero-header">
        <div>
          <span className="warga-eyebrow">Akun Instansi</span>
          <h1 className="warga-page-title">Profil Petugas PUPR</h1>
          <p className="warga-page-subtitle">
            Informasi akun Dinas Pekerjaan Umum dan Penataan Ruang pada sistem InfraView.
          </p>
        </div>
        <button type="button" className="warga-btn-outline" onClick={handleLogout}>
          Keluar Akun
        </button>
      </header>

      {/* Kartu Identitas Utama */}
      <section className="warga-panel-box">
        <div
          className="profile-identity-block"
          style={{ background: 'transparent', border: 'none', padding: 0, marginBottom: 0 }}
        >
          <div className="profile-avatar-lg">{avatarInitial}</div>
          <div className="profile-identity-info">
            <div className="profile-name-row">
              <h2>{displayName}</h2>
              <span className="warga-badge status-active">Dinas PUPR</span>
            </div>
            <p>{user.email || 'Email tidak tersedia'}</p>
            <small>ID Petugas #{user.user_id || '-'}</small>
          </div>
        </div>
      </section>

      {/* Detail Akun Instansi */}
      <div className="warga-split-grid">
        <section className="warga-panel-box">
          <div className="warga-section-header">
            <h2>Informasi Akun</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="editorial-list-row" style={{ cursor: 'default' }}>
              <div className="editorial-row-info">
                <span>Nama Petugas</span>
                <h4>{displayName}</h4>
              </div>
            </div>
            <div className="editorial-list-row" style={{ cursor: 'default' }}>
              <div className="editorial-row-info">
                <span>Email</span>
                <h4>{user.email || '-'}</h4>
              </div>
            </div>
            <div className="editorial-list-row" style={{ cursor: 'default' }}>
              <div className="editorial-row-info">
                <span>Instansi</span>
                <h4>Dinas PUPR</h4>
              </div>
            </div>
          </div>
        </section>

        <section className="warga-panel-box">
          <div className="warga-section-header">
            <h2>Wewenang &amp; Status</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="editorial-list-row" style={{ cursor: 'default' }}>
              <div className="editorial-row-info">
                <span>Status Akun</span>
                <h4>Terverifikasi</h4>
              </div>
            </div>
            <div className="editorial-list-row" style={{ cursor: 'default' }}>
              <div className="editorial-row-info">
                <span>Hak Akses</span>
                <h4>Admin Proyek &amp; Laporan</h4>
              </div>
            </div>
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 14 }}>
            Akun resmi pengelola infrastruktur InfraView dengan wewenang menambah proyek, memperbarui progres &amp; dokumentasi, serta menindaklanjuti laporan masyarakat.
          </p>
        </section>
      </div>
    </div>
  );
}
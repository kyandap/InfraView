import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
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
        const res = await axios.get('/api/auth/verify', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const verifiedUser = res.data?.user;
        if (verifiedUser?.role !== 'pupr') {
          navigate('/', { replace: true });
          return;
        }

        let storedUser = {};
        try {
          storedUser = JSON.parse(localStorage.getItem('infraview_user') || '{}');
        } catch {
          storedUser = {};
        }

        if (!cancelled) setUser({ ...storedUser, ...verifiedUser });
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

  if (loading) {
    return (
      <div className="warga-loading">
        <p>Memuat profil petugas...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="warga-section">
        <div className="warga-alert-error">Profil petugas tidak ditemukan</div>
        <Link to="/dashboard/pupr" className="warga-action-link">
          ← Kembali ke Dashboard PUPR
        </Link>
      </div>
    );
  }

  return (
    <div className="warga-section">
      <div className="warga-page-header">
        <div>
          <h1 className="warga-page-title">Profil Petugas PUPR</h1>
          <p className="warga-page-subtitle">
            Informasi akun instansi Dinas Pekerjaan Umum dan Penataan Ruang pada sistem InfraView.
          </p>
        </div>
      </div>

      <div className="warga-profile-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--soft-blue), var(--yellow))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <span style={{ fontFamily: 'Sora', fontSize: '1.75rem', color: 'var(--midnight-navy)', fontWeight: '800' }}>
              {user.name?.charAt(0)?.toUpperCase() || 'P'}
            </span>
          </div>
          <div>
            <div style={{ fontSize: '1.25rem', color: 'var(--off-white)', fontWeight: '700', marginBottom: 4 }}>
              {user.name || 'Petugas Dinas PUPR'}
            </div>
            <div style={{ fontSize: '.9rem', color: 'var(--text-muted)' }}>
              {user.email || 'Email tidak tersedia'}
            </div>
          </div>
        </div>

        <div style={{ marginTop: '20px', paddingTop: '18px', borderTop: '1px solid rgba(255,255,255,.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span className="warga-meta">Peran Akun (ID #{user.user_id})</span>
            <span className="warga-badge status-active">Dinas PUPR</span>
          </div>
          <p>
            Akun resmi pengelola infrastruktur InfraView. Anda memiliki wewenang untuk menambah proyek pembangunan, memperbarui progres pekerjaan, mengunggah dokumentasi lapangan, serta menindaklanjuti laporan masyarakat.
          </p>
        </div>
      </div>

      <section className="warga-profile-card">
        <h2>Informasi Akun Instansi</h2>
        <div className="warga-profile-stats">
          <div className="warga-profile-stat-item">
            <div className="warga-profile-stats-label">Instansi</div>
            <div className="warga-profile-stats-value">Dinas PUPR</div>
          </div>
          <div className="warga-profile-stat-item">
            <div className="warga-profile-stats-label">Status Akun</div>
            <div className="warga-profile-stats-value">Terverifikasi</div>
          </div>
          <div className="warga-profile-stat-item">
            <div className="warga-profile-stats-label">Hak Akses</div>
            <div className="warga-profile-stats-value">Admin Proyek &amp; Laporan</div>
          </div>
        </div>
      </section>

      <div style={{ marginTop: '24px', maxWidth: 320 }}>
        <button
          type="button"
          className="warga-btn-primary"
          style={{ width: '100%' }}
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

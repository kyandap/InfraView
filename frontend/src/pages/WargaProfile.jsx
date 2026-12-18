import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import '../styles/global.css';

export default function WargaProfile() {
  const [user, setUser] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      const token = localStorage.getItem('infraview_token');
      if (!token) {
        navigate('/login', { replace: true });
        return;
      }

      // Ambil dari localStorage dulu agar nama langsung muncul
      try {
        const storedUser = JSON.parse(localStorage.getItem('infraview_user') || 'null');
        if (storedUser && !cancelled) setUser(storedUser);
      } catch {
        // abaikan jika JSON rusak
      }

      const headers = { Authorization: `Bearer ${token}` };

      const [verifyRes, reportsRes] = await Promise.allSettled([
        API.get('/api/auth/verify', { headers }),
        API.get('/api/reports', { headers }),
      ]);

      if (cancelled) return;

      if (verifyRes.status === 'fulfilled') {
        const verifiedUser = verifyRes.value.data?.user || verifyRes.value.data?.data;
        if (verifiedUser) {
          setUser((prev) => ({ ...(prev || {}), ...verifiedUser }));
        }
      }

      if (reportsRes.status === 'fulfilled') {
        const repList = reportsRes.value.data?.data || reportsRes.value.data || [];
        setReports(Array.isArray(repList) ? repList : []);
      }

      setLoading(false);
    };

    init();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('infraview_token');
    localStorage.removeItem('infraview_user');
    navigate('/login', { replace: true });
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="skeleton-stack">
        <div className="skeleton skeleton-header" />
        <div className="skeleton skeleton-hero" />
      </div>
    );
  }

  const displayName =
    user?.name ||
    user?.full_name ||
    user?.fullName ||
    user?.nama ||
    user?.username ||
    user?.email?.split('@')[0] ||
    'Warga';

  const avatarInitial = displayName.charAt(0).toUpperCase();
  const joinedDate = formatDate(user?.createdAt || user?.created_at);
  const completedCount = reports.filter((r) =>
    ['selesai', 'completed'].includes((r.status || '').toLowerCase())
  ).length;
  const processingCount = reports.filter((r) =>
    ['diproses', 'proses', 'active', 'in_progress'].includes((r.status || '').toLowerCase())
  ).length;

  return (
    <div className="warga-dashboard-wrap">
      <header className="warga-hero-header">
        <div>
          <span className="warga-eyebrow">Akun Pengguna</span>
          <h1 className="warga-page-title">Profil Saya</h1>
          <p className="warga-page-subtitle">
            Informasi akun dan ringkasan aktivitas pelaporanmu.
          </p>
        </div>
        <button
          type="button"
          className="warga-btn-outline"
          onClick={handleLogout}
        >
          Keluar Akun
        </button>
      </header>

      {/* Kartu Identitas Utama */}
      <section className="warga-panel-box accent-yellow">
        <div
          className="profile-identity-block"
          style={{ background: 'transparent', border: 'none', padding: 0, marginBottom: 0 }}
        >
          <div className="profile-avatar-lg">{avatarInitial}</div>
          <div className="profile-identity-info">
            <div className="profile-name-row">
              <h2>{displayName}</h2>
              <span className="warga-badge status-active">
                {user?.role || 'Warga'}
              </span>
            </div>
            <p>{user?.email || 'Email tidak tersedia'}</p>
            {joinedDate !== '-' && (
              <small>Bergabung sejak {joinedDate}</small>
            )}
          </div>
        </div>
      </section>

      {/* Grid Informasi Detail & Aktivitas */}
      <div className="warga-split-grid">
        <section className="warga-panel-box accent-blue">
          <div className="warga-section-header">
            <h2>Informasi Akun</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="editorial-list-row" style={{ cursor: 'default', borderLeftColor: 'var(--yellow)' }}>
              <div className="editorial-row-info">
                <span>Nama Lengkap</span>
                <h4>{displayName}</h4>
              </div>
            </div>

            <div className="editorial-list-row" style={{ cursor: 'default', borderLeftColor: 'var(--soft-blue)' }}>
              <div className="editorial-row-info">
                <span>Email</span>
                <h4>{user?.email || '-'}</h4>
              </div>
            </div>

            {(user?.phone || user?.phone_number || user?.no_hp) && (
              <div className="editorial-list-row" style={{ cursor: 'default', borderLeftColor: 'var(--mint)' }}>
                <div className="editorial-row-info">
                  <span>Nomor Telepon</span>
                  <h4>{user?.phone || user?.phone_number || user?.no_hp}</h4>
                </div>
              </div>
            )}

            <div className="editorial-list-row" style={{ cursor: 'default', borderLeftColor: 'var(--rose-pink)' }}>
              <div className="editorial-row-info">
                <span>Peran</span>
                <h4 style={{ textTransform: 'capitalize' }}>{user?.role || 'warga'}</h4>
              </div>
            </div>
          </div>
        </section>

        <section className="warga-panel-box accent-mint">
          <div className="warga-section-header">
            <h2>Ringkasan Laporan</h2>
            <Link to="/laporan" className="warga-action-link">
              Lihat Semua →
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="editorial-list-row" style={{ cursor: 'default', borderLeftColor: 'var(--yellow)' }}>
              <div className="editorial-row-info">
                <span>Total Laporan Dikirim</span>
                <h4>{reports.length} Laporan</h4>
              </div>
            </div>

            <div className="editorial-list-row" style={{ cursor: 'default', borderLeftColor: 'var(--soft-blue)' }}>
              <div className="editorial-row-info">
                <span>Sedang Diproses</span>
                <h4>{processingCount} Laporan</h4>
              </div>
            </div>

            <div className="editorial-list-row" style={{ cursor: 'default', borderLeftColor: 'var(--mint)' }}>
              <div className="editorial-row-info">
                <span>Selesai Ditangani</span>
                <h4>{completedCount} Laporan</h4>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
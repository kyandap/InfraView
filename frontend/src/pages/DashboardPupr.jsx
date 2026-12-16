import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/global.css';

const STATUS_LABELS = {
  perencanaan: 'Perencanaan',
  berjalan: 'Berjalan',
  ditunda: 'Ditunda',
  selesai: 'Selesai',
  menunggu_verifikasi: 'Menunggu Verifikasi',
  diteruskan: 'Diteruskan',
  dalam_penanganan: 'Dalam Penanganan',
  ditolak: 'Ditolak',
};

export default function DashboardPupr() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [projects, setProjects] = useState([]);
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

      try {
        const verifyRes = await axios.get('/api/auth/verify', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const verifiedUser = verifyRes.data?.user;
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

        const [dashRes, projectsRes, reportsRes] = await Promise.allSettled([
          axios.get('/api/dashboard', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('/api/projects', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('/api/reports', { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        if (!cancelled) {
          if (dashRes.status === 'fulfilled') {
            setStats(dashRes.value.data?.data || null);
          }
          setProjects(
            projectsRes.status === 'fulfilled' && Array.isArray(projectsRes.value.data?.data)
              ? projectsRes.value.data.data
              : []
          );
          setReports(
            reportsRes.status === 'fulfilled' && Array.isArray(reportsRes.value.data?.data)
              ? reportsRes.value.data.data
              : []
          );
          setLoading(false);
        }
      } catch (err) {
        console.error('PUPR Dashboard init error:', err.response?.data || err.message);
        if (!cancelled) setLoading(false);
      }
    };

    init();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  if (loading) {
    return (
      <div className="warga-loading">
        <p>Memuat dashboard Dinas PUPR...</p>
      </div>
    );
  }

  const activeProjectsCount =
    stats?.projects?.ongoing_projects ??
    projects.filter((p) => p.status === 'berjalan').length;

  const pendingReportsCount =
    stats?.reports?.pending_reports ??
    reports.filter((r) => r.status === 'menunggu_verifikasi').length;

  const totalReportsCount = stats?.reports?.total_reports ?? reports.length;

  const avgProgress =
    stats?.projects?.average_progress !== undefined
      ? Math.round(Number(stats.projects.average_progress))
      : projects.length > 0
        ? Math.round(projects.reduce((sum, p) => sum + (Number(p.actual_progress) || 0), 0) / projects.length)
        : 0;

  return (
    <div className="warga-dashboard">
      <div className="warga-page-header">
        <div>
          <h1 className="warga-page-title">
            Selamat Datang, {user?.name || 'Petugas PUPR'}!
          </h1>
          <p className="warga-page-subtitle">
            Panel kendali Dinas PUPR untuk memperbarui progres proyek infrastruktur dan menindaklanjuti laporan warga.
          </p>
        </div>
        <Link to="/pupr/proyek/buat" className="warga-btn-primary">
          + Tambah Proyek
        </Link>
      </div>

      <div className="warga-stats">
        <div className="warga-stat-card">
          <div className="stat-value">{activeProjectsCount}</div>
          <div className="stat-label">Proyek Berjalan</div>
        </div>
        <div className="warga-stat-card">
          <div className="stat-value">{pendingReportsCount}</div>
          <div className="stat-label">Menunggu Verifikasi</div>
        </div>
        <div className="warga-stat-card">
          <div className="stat-value">{totalReportsCount}</div>
          <div className="stat-label">Total Laporan Warga</div>
        </div>
        <div className="warga-stat-card">
          <div className="stat-value">{avgProgress}%</div>
          <div className="stat-label">Rata-rata Progres</div>
        </div>
      </div>

      {/* Daftar Proyek yang Dikelola */}
      <section className="warga-section" style={{ marginBottom: 0 }}>
        <div className="warga-section-header">
          <h2>Proyek Infrastruktur Terkini</h2>
          <Link to="/pupr/proyek" className="warga-action-link">
            Kelola Semua Proyek →
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="warga-empty-box">
            Belum ada proyek yang terdaftar. Klik &ldquo;Tambah Proyek&rdquo; untuk memulai.
          </div>
        ) : (
          <div className="warga-grid">
            {projects.slice(0, 6).map((proj) => (
              <div key={proj.project_id} className="warga-card">
                <div className="warga-card-header">
                  <h3>{proj.project_name}</h3>
                  <span className={`warga-badge status-${(proj.status || '').toLowerCase()}`}>
                    {STATUS_LABELS[proj.status] || proj.status || 'Perencanaan'}
                  </span>
                </div>
                <p>{proj.location || 'Lokasi tidak ditetapkan'}</p>
                <div>
                  <div className="warga-progress-bar">
                    <div
                      className="warga-progress-fill"
                      style={{ width: `${Number(proj.actual_progress) || 0}%` }}
                    />
                  </div>
                  <span className="warga-progress-text">
                    {Number(proj.actual_progress) || 0}% selesai (Target: {Number(proj.target_progress) || 0}%)
                  </span>
                </div>
                <div className="warga-card-footer">
                  <span className="warga-meta">{proj.category_name || 'Infrastruktur'}</span>
                  <Link to={`/pupr/proyek/${proj.project_id}`} className="warga-action-link">
                    Kelola &amp; Progres →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Laporan Warga Masuk */}
      <section className="warga-section" style={{ marginBottom: 0 }}>
        <div className="warga-section-header">
          <h2>Laporan Warga Terbaru</h2>
          <Link to="/pupr/laporan" className="warga-action-link">
            Semua Laporan Masuk →
          </Link>
        </div>

        {reports.length === 0 ? (
          <div className="warga-empty-box">
            Belum ada laporan kerusakan yang masuk dari warga.
          </div>
        ) : (
          <div className="warga-grid">
            {reports.slice(0, 6).map((report) => (
              <div key={report.report_id} className="warga-report-card">
                <div>
                  <div className="warga-card-header" style={{ marginBottom: 8 }}>
                    <h3 className="warga-report-card-title">{report.title || 'Laporan Tanpa Judul'}</h3>
                    <span className={`warga-badge status-${(report.status || '').toLowerCase()}`}>
                      {STATUS_LABELS[report.status] || report.status || 'Menunggu Verifikasi'}
                    </span>
                  </div>
                  <p className="warga-report-card-type">{report.infrastructure_type || 'Infrastruktur'}</p>
                  <p className="warga-report-card-date" style={{ marginTop: 4 }}>
                    Pelapor: {report.reporter_name || 'Warga'} •{' '}
                    {report.created_at ? new Date(report.created_at).toLocaleDateString('id-ID') : 'Baru saja'}
                  </p>
                </div>
                <div className="warga-card-footer">
                  <span className="warga-meta">{report.location || 'Lokasi belum diisi'}</span>
                  <Link to={`/pupr/laporan/${report.report_id}`} className="warga-action-link">
                    Tindak Lanjuti →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

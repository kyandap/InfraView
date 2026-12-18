
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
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
        const storedUser = JSON.parse(
          localStorage.getItem('infraview_user') || 'null'
        );

        if (storedUser && !cancelled) {
          setUser(storedUser);
        }
      } catch {
        console.error('Data user di localStorage tidak valid.');
      }

      try {
        // Verifikasi token melalui backend Railway
        const verifyRes = await API.get('/api/auth/verify', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const verifiedUser =
          verifyRes.data?.user ||
          verifyRes.data?.data?.user;

        const verifiedRole = String(
          verifiedUser?.role || ''
        ).toLowerCase().trim();

        console.log('PUPR verification response:', verifyRes.data);
        console.log('Verified role:', verifiedRole);

        // Jangan redirect jika backend tidak mengirimkan data role.
        if (!verifiedRole) {
          throw new Error('Role pengguna tidak ditemukan dari respons verifikasi.');
        }

        if (verifiedRole !== 'pupr') {
          console.error('Role tidak sesuai:', verifiedRole);

          if (verifiedRole === 'warga') {
            navigate('/dashboard/warga', { replace: true });
          } else {
            navigate('/login', { replace: true });
          }

          return;
        }

        if (!cancelled && verifiedUser) {
          setUser((prev) => ({
            ...(prev || {}),
            ...verifiedUser,
          }));
        }

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        // Ambil data proyek dan laporan dari backend
        const [projectsRes, reportsRes] = await Promise.allSettled([
          API.get('/api/projects', { headers }),
          API.get('/api/reports', { headers }),
        ]);

        if (!cancelled) {
          setProjects(
            projectsRes.status === 'fulfilled' &&
            Array.isArray(projectsRes.value.data?.data)
              ? projectsRes.value.data.data
              : []
          );

          setReports(
            reportsRes.status === 'fulfilled' &&
            Array.isArray(reportsRes.value.data?.data)
              ? reportsRes.value.data.data
              : []
          );

          if (projectsRes.status === 'rejected') {
            console.error('Gagal mengambil proyek:', projectsRes.reason);
          }

          if (reportsRes.status === 'rejected') {
            console.error('Gagal mengambil laporan:', reportsRes.reason);
          }

          setLoading(false);
        }
      } catch (err) {
        console.error(
          'PUPR Dashboard init error:',
          err.response?.data || err.message
        );

        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    init();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const formatLabel = (text) => {
    if (!text) return '-';

    if (STATUS_LABELS[text]) {
      return STATUS_LABELS[text];
    }

    return String(text)
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Baru saja';

    const d = new Date(dateStr);

    if (Number.isNaN(d.getTime())) return dateStr;

    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="skeleton-stack">
        <div className="skeleton skeleton-header" />
        <div className="warga-split-grid">
          <div className="skeleton skeleton-hero" />
          <div className="skeleton skeleton-feed" />
        </div>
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
    'Petugas PUPR';

  return (
    <div className="warga-dashboard-wrap">
      <header className="warga-hero-header">
        <div>
          <span className="warga-eyebrow">
            Panel Kendali Dinas PUPR
          </span>

          <h1 className="warga-page-title">
            Halo, {displayName}!
          </h1>

          <p className="warga-page-subtitle">
            Kelola progres proyek infrastruktur dan tindak lanjuti
            laporan masuk dari warga.
          </p>
        </div>

        <Link to="/pupr/proyek/buat" className="warga-btn-primary">
          + Tambah Proyek
        </Link>
      </header>

      <div className="warga-split-grid">
        <section className="warga-panel-box">
          <div className="warga-section-header">
            <h2>Proyek Infrastruktur Terkini</h2>

            <Link to="/pupr/proyek" className="warga-action-link">
              Kelola Semua →
            </Link>
          </div>

          {projects.length === 0 ? (
            <div className="warga-empty-box">
              Belum ada proyek yang terdaftar. Klik &ldquo;+ Tambah
              Proyek&rdquo; untuk memulai.
            </div>
          ) : (
            <div>
              {projects.slice(0, 6).map((proj) => {
                const pct = Math.round(
                  Number(proj.actual_progress) || 0
                );

                const targetPct = Math.round(
                  Number(proj.target_progress) || 0
                );

                return (
                  <div
                    key={proj.project_id}
                    className="editorial-list-row"
                    onClick={() =>
                      navigate(`/pupr/proyek/${proj.project_id}`)
                    }
                  >
                    <div className="editorial-row-info" style={{ flex: 1 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          flexWrap: 'wrap',
                          marginBottom: 4,
                        }}
                      >
                        <h4>
                          {proj.project_name || 'Proyek Tanpa Nama'}
                        </h4>

                        <span
                          className={`warga-badge status-${(
                            proj.status || ''
                          ).toLowerCase()}`}
                        >
                          {formatLabel(proj.status || 'perencanaan')}
                        </span>
                      </div>

                      <span>
                        {proj.category_name || 'Infrastruktur'} ·{' '}
                        {proj.location || 'Lokasi belum ditetapkan'}
                        {targetPct > 0 ? ` · Target ${targetPct}%` : ''}
                      </span>
                    </div>

                    <div className="editorial-row-progress">
                      <div
                        className="warga-progress-bar compact"
                        style={{ flex: 1 }}
                      >
                        <div
                          className="warga-progress-fill"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <strong>{pct}%</strong>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="warga-panel-box">
          <div className="warga-section-header">
            <h2>Laporan Warga Terbaru</h2>

            <Link to="/pupr/laporan" className="warga-action-link">
              Lihat Semua →
            </Link>
          </div>

          {reports.length === 0 ? (
            <div className="warga-empty-box">
              Belum ada laporan kerusakan yang masuk dari warga.
            </div>
          ) : (
            <div className="report-feed">
              {reports.slice(0, 6).map((report) => (
                <div
                  key={report.report_id}
                  className="report-feed-item"
                  onClick={() =>
                    navigate(`/pupr/laporan/${report.report_id}`)
                  }
                >
                  <div className="report-feed-top">
                    <h4>
                      {report.title || 'Laporan Tanpa Judul'}
                    </h4>

                    <span
                      className={`warga-badge status-${(
                        report.status || ''
                      ).toLowerCase()}`}
                    >
                      {formatLabel(
                        report.status || 'menunggu_verifikasi'
                      )}
                    </span>
                  </div>

                  <p className="report-feed-meta">
                    {formatLabel(
                      report.infrastructure_type || 'Infrastruktur'
                    )}{' '}
                    · {report.location || 'Lokasi belum diisi'}
                  </p>

                  <span className="report-feed-date">
                    Pelapor: {report.reporter_name || 'Warga'} ·{' '}
                    {formatDate(report.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

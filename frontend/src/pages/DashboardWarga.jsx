import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/global.css';

export default function DashboardWarga() {
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [progresses, setProgresses] = useState([]);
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
        if (verifiedUser?.role !== 'warga') {
          navigate('/', { replace: true });
          return;
        }
        if (!cancelled) setUser(verifiedUser);

        const [projectsRes, reportsRes] = await Promise.allSettled([
          axios.get('/api/projects', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('/api/reports', { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        const projList =
          projectsRes.status === 'fulfilled' && Array.isArray(projectsRes.value.data?.data)
            ? projectsRes.value.data.data
            : [];
        const repList =
          reportsRes.status === 'fulfilled' && Array.isArray(reportsRes.value.data?.data)
            ? reportsRes.value.data.data
            : [];

        if (!cancelled) {
          setProjects(projList);
          setReports(repList);
        }

        const progressPromises = projList.map((proj) =>
          axios.get(`/api/projects/${proj.id}/progress`, {
            headers: { Authorization: `Bearer ${token}` },
          })
        );

        const progressResults = await Promise.allSettled(progressPromises);
        const progressData = progressResults
          .map((r, idx) => {
            if (r.status !== 'fulfilled' || !r.value?.data) return null;
            const raw = r.value.data?.data || r.value.data;
            return {
              id: raw.id || projList[idx]?.id || idx,
              projectName: raw.projectName || projList[idx]?.name || 'Proyek',
              progress: raw.progress ?? projList[idx]?.progress ?? 0,
            };
          })
          .filter(Boolean);

        if (!cancelled) {
          setProgresses(progressData);
          setLoading(false);
        }
      } catch (err) {
        console.error('Dashboard init error:', err.response?.data || err.message);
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
        <p>Memuat dashboard...</p>
      </div>
    );
  }

  const activeProjectsCount = projects.filter(
    (p) => !p.status || p.status === 'active' || p.status === 'berjalan'
  ).length;

  const avgProgress =
    progresses.length > 0
      ? Math.round(progresses.reduce((sum, p) => sum + (Number(p.progress) || 0), 0) / progresses.length)
      : projects.length > 0
        ? Math.round(projects.reduce((sum, p) => sum + (Number(p.progress) || 0), 0) / projects.length)
        : 0;

  return (
    <div className="warga-dashboard">
      <div className="warga-page-header">
        <div>
          <h1 className="warga-page-title">
            Halo, {user?.name || 'Warga'}!
          </h1>
          <p className="warga-page-subtitle">
            Pantau progres pembangunan infrastruktur dan kelola laporan kerusakan di sekitarmu.
          </p>
        </div>
        <Link to="/laporan/buat" className="warga-btn-primary">
          + Buat Laporan
        </Link>
      </div>

      <div className="warga-stats">
        <div className="warga-stat-card">
          <div className="stat-value">{activeProjectsCount}</div>
          <div className="stat-label">Proyek Aktif</div>
        </div>
        <div className="warga-stat-card">
          <div className="stat-value">{reports.length}</div>
          <div className="stat-label">Laporan Masuk</div>
        </div>
        <div className="warga-stat-card">
          <div className="stat-value">{avgProgress}%</div>
          <div className="stat-label">Rata-rata Progres</div>
        </div>
      </div>

      <section className="warga-section" style={{ marginBottom: 0 }}>
        <div className="warga-section-header">
          <h2>Proyek Terbaru</h2>
          <Link to="/proyek" className="warga-action-link">
            Lihat Semua Proyek →
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="warga-empty-box">
            Belum ada proyek terdaftar saat ini.
          </div>
        ) : (
          <div className="warga-grid">
            {projects.slice(0, 6).map((proj) => (
              <div key={proj.id} className="warga-card">
                <div className="warga-card-header">
                  <h3>{proj.name}</h3>
                  <span className={`warga-badge status-${(proj.status || '').toLowerCase()}`}>
                    {proj.status || 'Aktif'}
                  </span>
                </div>
                <p>{proj.location || 'Lokasi tidak ditetapkan'}</p>
                {typeof proj.progress === 'number' && (
                  <div>
                    <div className="warga-progress-bar">
                      <div className="warga-progress-fill" style={{ width: `${proj.progress}%` }} />
                    </div>
                    <span className="warga-progress-text">{proj.progress}% selesai</span>
                  </div>
                )}
                <div className="warga-card-footer">
                  <span className="warga-meta">{proj.category || 'Infrastruktur'}</span>
                  <Link to={`/proyek/${proj.id}`} className="warga-action-link">
                    Detail →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="warga-section" style={{ marginBottom: 0 }}>
        <div className="warga-section-header">
          <h2>Progres Saat Ini</h2>
        </div>

        {progresses.length === 0 ? (
          <div className="warga-empty-box">
            Belum ada data progres proyek yang diawasi.
          </div>
        ) : (
          <div className="warga-grid">
            {progresses.map((prog) => (
              <div key={prog.id} className="warga-card">
                <h3>{prog.projectName || 'Proyek'}</h3>
                <div className="warga-progress-bar">
                  <div
                    className="warga-progress-fill"
                    style={{ width: `${prog.progress || 0}%` }}
                  />
                </div>
                <p className="warga-progress-text">{`${prog.progress || 0}% progres`}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="warga-section" style={{ marginBottom: 0 }}>
        <div className="warga-section-header">
          <h2>Laporan Terbaru</h2>
          <Link to="/laporan" className="warga-action-link">
            Semua Laporan →
          </Link>
        </div>

        {reports.length === 0 ? (
          <div className="warga-empty-box">
            Belum ada laporan yang dikirim.
          </div>
        ) : (
          <div className="warga-grid">
            {reports.slice(0, 6).map((report) => (
              <div key={report.id} className="warga-report-card">
                <div>
                  <div className="warga-card-header" style={{ marginBottom: 8 }}>
                    <h3 className="warga-report-card-title">{report.title || 'Laporan Tanpa Judul'}</h3>
                    <span className={`warga-badge status-${(report.status || '').toLowerCase()}`}>
                      {report.status || 'pending'}
                    </span>
                  </div>
                  <p className="warga-report-card-type">{report.type || 'Kerusakan'}</p>
                  <p className="warga-report-card-date" style={{ marginTop: 4 }}>
                    {report.createdAt || 'Baru saja'}
                  </p>
                </div>
                <div className="warga-card-footer">
                  <span className="warga-meta">{report.location || ''}</span>
                  <Link to={`/laporan/${report.id}`} className="warga-action-link">
                    Detail →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="warga-profile-card" style={{ marginBottom: 0 }}>
        <h3>Transparansi Infrastruktur</h3>
        <p>
          Melihat proyek, melaporkan kerusakan, dan memantau progres adalah bagian dari menjaga transparansi pembangunan bersama InfraView.
        </p>
      </div>
    </div>
  );
}

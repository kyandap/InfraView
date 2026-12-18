
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import '../styles/global.css';

const resolveImageUrl = (raw) => {
  if (!raw) return '';

  const url = String(raw).trim();

  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) {
    return url;
  }

  return url.startsWith('/') ? url : `/${url}`;
};

export default function DashboardWarga() {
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
        // Abaikan jika JSON rusak
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      // Ambil data dari backend Railway melalui API instance.
      const [verifyRes, projectsRes, reportsRes] =
        await Promise.allSettled([
          API.get('/api/auth/verify', { headers }),
          API.get('/api/projects', { headers }),
          API.get('/api/reports', { headers }),
        ]);

      if (cancelled) return;

      if (verifyRes.status === 'fulfilled') {
        const verifiedUser =
          verifyRes.value.data?.user ||
          verifyRes.value.data?.data;

        if (verifiedUser) {
          setUser((prev) => ({
            ...(prev || {}),
            ...verifiedUser,
          }));
        }
      } else {
        console.error(
          'Verify user error:',
          verifyRes.reason?.response?.data ||
          verifyRes.reason?.message
        );
      }

      let projectList = [];

      if (projectsRes.status === 'fulfilled') {
        const projList =
          projectsRes.value.data?.data ||
          projectsRes.value.data ||
          [];

        projectList = Array.isArray(projList) ? projList : [];
      } else {
        console.error(
          'Fetch projects error:',
          projectsRes.reason?.response?.data ||
          projectsRes.reason?.message
        );
      }

      // Ambil foto dokumentasi terbaru dari setiap proyek.
      const projectsWithImages = await Promise.all(
        projectList.map(async (project) => {
          const projectId =
            project.id ??
            project.project_id ??
            project.id_proyek ??
            project.uuid ??
            project._id;

          const existingImage =
            project.image ||
            project.photo ||
            project.photo_url ||
            project.thumbnail;

          if (!projectId) return project;

          try {
            const progressRes = await API.get(
              `/api/projects/${projectId}/progress`,
              { headers }
            );

            const progressList =
              progressRes.data?.data || [];

            const latestProgress = Array.isArray(progressList)
              ? progressList[0]
              : null;

            const imageMedia = latestProgress?.media?.find(
              (item) =>
                item.media_type === 'image' &&
                item.media_url
            );

            return {
              ...project,
              thumbnail:
                existingImage || imageMedia?.media_url || '',
            };
          } catch (err) {
            console.error(
              `Gagal mengambil dokumentasi proyek ${projectId}:`,
              err.response?.data || err.message
            );

            return {
              ...project,
              thumbnail: existingImage || '',
            };
          }
        })
      );

      if (cancelled) return;

      setProjects(projectsWithImages);

      if (reportsRes.status === 'fulfilled') {
        const repList =
          reportsRes.value.data?.data ||
          reportsRes.value.data ||
          [];

        setReports(Array.isArray(repList) ? repList : []);
      } else {
        console.error(
          'Fetch reports error:',
          reportsRes.reason?.response?.data ||
          reportsRes.reason?.message
        );
      }

      setLoading(false);
    };

    init().catch((err) => {
      console.error(
        'Dashboard initialization error:',
        err.response?.data || err.message
      );

      if (!cancelled) {
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const getProjectId = (p) =>
    p.id ?? p.project_id ?? p.id_proyek ?? p.uuid ?? p._id;

  const getProjectName = (p) =>
    p.name || p.title || p.project_name || 'Proyek Tanpa Nama';

  const getProjectProgress = (p) =>
    Math.round(Number(p.actual_progress ?? p.progress ?? 0));

  const getReportId = (r) =>
    r.id ?? r.report_id ?? r.id_laporan ?? r.uuid ?? r._id;

  const formatLabel = (text) => {
    if (!text) return '-';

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

  const handleOpenProject = (proj) => {
    const projectId = getProjectId(proj);

    if (!projectId) return;

    navigate(`/proyek/${projectId}`);
  };

  const handleOpenReport = (report) => {
    const reportId = getReportId(report);

    if (!reportId) return;

    navigate(`/laporan/${reportId}`);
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
    'Warga';

  const activeProjects = projects.filter(
    (p) =>
      !p.status ||
      ['active', 'berjalan', 'diproses'].includes(
        String(p.status).toLowerCase()
      )
  );

  const completedReports = reports.filter((r) =>
    ['completed', 'selesai'].includes(
      String(r.status || '').toLowerCase()
    )
  );

  return (
    <div className="warga-dashboard-wrap">

      <header className="warga-hero-header">
        <div>
          <span className="warga-eyebrow">
            Pemantauan Infrastruktur Publik
          </span>

          <h1 className="warga-page-title">
            Halo, {displayName}!
          </h1>

          <p className="warga-page-subtitle">
            Pantau langsung proyek yang sedang berjalan, progres
            pengerjaan, dan status laporanmu.
          </p>
        </div>

        <Link to="/laporan/buat" className="warga-btn-primary">
          + Buat Laporan
        </Link>
      </header>

      <div className="warga-split-grid">

        <div className="warga-col-stack">

          <section className="warga-panel-box accent-yellow">
            <div className="warga-section-header">
              <h2>Proyek Aktif</h2>

              <Link to="/proyek" className="warga-action-link">
                Semua Proyek →
              </Link>
            </div>

            {activeProjects.length === 0 ? (
              <div className="warga-empty-box">
                Belum ada proyek yang sedang aktif saat ini.
              </div>
            ) : (
              <div
                className="warga-col-stack"
                style={{ gap: 12 }}
              >
                {activeProjects.map((proj, idx) => {
                  const pct = getProjectProgress(proj);

                  const imgUrl = resolveImageUrl(
                    proj.thumbnail ||
                    proj.image ||
                    proj.photo ||
                    proj.photo_url
                  );

                  return (
                    <article
                      key={getProjectId(proj) || idx}
                      className="featured-project"
                      onClick={() => handleOpenProject(proj)}
                      style={{ cursor: 'pointer' }}
                    >
                      <div
                        className="featured-project-media"
                        style={{
                          position: 'relative',
                          overflow: 'hidden',
                        }}
                      >
                        {imgUrl && (
                          <img
                            src={imgUrl}
                            alt={getProjectName(proj)}
                            onError={(e) => {
                              console.error(
                                'Gagal memuat foto dashboard:',
                                imgUrl
                              );
                              e.currentTarget.style.display = 'none';
                            }}
                            style={{
                              position: 'absolute',
                              inset: 0,
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              objectPosition: 'center',
                              display: 'block',
                            }}
                          />
                        )}

                        <div
                          className="featured-project-overlay"
                          style={{
                            position: 'relative',
                            zIndex: 2,
                          }}
                        >
                          <span className="featured-tag">
                            {formatLabel(
                              proj.category ||
                              proj.category_name ||
                              proj.infrastructure_type ||
                              'Infrastruktur'
                            )}
                          </span>

                          <span
                            className={`warga-badge status-${(
                              proj.status || ''
                            ).toLowerCase()}`}
                          >
                            {formatLabel(proj.status || 'Berjalan')}
                          </span>
                        </div>
                      </div>

                      <div className="featured-project-body">
                        <h3>{getProjectName(proj)}</h3>

                        <p className="featured-location">
                          {proj.location || 'Lokasi belum ditetapkan'}
                        </p>

                        <div className="featured-progress-block">
                          <div className="progress-meta-row">
                            <span>Progres Pengerjaan</span>
                            <strong>{pct}%</strong>
                          </div>

                          <div className="warga-progress-bar">
                            <div
                              className="warga-progress-fill"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          className="warga-btn-outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenProject(proj);
                          }}
                        >
                          Lihat Detail Proyek →
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section className="warga-panel-box accent-blue">
            <div className="warga-section-header">
              <h2>Progres Pengerjaan Proyek</h2>
            </div>

            {projects.length === 0 ? (
              <div className="warga-empty-box">
                Belum ada data progres proyek.
              </div>
            ) : (
              <div>
                {projects.map((proj, idx) => {
                  const pct = getProjectProgress(proj);

                  return (
                    <div
                      key={getProjectId(proj) || idx}
                      className="editorial-list-row"
                      onClick={() => handleOpenProject(proj)}
                    >
                      <div className="editorial-row-info">
                        <h4>{getProjectName(proj)}</h4>
                        <span>
                          {proj.location || 'Lokasi belum ditetapkan'}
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

        </div>

        <div className="warga-col-stack">

          <section className="warga-panel-box accent-coral">
            <div className="warga-section-header">
              <h2>Laporan Dikirim</h2>

              <Link to="/laporan" className="warga-action-link">
                Lihat Semua →
              </Link>
            </div>

            {reports.length === 0 ? (
              <div className="warga-empty-box">
                <p style={{ marginBottom: 8 }}>
                  Belum ada laporan yang dikirim.
                </p>

                <Link
                  to="/laporan/buat"
                  className="warga-action-link"
                >
                  + Kirim Laporan Pertama
                </Link>
              </div>
            ) : (
              <div className="report-feed">
                {reports.slice(0, 5).map((report, idx) => (
                  <div
                    key={getReportId(report) || idx}
                    className="report-feed-item"
                    onClick={() => handleOpenReport(report)}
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
                        {formatLabel(report.status || 'Pending')}
                      </span>
                    </div>

                    <p className="report-feed-meta">
                      {formatLabel(
                        report.infrastructure_type ||
                        report.type ||
                        'Kerusakan'
                      )}{' '}
                      · {report.location || 'Lokasi belum diisi'}
                    </p>

                    <span className="report-feed-date">
                      {formatDate(
                        report.createdAt || report.created_at
                      )}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="warga-panel-box accent-mint">
            <div className="warga-section-header">
              <h2>Laporan Selesai</h2>
            </div>

            {completedReports.length === 0 ? (
              <div className="warga-empty-box">
                Belum ada laporan yang selesai ditangani.
              </div>
            ) : (
              <div className="report-feed">
                {completedReports.slice(0, 5).map((report, idx) => (
                  <div
                    key={getReportId(report) || idx}
                    className="report-feed-item completed"
                    onClick={() => handleOpenReport(report)}
                  >
                    <div className="report-feed-top">
                      <h4>
                        {report.title || 'Laporan Tanpa Judul'}
                      </h4>

                      <span className="warga-badge status-selesai">
                        {formatLabel(report.status || 'Selesai')}
                      </span>
                    </div>

                    <p className="report-feed-meta">
                      {formatLabel(
                        report.infrastructure_type ||
                        report.type ||
                        'Kerusakan'
                      )}{' '}
                      · {report.location || 'Lokasi belum diisi'}
                    </p>

                    <span className="report-feed-date">
                      {formatDate(
                        report.createdAt || report.created_at
                      )}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

        </div>
      </div>
    </div>
  );
}

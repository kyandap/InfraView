import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import API from '../services/api';
import '../styles/global.css';

const FALLBACK_BACKEND_ORIGIN = 'https://infraview-production-9b9382e4.up.railway.app';

const getBackendOrigin = () => {
  const base =
    API.defaults?.baseURL ||
    import.meta.env.VITE_API_URL ||
    FALLBACK_BACKEND_ORIGIN;
  return String(base).replace(/\/+$/, '');
};

const resolveImageUrl = (raw) => {
  if (!raw) return '';

  const url = String(raw).trim();

  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:')
  ) {
    return url;
  }

  const origin = getBackendOrigin();
  return url.startsWith('/') ? `${origin}${url}` : `${origin}/${url}`;
};

export default function ProjectDetail() {
  const { id } = useParams();

  const [project, setProject] = useState(null);
  const [progressList, setProgressList] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    const fetchProjectDetail = async () => {
      const token = localStorage.getItem('infraview_token');

      if (!token) {
        navigate('/login', { replace: true });
        return;
      }

      if (!id || id === 'undefined' || id === 'null') {
        setErrorMsg('ID proyek tidak valid pada URL.');
        setLoading(false);
        return;
      }

      try {
        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };

        const [projRes, progRes] = await Promise.allSettled([
          API.get(`/api/projects/${id}`, config),
          API.get(`/api/projects/${id}/progress`, config),
        ]);

        // Detail proyek
        if (projRes.status === 'fulfilled') {
          const raw =
            projRes.value.data?.data ||
            projRes.value.data ||
            null;

          if (!cancelled) {
            setProject(raw);
          }
        } else {
          const msg =
            projRes.reason?.response?.data?.message ||
            `Gagal memuat detail proyek (ID: ${id}).`;

          console.error(
            'Gagal mengambil detail proyek:',
            projRes.reason?.response?.data ||
              projRes.reason?.message
          );

          if (!cancelled) {
            setErrorMsg(msg);
          }
        }

        // Progres proyek
        if (progRes.status === 'fulfilled') {
          const rawProg =
            progRes.value.data?.data ||
            progRes.value.data ||
            [];

          const list = Array.isArray(rawProg)
            ? rawProg
            : rawProg
              ? [rawProg]
              : [];

          if (!cancelled) {
            setProgressList(list);
          }
        } else {
          console.error(
            'Gagal mengambil data progres:',
            progRes.reason?.response?.data ||
              progRes.reason?.message
          );

          if (!cancelled) {
            setProgressList([]);
          }
        }
      } catch (err) {
        console.error(
          'Fetch project detail error:',
          err.response?.data || err.message
        );

        if (!cancelled) {
          setErrorMsg(
            err.response?.data?.message ||
              'Terjadi kesalahan saat memuat proyek.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProjectDetail();

    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  const formatLabel = (text) => {
    if (!text) return '-';

    return String(text)
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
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

  const formatRupiah = (val) => {
    const num = Number(val);

    if (!val || Number.isNaN(num)) return '-';

    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(num);
  };

  if (loading) {
    return (
      <div className="skeleton-stack">
        <div className="skeleton skeleton-header" />
        <div className="skeleton skeleton-hero" />
      </div>
    );
  }

  if (errorMsg || !project) {
    return (
      <div className="warga-section">
        <div style={{ marginBottom: 14 }}>
          <Link to="/proyek" className="warga-action-link">
            ← Kembali ke Daftar Proyek
          </Link>
        </div>

        <div className="warga-alert-error">
          {errorMsg || 'Proyek tidak ditemukan.'}
        </div>
      </div>
    );
  }

  const progressData = progressList[0] || null;

  const projectId =
    project.id ??
    project.project_id ??
    project.id_proyek ??
    project._id ??
    id;

  const projectName =
    project.name ||
    project.title ||
    project.project_name ||
    'Proyek Infrastruktur';

  const category = formatLabel(
    project.category ||
      project.infrastructure_type ||
      project.category_name ||
      'Infrastruktur'
  );

  const status = project.status || 'Berjalan';
  const location = project.location || 'Lokasi belum ditetapkan';

  const description =
    project.description ||
    'Belum ada deskripsi untuk proyek ini.';

  const pct = Math.round(
    Number(
      progressData?.progress_percentage ??
        progressData?.actual_progress ??
        progressData?.progress ??
        project.actual_progress ??
        project.progress ??
        0
    )
  );

  const targetPct = Math.round(
    Number(
      project.target_progress ??
        progressData?.target_progress ??
        100
    )
  );

  const budget = formatRupiah(project.budget);

  const startDate = formatDate(
    project.start_date || project.startDate
  );

  const endDate = formatDate(
    project.end_date || project.endDate
  );

  const imageMedia = progressList
    .flatMap((p) => p.media || [])
    .find(
      (item) =>
        item &&
        String(item.media_type || '').toLowerCase() === 'image' &&
        item.media_url
    );

  const imgUrl = resolveImageUrl(
    imageMedia?.media_url ||
      project.image ||
      project.photo ||
      project.photo_url ||
      project.thumbnail
  );

  const hasCoordinates =
    project.latitude != null &&
    project.longitude != null &&
    project.latitude !== '' &&
    project.longitude !== '';

  return (
    <div className="warga-dashboard-wrap">
      <div>
        <Link to="/proyek" className="warga-action-link">
          ← Kembali ke Daftar Proyek
        </Link>
      </div>

      <header className="warga-hero-header">
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: 6,
            }}
          >
            <span className="featured-tag">{category}</span>

            <span className={`warga-badge status-${status.toLowerCase()}`}>
              {formatLabel(status)}
            </span>
          </div>

          <h1 className="warga-page-title">{projectName}</h1>
          <p className="warga-page-subtitle">{location}</p>
        </div>

        <Link
          to={`/proyek/${projectId}/dokumentasi`}
          className="warga-btn-outline"
        >
          Lihat Dokumentasi →
        </Link>
      </header>

      <div className="warga-split-grid">
        <div className="warga-col-stack">
          <section className="warga-panel-box accent-yellow">
            <div className="warga-section-header">
              <h2>Progres Terkini</h2>

              <strong
                style={{
                  color: 'var(--yellow)',
                  fontFamily: 'Sora, sans-serif',
                  fontSize: '1.15rem',
                }}
              >
                {pct}%
              </strong>
            </div>

            <div
              className="warga-progress-bar"
              style={{ height: 10, marginBottom: 10 }}
            >
              <div
                className="warga-progress-fill"
                style={{ width: `${pct}%` }}
              />
            </div>

            <div
              className="progress-meta-row"
              style={{ marginBottom: 0 }}
            >
              <span>
                Realisasi: <strong>{pct}%</strong> selesai
              </span>

              <span>
                Target: <strong>{targetPct}%</strong>
              </span>
            </div>
          </section>

          <section className="warga-panel-box accent-blue">
            <div className="warga-section-header">
              <h2>Deskripsi Proyek</h2>
            </div>

            <p
              style={{
                fontSize: '0.92rem',
                color: 'var(--text-muted)',
                lineHeight: 1.65,
              }}
            >
              {description}
            </p>

            {imgUrl && (
              <img
                src={imgUrl}
                alt={projectName}
                style={{
                  width: '100%',
                  maxHeight: 340,
                  objectFit: 'cover',
                  borderRadius: 12,
                  marginTop: 14,
                  border: '1px solid var(--border)',
                }}
                onError={(e) => {
                  console.error('Gagal memuat foto proyek:', imgUrl);
                  e.currentTarget.style.display = 'none';
                }}
              />
            )}

            {!imgUrl && (
              <p
                style={{
                  marginTop: 14,
                  fontSize: '0.85rem',
                  color: 'var(--text-muted)',
                }}
              >
                Belum ada foto dokumentasi proyek.
              </p>
            )}
          </section>
        </div>

        <aside className="warga-col-stack">
          <section className="warga-panel-box accent-coral">
            <div className="warga-section-header">
              <h2>Informasi Proyek</h2>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div
                className="editorial-list-row"
                style={{
                  cursor: 'default',
                  borderLeftColor: 'var(--yellow)',
                }}
              >
                <div className="editorial-row-info">
                  <span>Lokasi</span>
                  <h4>{location}</h4>
                </div>
              </div>

              <div
                className="editorial-list-row"
                style={{
                  cursor: 'default',
                  borderLeftColor: 'var(--mint)',
                }}
              >
                <div className="editorial-row-info">
                  <span>Anggaran</span>
                  <h4>{budget}</h4>
                </div>
              </div>

              <div
                className="editorial-list-row"
                style={{
                  cursor: 'default',
                  borderLeftColor: 'var(--soft-blue)',
                }}
              >
                <div className="editorial-row-info">
                  <span>Tanggal Mulai</span>
                  <h4>{startDate}</h4>
                </div>
              </div>

              {endDate !== '-' && (
                <div
                  className="editorial-list-row"
                  style={{
                    cursor: 'default',
                    borderLeftColor: 'var(--rose-pink)',
                  }}
                >
                  <div className="editorial-row-info">
                    <span>Target Selesai</span>
                    <h4>{endDate}</h4>
                  </div>
                </div>
              )}

              {hasCoordinates && (
                <div
                  className="editorial-list-row"
                  style={{
                    cursor: 'default',
                    borderLeftColor: 'var(--soft-pink)',
                  }}
                >
                  <div className="editorial-row-info">
                    <span>Koordinat</span>
                    <h4 style={{ fontSize: '0.84rem' }}>
                      {project.latitude}, {project.longitude}
                    </h4>
                  </div>
                </div>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import '../styles/global.css';

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      const token = localStorage.getItem('infraview_token');
      if (!token) {
        navigate('/login', { replace: true });
        return;
      }

      try {
        const projRes = await axios.get(`/api/projects/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!cancelled) setProject(projRes.data?.data || null);

        try {
          const progRes = await axios.get(`/api/projects/${id}/progress`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!cancelled) setProgress(progRes.data?.data || progRes.data || null);
        } catch {
          // Optional progress endpoint fallback
        }
      } catch (err) {
        console.error('Fetch project detail error:', err.response?.data || err.message);
        if (!cancelled) navigate('/proyek', { replace: true });
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="warga-loading">
        <p>Memuat detail proyek...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="warga-section">
        <div className="warga-alert-error">Proyek tidak ditemukan</div>
        <Link to="/proyek" className="warga-action-link">
          ← Kembali ke Daftar Proyek
        </Link>
      </div>
    );
  }

  const currentProgress = progress?.progress ?? project.progress ?? 0;

  return (
    <div className="warga-section">
      <div style={{ marginBottom: 16 }}>
        <Link to="/proyek" className="warga-action-link">
          ← Kembali ke Daftar Proyek
        </Link>
      </div>

      <div className="warga-page-header">
        <div>
          <h1 className="warga-page-title">{project.name}</h1>
          {project.status && (
            <span className={`warga-badge status-${project.status.toLowerCase()}`}>
              {project.status}
            </span>
          )}
        </div>
        <Link to={`/proyek/${id}/dokumentasi`} className="warga-btn-outline">
          Lihat Dokumentasi
        </Link>
      </div>

      {/* Project Info Cards */}
      <div className="warga-stats" style={{ marginBottom: 24 }}>
        {project.location && (
          <div className="warga-stat-card">
            <div className="stat-label" style={{ marginBottom: 6 }}>Lokasi</div>
            <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--off-white)' }}>
              {project.location}
            </div>
          </div>
        )}
        {project.category && (
          <div className="warga-stat-card">
            <div className="stat-label" style={{ marginBottom: 6 }}>Kategori</div>
            <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--off-white)', textTransform: 'capitalize' }}>
              {project.category}
            </div>
            {project.categoryDescription && (
              <div className="warga-meta" style={{ marginTop: 4 }}>{project.categoryDescription}</div>
            )}
          </div>
        )}
        {(project.startDate || project.endDate) && (
          <div className="warga-stat-card">
            <div className="stat-label" style={{ marginBottom: 6 }}>Periode Pelaksanaan</div>
            <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--off-white)' }}>
              {project.startDate || '—'} - {project.endDate || '—'}
            </div>
          </div>
        )}
      </div>

      {/* Progress Indicator */}
      <div className="warga-profile-card">
        <h2>Progress Terkini</h2>
        <div className="warga-progress-bar">
          <div className="warga-progress-fill" style={{ width: `${currentProgress}%` }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <p className="warga-progress-text">{currentProgress}% progres selesai</p>
          {progress?.targetDate && (
            <p className="warga-meta">Target selesai: {progress.targetDate}</p>
          )}
        </div>
      </div>

      {/* Project Description */}
      {project.description && (
        <section className="warga-profile-card">
          <h2>Deskripsi Proyek</h2>
          <p>{project.description}</p>
        </section>
      )}

      {/* Project Documentation Preview */}
      {project.documentation && project.documentation.length > 0 && (
        <section className="warga-section">
          <div className="warga-section-header">
            <h2>Dokumentasi</h2>
            <Link to={`/proyek/${id}/dokumentasi`} className="warga-action-link">
              Lihat Semua →
            </Link>
          </div>
          <div className="warga-grid">
            {project.documentation.map((doc, idx) => (
              <div key={idx} className="warga-card">
                <img
                  src={doc.url || '/images/placeholder.jpg'}
                  alt={doc.title || `Dokumentasi ${idx + 1}`}
                  style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '10px' }}
                />
                <h3>{doc.title || 'Tanpa Judul'}</h3>
                <p className="warga-meta">{doc.date || 'Tidak diketahui'}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Progress History */}
      {project.progressHistory && project.progressHistory.length > 0 && (
        <section className="warga-section">
          <h2 style={{ marginBottom: 16 }}>Riwayat Progress</h2>
          <div className="warga-grid">
            {project.progressHistory.map((ph, idx) => (
              <div key={idx} className="warga-card">
                <div className="warga-card-header">
                  <h3>{ph.date || `Tahap ${idx + 1}`}</h3>
                  <span className="warga-progress-text">
                    {ph.progress ?? currentProgress}%
                  </span>
                </div>
                {ph.notes && <p>{ph.notes}</p>}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

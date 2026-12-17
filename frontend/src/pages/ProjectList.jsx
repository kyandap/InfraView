import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/global.css';

export default function ProjectList() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    const fetchProjects = async () => {
      const token = localStorage.getItem('infraview_token');
      if (!token) {
        navigate('/login', { replace: true });
        return;
      }

      try {
        const res = await axios.get('/api/projects', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!cancelled) {
          const list = res.data?.data || res.data || [];
          setProjects(Array.isArray(list) ? list : []);
        }
      } catch (err) {
        console.error('Fetch projects error:', err.response?.data || err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProjects();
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

  const formatLabel = (text) => {
    if (!text) return '-';
    return String(text)
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const getAccentColor = (status) => {
    const s = (status || '').toLowerCase();
    if (['completed', 'selesai'].includes(s)) return 'var(--mint)';
    if (['delayed', 'terlambat'].includes(s)) return 'var(--rose-pink)';
    return 'var(--yellow)';
  };

  const filteredProjects = useMemo(() => {
    let result = [...projects];

    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();
      result = result.filter(
        (p) =>
          getProjectName(p).toLowerCase().includes(query) ||
          (p.location && p.location.toLowerCase().includes(query))
      );
    }

    if (selectedCategory) {
      result = result.filter(
        (p) =>
          (p.category || p.infrastructure_type || '').toLowerCase() ===
          selectedCategory.toLowerCase()
      );
    }

    if (selectedStatus) {
      result = result.filter((p) => {
        const s = (p.status || '').toLowerCase();
        if (selectedStatus === 'active') return ['active', 'berjalan', 'diproses'].includes(s);
        if (selectedStatus === 'completed') return ['completed', 'selesai'].includes(s);
        if (selectedStatus === 'delayed') return ['delayed', 'terlambat'].includes(s);
        return s === selectedStatus.toLowerCase();
      });
    }

    return result;
  }, [projects, searchQuery, selectedCategory, selectedStatus]);

  const handleOpenDetail = (proj) => {
    const projectId = getProjectId(proj);
    if (!projectId) {
      console.log('DATA PROYEK (ID tidak ditemukan):', proj);
      return;
    }
    navigate(`/proyek/${projectId}`);
  };

  if (loading) {
    return (
      <div className="skeleton-stack">
        <div className="skeleton skeleton-header" />
        <div className="skeleton skeleton-hero" />
      </div>
    );
  }

  return (
    <div className="warga-dashboard-wrap">
      <header className="warga-hero-header">
        <div>
          <h1 className="warga-page-title">Proyek Pembangunan</h1>
          <p className="warga-page-subtitle">
            Pantau status dan progres proyek infrastruktur di wilayahmu.
          </p>
        </div>
        <div className="warga-count-pill">
          <strong>{filteredProjects.length}</strong> proyek
        </div>
      </header>

      <section className="warga-panel-box accent-yellow" style={{ padding: '20px 22px' }}>
        {/* Filter Bar */}
        <div
          className="warga-filter-bar"
          style={{
            marginBottom: 20,
            paddingBottom: 16,
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <input
            type="text"
            className="warga-input"
            placeholder="Cari nama proyek atau lokasi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            className="warga-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">Semua Kategori</option>
            <option value="infrastruktur">Infrastruktur</option>
            <option value="lingkungan">Lingkungan</option>
            <option value="transportasi">Transportasi</option>
          </select>
          <select
            className="warga-select"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="">Semua Status</option>
            <option value="active">Berjalan / Aktif</option>
            <option value="completed">Selesai</option>
            <option value="delayed">Terlambat</option>
          </select>
        </div>

        {/* Daftar Proyek */}
        {filteredProjects.length === 0 ? (
          <div className="warga-empty-box">
            Tidak ada proyek yang cocok dengan filter.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {filteredProjects.map((proj, idx) => {
              const pct = getProjectProgress(proj);
              const imgUrl = proj.image || proj.photo || proj.thumbnail || proj.photo_url;
              const key = getProjectId(proj) || idx;
              const statusLabel = formatLabel(proj.status || 'Berjalan');
              const categoryLabel = formatLabel(
                proj.category || proj.infrastructure_type || 'Umum'
              );

              return (
                <article
                  key={key}
                  onClick={() => handleOpenDetail(proj)}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '190px 1fr',
                    gap: 20,
                    alignItems: 'center',
                    padding: '16px 18px',
                    background: 'rgba(255, 255, 255, 0.035)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderLeft: `3px solid ${getAccentColor(proj.status)}`,
                    borderRadius: 12,
                    cursor: 'pointer',
                    transition: 'all 0.18s ease',
                  }}
                >
                  <div
                    className="project-wide-thumb"
                    style={{
                      height: 118,
                      ...(imgUrl ? { backgroundImage: `url(${imgUrl})` } : {}),
                    }}
                  >
                    <span className="featured-tag">{categoryLabel}</span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 12,
                      }}
                    >
                      <div>
                        <h3 style={{ fontSize: '1.08rem', color: 'var(--off-white)', marginBottom: 4 }}>
                          {getProjectName(proj)}
                        </h3>
                        <p style={{ fontSize: '0.84rem', color: 'var(--soft-blue)' }}>
                          {proj.location || 'Lokasi tidak ditetapkan'}
                        </p>
                      </div>
                      <span className={`warga-badge status-${(proj.status || '').toLowerCase()}`}>
                        {statusLabel}
                      </span>
                    </div>

                    {proj.description && (
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        {proj.description}
                      </p>
                    )}

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'space-between',
                        gap: 18,
                        marginTop: 4,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 180 }}>
                        <div className="progress-meta-row">
                          <span>Progres Pengerjaan</span>
                          <strong>{pct}%</strong>
                        </div>
                        <div className="warga-progress-bar compact">
                          <div className="warga-progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>

                      <button
                        type="button"
                        className="warga-btn-outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDetail(proj);
                        }}
                      >
                        Lihat Detail →
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
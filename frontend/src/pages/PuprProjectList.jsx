import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import '../styles/global.css';

const STATUS_LABELS = {
  perencanaan: 'Perencanaan',
  berjalan: 'Berjalan',
  ditunda: 'Ditunda',
  selesai: 'Selesai',
};

export default function PuprProjectList() {
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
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
        const [projRes, catRes] = await Promise.allSettled([
          API.get('/api/projects', { headers: { Authorization: `Bearer ${token}` } }),
          API.get('/api/categories'),
        ]);

        if (!cancelled) {
          if (projRes.status === 'fulfilled') {
            setProjects(Array.isArray(projRes.value.data?.data) ? projRes.value.data.data : []);
          }
          if (catRes.status === 'fulfilled') {
            setCategories(Array.isArray(catRes.value.data?.data) ? catRes.value.data.data : []);
          }
        }
      } catch (err) {
        console.error('Fetch projects error:', err.response?.data || err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const filteredProjects = useMemo(() => {
    let result = [...projects];

    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();
      result = result.filter(
        (p) =>
          (p.project_name && p.project_name.toLowerCase().includes(query)) ||
          (p.location && p.location.toLowerCase().includes(query))
      );
    }

    if (selectedCategory) {
      result = result.filter((p) => String(p.category_id) === String(selectedCategory));
    }

    if (selectedStatus) {
      result = result.filter(
        (p) => (p.status || '').toLowerCase() === selectedStatus.toLowerCase()
      );
    }

    return result;
  }, [projects, searchQuery, selectedCategory, selectedStatus]);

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
          <h1 className="warga-page-title">Kelola Proyek Pembangunan</h1>
          <p className="warga-page-subtitle">
            Tambah proyek baru, perbarui detail &amp; status, serta catat progres lapangan.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div className="warga-count-pill">
            <strong>{filteredProjects.length}</strong> proyek
          </div>
          <Link to="/pupr/proyek/buat" className="warga-btn-primary">
            + Tambah Proyek
          </Link>
        </div>
      </header>

      <section className="warga-panel-box" style={{ padding: '20px 22px' }}>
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
            {categories.map((cat) => (
              <option key={cat.category_id} value={cat.category_id}>
                {cat.category_name}
              </option>
            ))}
          </select>
          <select
            className="warga-select"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="">Semua Status</option>
            <option value="perencanaan">Perencanaan</option>
            <option value="berjalan">Berjalan</option>
            <option value="ditunda">Ditunda</option>
            <option value="selesai">Selesai</option>
          </select>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="warga-empty-box">Tidak ada proyek yang ditemukan.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredProjects.map((proj) => {
              const pct = Math.round(Number(proj.actual_progress) || 0);
              const targetPct = Math.round(Number(proj.target_progress) || 0);

              return (
                <article
                  key={proj.project_id}
                  className="report-feed-item"
                  onClick={() => navigate(`/pupr/proyek/${proj.project_id}`)}
                  style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '16px 18px' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                    <div>
                      <h3 style={{ fontSize: '1.05rem', color: 'var(--off-white)', marginBottom: 4 }}>
                        {proj.project_name}
                      </h3>
                      <p style={{ fontSize: '0.84rem', color: 'var(--soft-blue)' }}>
                        {proj.category_name || 'Umum'} · {proj.location || 'Lokasi tidak ditetapkan'}
                      </p>
                    </div>
                    <span className={`warga-badge status-${(proj.status || '').toLowerCase()}`}>
                      {STATUS_LABELS[proj.status] || proj.status || 'Perencanaan'}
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
                      flexWrap: 'wrap',
                      marginTop: 2,
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <div className="progress-meta-row">
                        <span>Progres Aktual (Target {targetPct}%)</span>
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
                        navigate(`/pupr/proyek/${proj.project_id}`);
                      }}
                    >
                      Kelola Proyek →
                    </button>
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
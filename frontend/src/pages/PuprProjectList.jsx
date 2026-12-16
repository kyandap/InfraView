import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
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
          axios.get('/api/projects', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('/api/categories'),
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
      <div className="warga-loading">
        <p>Memuat daftar proyek...</p>
      </div>
    );
  }

  return (
    <div className="warga-section">
      <div className="warga-page-header">
        <div>
          <h1 className="warga-page-title">Kelola Proyek Pembangunan</h1>
          <p className="warga-page-subtitle">
            Tambah proyek baru, perbarui detail &amp; status proyek, serta catat progres lapangan.
          </p>
        </div>
        <Link to="/pupr/proyek/buat" className="warga-btn-primary">
          + Tambah Proyek
        </Link>
      </div>

      <div className="warga-filter-bar">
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
        <div className="warga-empty-box">
          Tidak ada proyek yang ditemukan.
        </div>
      ) : (
        <div className="warga-grid">
          {filteredProjects.map((proj) => (
            <div key={proj.project_id} className="warga-card">
              <div className="warga-card-header">
                <h3>{proj.project_name}</h3>
                <span className={`warga-badge status-${(proj.status || '').toLowerCase()}`}>
                  {STATUS_LABELS[proj.status] || proj.status || 'Perencanaan'}
                </span>
              </div>

              <p>{proj.location || 'Lokasi tidak ditetapkan'}</p>
              <p className="warga-meta">{proj.description || 'Tidak ada deskripsi'}</p>

              <div>
                <div className="warga-progress-bar">
                  <div
                    className="warga-progress-fill"
                    style={{ width: `${Number(proj.actual_progress) || 0}%` }}
                  />
                </div>
                <span className="warga-progress-text">
                  Aktual: {Number(proj.actual_progress) || 0}% / Target: {Number(proj.target_progress) || 0}%
                </span>
              </div>

              <div className="warga-card-footer">
                <span className="warga-meta">{proj.category_name || 'Umum'}</span>
                <Link to={`/pupr/proyek/${proj.project_id}`} className="warga-action-link">
                  Kelola Proyek →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
          setProjects(Array.isArray(res.data?.data) ? res.data.data : []);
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

  const filteredProjects = useMemo(() => {
    let result = [...projects];

    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();
      result = result.filter(
        (p) =>
          (p.name && p.name.toLowerCase().includes(query)) ||
          (p.location && p.location.toLowerCase().includes(query))
      );
    }

    if (selectedCategory) {
      result = result.filter(
        (p) => (p.category || '').toLowerCase() === selectedCategory.toLowerCase()
      );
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
          <h1 className="warga-page-title">Daftar Proyek Pembangunan</h1>
          <p className="warga-page-subtitle">
            Cari dan pantau status pengerjaan proyek infrastruktur di wilayahmu.
          </p>
        </div>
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
          <option value="active">Aktif</option>
          <option value="completed">Selesai</option>
          <option value="delayed">Terlambat</option>
        </select>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="warga-empty-box">
          Tidak ada proyek yang cocok dengan filter Anda.
        </div>
      ) : (
        <div className="warga-grid">
          {filteredProjects.map((proj) => (
            <div key={proj.id} className="warga-card">
              <div className="warga-card-header">
                <h3>{proj.name}</h3>
                <span className={`warga-badge status-${(proj.status || '').toLowerCase()}`}>
                  {proj.status || '—'}
                </span>
              </div>

              <p>{proj.location || 'Lokasi tidak ditetapkan'}</p>
              <p className="warga-meta">{proj.description || 'Tidak ada deskripsi'}</p>

              <div>
                <div className="warga-progress-bar">
                  <div
                    className="warga-progress-fill"
                    style={{ width: `${proj.progress || 0}%` }}
                  />
                </div>
                <span className="warga-progress-text">Progres: {proj.progress || 0}%</span>
              </div>

              <div className="warga-card-footer">
                <span className="warga-meta">{proj.category || 'Umum'}</span>
                <Link to={`/proyek/${proj.id}`} className="warga-action-link">
                  Detail →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/global.css';

export default function CreateProject() {
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    project_name: '',
    category_id: '',
    location: '',
    description: '',
    budget: '',
    target_progress: 100,
    start_date: '',
    end_date: '',
    latitude: '',
    longitude: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get('/api/categories')
      .then((res) => {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        setCategories(list);
        if (list.length > 0) {
          setFormData((prev) => ({
            ...prev,
            category_id: prev.category_id || String(list[0].category_id),
          }));
        }
      })
      .catch((err) => {
        console.error('Fetch categories error:', err.response?.data || err.message);
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.project_name.trim()) {
      setError('Nama proyek wajib diisi');
      return;
    }
    if (!formData.category_id) {
      setError('Kategori proyek wajib dipilih');
      return;
    }
    if (!formData.location.trim()) {
      setError('Lokasi proyek wajib diisi');
      return;
    }
    if (!formData.budget || Number(formData.budget) < 0) {
      setError('Anggaran proyek wajib diisi dan tidak boleh negatif');
      return;
    }
    if (!formData.start_date || !formData.end_date) {
      setError('Tanggal mulai dan target selesai wajib diisi');
      return;
    }
    if (new Date(formData.end_date) < new Date(formData.start_date)) {
      setError('Tanggal selesai tidak boleh lebih awal dari tanggal mulai');
      return;
    }

    const token = localStorage.getItem('infraview_token');
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        project_name: formData.project_name.trim(),
        category_id: Number(formData.category_id),
        description: formData.description.trim() || null,
        location: formData.location.trim(),
        budget: Number(formData.budget),
        target_progress: Number(formData.target_progress) || 100,
        start_date: formData.start_date,
        end_date: formData.end_date,
        latitude: formData.latitude !== '' ? Number(formData.latitude) : null,
        longitude: formData.longitude !== '' ? Number(formData.longitude) : null,
      };

      const res = await axios.post('/api/projects', payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const createdId = res.data?.data?.project_id;
      navigate(createdId ? `/pupr/proyek/${createdId}` : '/pupr/proyek');
    } catch (err) {
      console.error('Create project error:', err.response?.data || err.message);
      setError(err.response?.data?.message || 'Gagal menambahkan proyek baru. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="warga-section">
      <div style={{ marginBottom: 16 }}>
        <Link to="/pupr/proyek" className="warga-action-link">
          ← Kembali ke Kelola Proyek
        </Link>
      </div>

      <div className="warga-page-header">
        <div>
          <h1 className="warga-page-title">Tambah Proyek Infrastruktur</h1>
          <p className="warga-page-subtitle">
            Publikasikan proyek pembangunan baru agar dapat dipantau secara transparan oleh warga.
          </p>
        </div>
      </div>

      <div className="warga-form-card">
        {error && (
          <div className="warga-alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="warga-field">
            <label htmlFor="proj-name">Nama Proyek *</label>
            <input
              id="proj-name"
              type="text"
              name="project_name"
              className="warga-input"
              value={formData.project_name}
              onChange={handleChange}
              placeholder="Contoh: Pelebaran Jalan & Drainase Jl. Sudirman"
              required
            />
          </div>

          <div className="warga-field">
            <label htmlFor="proj-category">Kategori Proyek *</label>
            <select
              id="proj-category"
              name="category_id"
              className="warga-select"
              value={formData.category_id}
              onChange={handleChange}
              required
            >
              {categories.length === 0 ? (
                <option value="">Memuat kategori...</option>
              ) : (
                categories.map((cat) => (
                  <option key={cat.category_id} value={cat.category_id}>
                    {cat.category_name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="warga-field">
            <label htmlFor="proj-location">Lokasi Proyek *</label>
            <input
              id="proj-location"
              type="text"
              name="location"
              className="warga-input"
              value={formData.location}
              onChange={handleChange}
              placeholder="Contoh: Jl. Sudirman, Kecamatan Siantar Barat"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div className="warga-field">
              <label htmlFor="proj-budget">Anggaran (Rp) *</label>
              <input
                id="proj-budget"
                type="number"
                name="budget"
                min="0"
                step="any"
                className="warga-input"
                value={formData.budget}
                onChange={handleChange}
                placeholder="Contoh: 1500000000"
                required
              />
            </div>

            <div className="warga-field">
              <label htmlFor="proj-target">Target Progres (%) *</label>
              <input
                id="proj-target"
                type="number"
                name="target_progress"
                min="0"
                max="100"
                className="warga-input"
                value={formData.target_progress}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div className="warga-field">
              <label htmlFor="proj-start">Tanggal Mulai *</label>
              <input
                id="proj-start"
                type="date"
                name="start_date"
                className="warga-input"
                value={formData.start_date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="warga-field">
              <label htmlFor="proj-end">Target Selesai *</label>
              <input
                id="proj-end"
                type="date"
                name="end_date"
                className="warga-input"
                value={formData.end_date}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div className="warga-field">
              <label htmlFor="proj-lat">Latitude (Opsional)</label>
              <input
                id="proj-lat"
                type="number"
                step="any"
                name="latitude"
                className="warga-input"
                value={formData.latitude}
                onChange={handleChange}
                placeholder="Contoh: 2.9595"
              />
            </div>

            <div className="warga-field">
              <label htmlFor="proj-lng">Longitude (Opsional)</label>
              <input
                id="proj-lng"
                type="number"
                step="any"
                name="longitude"
                className="warga-input"
                value={formData.longitude}
                onChange={handleChange}
                placeholder="Contoh: 99.0687"
              />
            </div>
          </div>

          <div className="warga-field">
            <label htmlFor="proj-description">Deskripsi &amp; Lingkup Pekerjaan</label>
            <textarea
              id="proj-description"
              name="description"
              className="warga-textarea"
              value={formData.description}
              onChange={handleChange}
              placeholder="Jelaskan detail pengerjaan, tahapan, dan manfaat proyek..."
            />
          </div>

          <button
            type="submit"
            className="warga-btn-primary"
            style={{ width: '100%', marginTop: '8px', padding: '0.95rem 1.2rem' }}
            disabled={loading}
          >
            {loading ? 'Menyimpan Proyek...' : 'Simpan & Publikasikan Proyek'}
          </button>
        </form>
      </div>
    </div>
  );
}

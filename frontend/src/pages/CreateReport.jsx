import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/global.css';

const API_BASE = '/api';

export default function CreateReport() {
  const [formData, setFormData] = useState({
    type: '',
    title: '',
    description: '',
    location: '',
    photos: [],
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    const uploadPayload = new FormData();
    uploadPayload.append('photos', file);
    uploadPayload.append('type', formData.type || 'infrastruktur');
    uploadPayload.append('title', formData.title || 'Laporan Baru');
    uploadPayload.append('description', formData.description || '');
    uploadPayload.append('location', formData.location || '');

    const token = localStorage.getItem('infraview_token');
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    setUploading(true);
    setError('');
    axios
      .post(`${API_BASE}/uploads`, uploadPayload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      })
      .then((res) => {
        setFormData((prev) => ({
          ...prev,
          photos: [...prev.photos, res.data?.data?.url || file.name],
        }));
      })
      .catch((err) => {
        console.error('Upload error:', err.response?.data || err.message);
        setError('Gagal mengupload foto. Coba lagi.');
      })
      .finally(() => {
        setUploading(false);
      });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validations = [];
    if (!formData.type) validations.push('Jenis kerusakan wajib diisi');
    if (!formData.title.trim()) validations.push('Judul laporan wajib diisi');
    if (!formData.description.trim()) validations.push('Deskripsi wajib diisi');
    if (!formData.location.trim()) validations.push('Lokasi kejadian wajib diisi');

    if (validations.length > 0) {
      setError(validations.join('. '));
      return;
    }

    const token = localStorage.getItem('infraview_token');
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(
        `${API_BASE}/reports`,
        {
          type: formData.type,
          title: formData.title.trim(),
          description: formData.description.trim(),
          location: formData.location.trim(),
          photo_url: formData.photos?.[0] || null,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setFormData({
        type: '',
        title: '',
        description: '',
        location: '',
        photos: [],
      });
      setSelectedFile(null);
      navigate(`/laporan/${res.data?.data?.id || Date.now()}`);
    } catch (err) {
      console.error('Create report error:', err.response?.data || err.message);
      if (err.response?.status === 429) {
        setError('Terlalu banyak laporan. Silakan coba lagi nanti.');
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Gagal membuat laporan. Coba lagi.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="warga-section">
      <div style={{ marginBottom: 16 }}>
        <Link to="/laporan" className="warga-action-link">
          ← Kembali ke Laporan Saya
        </Link>
      </div>

      <div className="warga-page-header">
        <div>
          <h1 className="warga-page-title">Buat Laporan Kerusakan</h1>
          <p className="warga-page-subtitle">
            Laporkan kerusakan jalan, lampu penerangan, saluran air, atau fasilitas umum lainnya.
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
            <label htmlFor="report-type">Jenis Kerusakan</label>
            <select
              id="report-type"
              name="type"
              className="warga-select"
              value={formData.type}
              onChange={handleInputChange}
              required
            >
              <option value="">-- Pilih jenis kerusakan --</option>
              <option value="jalan_berlubang">Jalan Berlubang</option>
              <option value="lampu_mati">Lampu Mati</option>
              <option value="selokan_mampet">Selokan Mampet</option>
              <option value="gugurkan_ci">Gugurkan CI</option>
              <option value="lain_lain">Lain-lain</option>
            </select>
          </div>

          <div className="warga-field">
            <label htmlFor="report-title">Judul Laporan</label>
            <input
              id="report-title"
              type="text"
              name="title"
              className="warga-input"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Contoh: Jalan berlubang di Jl. Merdeka"
              required
            />
          </div>

          <div className="warga-field">
            <label htmlFor="report-description">Deskripsi</label>
            <textarea
              id="report-description"
              name="description"
              className="warga-textarea"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Deskripsikan kondisi kerusakan secara jelas..."
              required
            />
          </div>

          <div className="warga-field">
            <label htmlFor="report-location">Lokasi Kejadian</label>
            <input
              id="report-location"
              type="text"
              name="location"
              className="warga-input"
              value={formData.location}
              onChange={handleInputChange}
              placeholder="Contoh: Jl. Merdeka No. 24, Jakarta"
              required
            />
          </div>

          <div className="warga-field">
            <label>Foto Bukti</label>
            {selectedFile && (
              <div
                style={{
                  background: 'rgba(255,255,255,.06)',
                  borderRadius: '12px',
                  padding: '12px',
                  border: '1px solid rgba(255,255,255,.12)',
                  marginBottom: '12px',
                }}
              >
                <img
                  src={URL.createObjectURL(selectedFile)}
                  alt="Preview foto bukti"
                  style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', borderRadius: '8px' }}
                />
                <p className="warga-meta" style={{ marginTop: 8 }}>
                  {selectedFile.name} {uploading ? '(Mengupload...)' : ''}
                </p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            <button
              type="button"
              className="warga-btn-outline"
              style={{ width: '100%' }}
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? 'Mengupload Foto...' : selectedFile ? 'Ganti Foto Bukti' : 'Pilih Foto Bukti'}
            </button>
          </div>

          <button
            type="submit"
            className="warga-btn-primary"
            style={{ width: '100%', marginTop: '8px', padding: '0.95rem 1.2rem' }}
            disabled={loading || uploading}
          >
            {loading ? 'Mengirim Laporan...' : 'Kirim Laporan'}
          </button>
        </form>
      </div>
    </div>
  );
}

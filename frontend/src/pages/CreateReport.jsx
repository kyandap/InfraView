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
    if (!formData.type) validations.push('Jenis kerusakan wajib dipilih');
    if (!formData.title.trim()) validations.push('Judul laporan wajib diisi');
    if (!formData.description.trim()) validations.push('Deskripsi wajib diisi');
    if (!formData.location.trim()) validations.push('Lokasi wajib diisi');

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
          infrastructure_type: formData.type,
          infrastructureType: formData.type,
          title: formData.title.trim(),
          description: formData.description.trim(),
          location: formData.location.trim(),
          photo_url: formData.photos?.[0] || null,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const newId =
        res.data?.data?.id ??
        res.data?.data?.report_id ??
        res.data?.id ??
        '';

      setFormData({
        type: '',
        title: '',
        description: '',
        location: '',
        photos: [],
      });
      setSelectedFile(null);

      if (newId) {
        navigate(`/laporan/${newId}`);
      } else {
        navigate('/laporan');
      }
    } catch (err) {
      console.error('Create report error:', err.response?.data || err.message);
      if (err.response?.status === 429) {
        setError('Terlalu banyak laporan. Coba lagi nanti.');
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Gagal mengirim laporan. Coba lagi.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="warga-dashboard-wrap">
      <div>
        <Link to="/laporan" className="warga-action-link">
          ← Kembali ke Laporan Saya
        </Link>
      </div>

      <header className="warga-hero-header">
        <div>
          <h1 className="warga-page-title">Buat Laporan Kerusakan</h1>
          <p className="warga-page-subtitle">
            Isi detail kerusakan dan unggah foto bukti.
          </p>
        </div>
      </header>

      {error && (
        <div className="warga-alert-error" role="alert">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="warga-panel-box accent-coral"
        style={{ padding: '24px 26px' }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '22px 26px',
          }}
        >
          {/* Kolom Kiri */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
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
                <option value="">Pilih jenis kerusakan</option>
                <option value="jalan_berlubang">Jalan Berlubang</option>
                <option value="lampu_mati">Lampu Mati</option>
                <option value="selokan_mampet">Selokan Mampet</option>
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
                style={{ minHeight: 136 }}
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Ceritakan kondisi kerusakan secara singkat..."
                required
              />
            </div>
          </div>

          {/* Kolom Kanan */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="warga-field">
              <label htmlFor="report-location">Lokasi Kejadian</label>
              <input
                id="report-location"
                type="text"
                name="location"
                className="warga-input"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="Contoh: Jl. Merdeka No. 24"
                required
              />
            </div>

            <div className="warga-field">
              <label>Foto Bukti</label>
              <div className="report-upload-box" style={{ padding: 18 }}>
                {selectedFile ? (
                  <div className="report-upload-preview">
                    <img
                      src={URL.createObjectURL(selectedFile)}
                      alt="Preview foto bukti"
                    />
                    <div className="report-upload-meta">
                      <span>{selectedFile.name}</span>
                      {uploading && (
                        <span className="uploading-badge">Mengupload...</span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="report-upload-placeholder" style={{ padding: '28px 10px' }}>
                    <p>JPG, PNG, atau WebP</p>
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
                  {uploading
                    ? 'Mengupload...'
                    : selectedFile
                      ? 'Ganti Foto'
                      : 'Pilih Foto'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginTop: 22,
            paddingTop: 18,
            borderTop: '1px solid var(--border)',
          }}
        >
          <button
            type="submit"
            className="warga-btn-primary"
            style={{ padding: '11px 28px' }}
            disabled={loading || uploading}
          >
            {loading ? 'Mengirim...' : 'Kirim Laporan'}
          </button>
        </div>
      </form>
    </div>
  );
}
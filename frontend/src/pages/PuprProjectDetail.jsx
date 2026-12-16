import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import '../styles/global.css';

const STATUS_LABELS = {
  perencanaan: 'Perencanaan',
  berjalan: 'Berjalan',
  ditunda: 'Ditunda',
  selesai: 'Selesai',
};

const formatDateInput = (val) => {
  if (!val) return '';
  return String(val).slice(0, 10);
};

export default function PuprProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [categories, setCategories] = useState([]);
  const [progressHistory, setProgressHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form tambah catatan progres baru (POST /api/projects/:projectId/progress)
  const [progressPercentage, setProgressPercentage] = useState(0);
  const [progressDesc, setProgressDesc] = useState('');
  const [progressMedia, setProgressMedia] = useState([]);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);

  // Form edit data proyek (PUT /api/projects/:id)
  const [editData, setEditData] = useState({
    project_name: '',
    category_id: '',
    location: '',
    description: '',
    budget: 0,
    target_progress: 100,
    start_date: '',
    end_date: '',
    status: 'perencanaan',
  });
  const [savingProject, setSavingProject] = useState(false);
  const [deletingProject, setDeletingProject] = useState(false);

  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const fetchAll = async () => {
    const token = localStorage.getItem('infraview_token');
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    try {
      const [projRes, progRes, catRes] = await Promise.allSettled([
        axios.get(`/api/projects/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`/api/projects/${id}/progress`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/categories'),
      ]);

      if (projRes.status !== 'fulfilled' || !projRes.value.data?.data) {
        navigate('/pupr/proyek', { replace: true });
        return;
      }

      const data = projRes.value.data.data;
      setProject(data);
      setProgressPercentage(Number(data.actual_progress) || 0);
      setEditData({
        project_name: data.project_name || '',
        category_id: String(data.category_id || ''),
        location: data.location || '',
        description: data.description || '',
        budget: data.budget ?? 0,
        target_progress: data.target_progress ?? 100,
        start_date: formatDateInput(data.start_date),
        end_date: formatDateInput(data.end_date),
        status: data.status || 'perencanaan',
      });

      if (progRes.status === 'fulfilled') {
        setProgressHistory(Array.isArray(progRes.value.data?.data) ? progRes.value.data.data : []);
      }
      if (catRes.status === 'fulfilled') {
        setCategories(Array.isArray(catRes.value.data?.data) ? catRes.value.data.data : []);
      }
    } catch (err) {
      console.error('Fetch project detail error:', err.response?.data || err.message);
      navigate('/pupr/proyek', { replace: true });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Upload foto/video dokumentasi ke POST /api/uploads (field name: 'file')
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const token = localStorage.getItem('infraview_token');
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    setUploadingMedia(true);
    setFeedback({ type: '', message: '' });

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await axios.post('/api/uploads', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      const uploaded = res.data?.data;
      if (uploaded?.media_url) {
        setProgressMedia((prev) => [
          ...prev,
          {
            media_url: uploaded.media_url,
            media_type: uploaded.media_type || 'image',
            caption: file.name,
          },
        ]);
      }
    } catch (err) {
      console.error('Upload media error:', err.response?.data || err.message);
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Gagal mengunggah file (maks 20MB: JPG, PNG, WEBP, MP4, WEBM).',
      });
    } finally {
      setUploadingMedia(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // POST /api/projects/:projectId/progress
  const handleCreateProgress = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    if (!progressDesc.trim()) {
      setFeedback({ type: 'error', message: 'Deskripsi perkembangan lapangan wajib diisi.' });
      return;
    }

    const token = localStorage.getItem('infraview_token');
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    setSavingProgress(true);
    try {
      const percentage = Math.min(100, Math.max(0, Number(progressPercentage) || 0));

      await axios.post(
        `/api/projects/${id}/progress`,
        {
          progress_percentage: percentage,
          description: progressDesc.trim(),
          media: progressMedia.map(({ media_url, media_type }) => ({
            media_url,
            media_type,
          })),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setProgressDesc('');
      setProgressMedia([]);
      setFeedback({ type: 'success', message: 'Laporan progres lapangan berhasil ditambahkan!' });
      await fetchAll();
    } catch (err) {
      console.error('Create progress error:', err.response?.data || err.message);
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Gagal menyimpan progres proyek.',
      });
    } finally {
      setSavingProgress(false);
    }
  };

  // PUT /api/projects/:id
  const handleUpdateProject = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    const token = localStorage.getItem('infraview_token');
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    setSavingProject(true);
    try {
      await axios.put(
        `/api/projects/${id}`,
        {
          project_name: editData.project_name.trim(),
          category_id: Number(editData.category_id),
          description: editData.description.trim() || null,
          location: editData.location.trim(),
          latitude: project.latitude ?? null,
          longitude: project.longitude ?? null,
          budget: Number(editData.budget),
          target_progress: Number(editData.target_progress),
          start_date: editData.start_date,
          end_date: editData.end_date,
          status: editData.status,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setFeedback({ type: 'success', message: 'Informasi dan status proyek berhasil diperbarui!' });
      await fetchAll();
    } catch (err) {
      console.error('Update project error:', err.response?.data || err.message);
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Gagal memperbarui detail proyek.',
      });
    } finally {
      setSavingProject(false);
    }
  };

  // DELETE /api/projects/:id
  const handleDeleteProject = async () => {
    if (!window.confirm('Yakin ingin menghapus proyek ini secara permanen?')) return;

    const token = localStorage.getItem('infraview_token');
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    setDeletingProject(true);
    try {
      await axios.delete(`/api/projects/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      navigate('/pupr/proyek', { replace: true });
    } catch (err) {
      console.error('Delete project error:', err.response?.data || err.message);
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Gagal menghapus proyek.',
      });
      setDeletingProject(false);
    }
  };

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
        <Link to="/pupr/proyek" className="warga-action-link">
          ← Kembali ke Kelola Proyek
        </Link>
      </div>
    );
  }

  return (
    <div className="warga-section">
      <div style={{ marginBottom: 16 }}>
        <Link to="/pupr/proyek" className="warga-action-link">
          ← Kembali ke Kelola Proyek
        </Link>
      </div>

      <div className="warga-page-header">
        <div>
          <h1 className="warga-page-title">{project.project_name}</h1>
          <p className="warga-page-subtitle">{project.location || 'Lokasi tidak ditetapkan'}</p>
        </div>
        <span className={`warga-badge status-${(project.status || '').toLowerCase()}`}>
          {STATUS_LABELS[project.status] || project.status || 'Perencanaan'}
        </span>
      </div>

      {feedback.message && (
        <div
          className={feedback.type === 'error' ? 'warga-alert-error' : 'warga-profile-card'}
          style={
            feedback.type === 'success'
              ? {
                  background: 'rgba(72,199,142,.16)',
                  borderColor: 'rgba(72,199,142,.38)',
                  color: '#6ee7b7',
                  padding: '0.9rem 1.1rem',
                  fontWeight: 600,
                }
              : undefined
          }
        >
          {feedback.message}
        </div>
      )}

      {/* Ringkasan Proyek */}
      <div className="warga-stats" style={{ marginBottom: 24 }}>
        <div className="warga-stat-card">
          <div className="stat-label" style={{ marginBottom: 6 }}>Anggaran Proyek</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--off-white)' }}>
            Rp {Number(project.budget || 0).toLocaleString('id-ID')}
          </div>
        </div>
        <div className="warga-stat-card">
          <div className="stat-label" style={{ marginBottom: 6 }}>Periode Pelaksanaan</div>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--off-white)' }}>
            {formatDateInput(project.start_date) || '—'} s/d {formatDateInput(project.end_date) || '—'}
          </div>
        </div>
        <div className="warga-stat-card">
          <div className="stat-label" style={{ marginBottom: 6 }}>Progres Aktual</div>
          <div className="stat-value" style={{ fontSize: '1.6rem', marginBottom: 0 }}>
            {Number(project.actual_progress) || 0}%
          </div>
        </div>
      </div>

      {/* Form Tambah Update Progres & Dokumentasi Lapangan */}
      <div className="warga-form-card" style={{ maxWidth: '100%', marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: 16 }}>Catat Progres &amp; Dokumentasi Lapangan</h2>
        <form onSubmit={handleCreateProgress}>
          <div className="warga-field">
            <label htmlFor="upd-progress">Persentase Progres Terbaru ({progressPercentage}%)</label>
            <input
              id="upd-progress"
              type="number"
              min="0"
              max="100"
              step="any"
              className="warga-input"
              value={progressPercentage}
              onChange={(e) => setProgressPercentage(e.target.value)}
              required
            />
          </div>

          <div className="warga-field">
            <label htmlFor="upd-notes">Deskripsi Perkembangan Lapangan *</label>
            <textarea
              id="upd-notes"
              className="warga-textarea"
              value={progressDesc}
              onChange={(e) => setProgressDesc(e.target.value)}
              placeholder="Contoh: Pengecoran tahap II selesai sepanjang 350 meter..."
              required
            />
          </div>

          <div className="warga-field">
            <label>Lampiran Foto / Video Dokumentasi (Opsional)</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="warga-btn-outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingMedia}
              >
                {uploadingMedia ? 'Mengunggah...' : '+ Tambah Foto / Video'}
              </button>
              <span className="warga-meta">{progressMedia.length} file terlampir</span>
            </div>

            {progressMedia.length > 0 && (
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
                {progressMedia.map((m, i) => (
                  <div
                    key={i}
                    style={{
                      background: 'rgba(255,255,255,.06)',
                      border: '1px solid rgba(255,255,255,.12)',
                      borderRadius: '10px',
                      padding: '8px 12px',
                      fontSize: '0.82rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <span>{m.caption || `Media ${i + 1}`}</span>
                    <button
                      type="button"
                      style={{ color: '#ff85a6', fontWeight: 700 }}
                      onClick={() => setProgressMedia((prev) => prev.filter((_, idx) => idx !== i))}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="warga-btn-primary"
            disabled={savingProgress || uploadingMedia}
          >
            {savingProgress ? 'Menyimpan...' : 'Simpan Update Progres'}
          </button>
        </form>
      </div>

      {/* Form Edit Informasi & Status Proyek */}
      <div className="warga-form-card" style={{ maxWidth: '100%', marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: 16 }}>Edit Informasi &amp; Status Proyek</h2>
        <form onSubmit={handleUpdateProject}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div className="warga-field">
              <label htmlFor="edit-name">Nama Proyek</label>
              <input
                id="edit-name"
                type="text"
                className="warga-input"
                value={editData.project_name}
                onChange={(e) => setEditData((p) => ({ ...p, project_name: e.target.value }))}
                required
              />
            </div>

            <div className="warga-field">
              <label htmlFor="edit-status">Status Proyek</label>
              <select
                id="edit-status"
                className="warga-select"
                value={editData.status}
                onChange={(e) => setEditData((p) => ({ ...p, status: e.target.value }))}
              >
                <option value="perencanaan">Perencanaan</option>
                <option value="berjalan">Berjalan</option>
                <option value="ditunda">Ditunda</option>
                <option value="selesai">Selesai</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div className="warga-field">
              <label htmlFor="edit-cat">Kategori</label>
              <select
                id="edit-cat"
                className="warga-select"
                value={editData.category_id}
                onChange={(e) => setEditData((p) => ({ ...p, category_id: e.target.value }))}
              >
                {categories.map((cat) => (
                  <option key={cat.category_id} value={cat.category_id}>
                    {cat.category_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="warga-field">
              <label htmlFor="edit-loc">Lokasi</label>
              <input
                id="edit-loc"
                type="text"
                className="warga-input"
                value={editData.location}
                onChange={(e) => setEditData((p) => ({ ...p, location: e.target.value }))}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
            <div className="warga-field">
              <label htmlFor="edit-budget">Anggaran (Rp)</label>
              <input
                id="edit-budget"
                type="number"
                min="0"
                className="warga-input"
                value={editData.budget}
                onChange={(e) => setEditData((p) => ({ ...p, budget: e.target.value }))}
                required
              />
            </div>

            <div className="warga-field">
              <label htmlFor="edit-target">Target Progres (%)</label>
              <input
                id="edit-target"
                type="number"
                min="0"
                max="100"
                className="warga-input"
                value={editData.target_progress}
                onChange={(e) => setEditData((p) => ({ ...p, target_progress: e.target.value }))}
                required
              />
            </div>

            <div className="warga-field">
              <label htmlFor="edit-start">Tanggal Mulai</label>
              <input
                id="edit-start"
                type="date"
                className="warga-input"
                value={editData.start_date}
                onChange={(e) => setEditData((p) => ({ ...p, start_date: e.target.value }))}
                required
              />
            </div>

            <div className="warga-field">
              <label htmlFor="edit-end">Target Selesai</label>
              <input
                id="edit-end"
                type="date"
                className="warga-input"
                value={editData.end_date}
                onChange={(e) => setEditData((p) => ({ ...p, end_date: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="warga-field">
            <label htmlFor="edit-desc">Deskripsi Proyek</label>
            <textarea
              id="edit-desc"
              className="warga-textarea"
              value={editData.description}
              onChange={(e) => setEditData((p) => ({ ...p, description: e.target.value }))}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button type="submit" className="warga-btn-primary" disabled={savingProject}>
              {savingProject ? 'Menyimpan...' : 'Simpan Perubahan Proyek'}
            </button>
            <button
              type="button"
              className="warga-btn-outline"
              style={{ borderColor: 'rgba(230,82,123,.65)', color: '#ff85a6' }}
              onClick={handleDeleteProject}
              disabled={deletingProject}
            >
              {deletingProject ? 'Menghapus...' : 'Hapus Proyek'}
            </button>
          </div>
        </form>
      </div>

      {/* Riwayat Progres & Media */}
      <section className="warga-section" style={{ marginBottom: 0 }}>
        <h2 style={{ marginBottom: 16 }}>Riwayat Pembaruan Progres</h2>
        {progressHistory.length === 0 ? (
          <div className="warga-empty-box">
            Belum ada riwayat pembaruan progres untuk proyek ini.
          </div>
        ) : (
          <div className="warga-grid">
            {progressHistory.map((item) => (
              <div key={item.progress_id} className="warga-card">
                <div className="warga-card-header">
                  <span className="warga-progress-text" style={{ fontSize: '1.1rem' }}>
                    Progres: {item.progress_percentage}%
                  </span>
                  <span className="warga-meta">
                    {item.created_at ? new Date(item.created_at).toLocaleDateString('id-ID') : ''}
                  </span>
                </div>
                <p>{item.description}</p>
                {item.media && item.media.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8, marginTop: 6 }}>
                    {item.media.map((m) =>
                      m.media_type === 'video' ? (
                        <video
                          key={m.media_id}
                          controls
                          src={m.media_url}
                          style={{ width: '100%', height: '120px', borderRadius: '8px', background: '#000' }}
                        />
                      ) : (
                        <img
                          key={m.media_id}
                          src={m.media_url}
                          alt={m.caption || 'Dokumentasi progres'}
                          style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '8px' }}
                        />
                      )
                    )}
                  </div>
                )}
                <div className="warga-card-footer">
                  <span className="warga-meta">Oleh: {item.updater_name || 'Petugas PUPR'}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

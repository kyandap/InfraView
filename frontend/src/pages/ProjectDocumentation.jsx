import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import '../styles/global.css';

export default function ProjectDocumentation() {
  const { id } = useParams();
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    const fetchMedia = async () => {
      const token = localStorage.getItem('infraview_token');
      if (!token) {
        navigate('/login', { replace: true });
        return;
      }

      try {
        const mediaRes = await axios.get('/api/reports/media', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!cancelled) {
          setMedia(Array.isArray(mediaRes.data?.data) ? mediaRes.data.data : []);
        }
      } catch (err) {
        console.error('Fetch media error:', err.response?.data || err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchMedia();
    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="warga-loading">
        <p>Memuat dokumentasi...</p>
      </div>
    );
  }

  return (
    <div className="warga-section">
      <div style={{ marginBottom: 16 }}>
        <Link to={`/proyek/${id}`} className="warga-action-link">
          ← Kembali ke Detail Proyek
        </Link>
      </div>

      <div className="warga-page-header">
        <div>
          <h1 className="warga-page-title">Dokumentasi Proyek</h1>
          <p className="warga-page-subtitle">
            Galeri foto dan video perkembangan proyek di lapangan.
          </p>
        </div>
      </div>

      {media.length === 0 ? (
        <div className="warga-empty-box">
          Belum ada dokumentasi untuk proyek ini.
        </div>
      ) : (
        <div className="warga-grid">
          {media.map((item, idx) => (
            <div key={idx} className="warga-card">
              {item.type === 'image' ? (
                <img
                  src={item.url || '/images/placeholder.jpg'}
                  alt={item.caption || `Foto ${idx + 1}`}
                  style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '10px' }}
                />
              ) : (
                <video
                  controls
                  style={{ width: '100%', height: '200px', borderRadius: '10px', background: '#000' }}
                >
                  <source src={item.url || '/images/placeholder.mp4'} type={item.mimeType || 'video/mp4'} />
                  Browser Anda tidak mendukung video.
                </video>
              )}
              <div>
                <h3 style={{ fontSize: '0.98rem', marginBottom: 4 }}>{item.caption || 'Tanpa Keterangan'}</h3>
                <p className="warga-meta">{item.date || 'Tidak diketahui'}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

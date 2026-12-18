import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import API from '../services/api';
import '../styles/global.css';

const FALLBACK_BACKEND_ORIGIN = 'https://infraview-production-9b9382e4.up.railway.app';

const getBackendOrigin = () => {
  const base = API.defaults?.baseURL || import.meta.env.VITE_API_URL || FALLBACK_BACKEND_ORIGIN;
  return String(base).replace(/\/+$/, '');
};

const resolveMediaUrl = (raw) => {
  if (!raw) return '';

  const url = String(raw).trim();

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  const origin = getBackendOrigin();
  return url.startsWith('/') ? `${origin}${url}` : `${origin}/${url}`;
};

const formatDate = (date) => {
  if (!date) return 'Tidak diketahui';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Tidak diketahui';
  }

  return parsedDate.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

export default function ProjectDocumentation() {
  const { id } = useParams();
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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
        const response = await API.get(`/api/projects/${id}/progress`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const progressList = Array.isArray(response.data?.data)
          ? response.data.data
          : [];

        const allMedia = progressList.flatMap((progress) =>
          (progress.media || [])
            .filter((item) => item?.media_url)
            .map((item) => ({
              media_id: item.media_id,
              media_url: resolveMediaUrl(item.media_url),
              media_type: String(item.media_type || '').toLowerCase(),
              caption: item.caption,
              date: progress.created_at,
              progress_percentage: progress.progress_percentage,
              description: progress.description,
            }))
        );

        if (!cancelled) {
          setMedia(allMedia);
          setError('');
        }
      } catch (err) {
        console.error(
          'Fetch project documentation error:',
          err.response?.data || err.message
        );
        if (!cancelled) {
          setError(
            err.response?.data?.message || 'Gagal memuat dokumentasi proyek.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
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
      <div className="documentation-back">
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

        <div className="documentation-count">
          {media.length} Dokumentasi
        </div>
      </div>

      {error ? (
        <div className="warga-alert-error" role="alert">
          {error}
        </div>
      ) : media.length === 0 ? (
        <div className="warga-empty-box">
          Belum ada dokumentasi untuk proyek ini.
        </div>
      ) : (
        <div className="project-documentation-grid">
          {media.map((item, idx) => {
            const isImage =
              item.media_type === 'image' ||
              (!item.media_type && /\.(jpe?g|png|webp|gif)(\?|$)/i.test(item.media_url));
            const isVideo =
              item.media_type === 'video' ||
              (!item.media_type && /\.(mp4|webm|mov)(\?|$)/i.test(item.media_url));

            return (
              <article
                key={item.media_id || idx}
                className="project-documentation-card"
              >
                <div className="documentation-media">
                  {isImage ? (
                    <img
                      src={item.media_url}
                      alt={item.caption || `Foto ${idx + 1}`}
                      loading="lazy"
                      onError={(e) => {
                        console.error('Gagal memuat dokumentasi:', item.media_url);
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : isVideo ? (
                    <video controls preload="metadata">
                      <source
                        src={item.media_url}
                        type={
                          item.media_url.endsWith('.webm')
                            ? 'video/webm'
                            : 'video/mp4'
                        }
                      />
                      Browser Anda tidak mendukung video.
                    </video>
                  ) : (
                    <div className="documentation-unsupported">
                      Format media tidak didukung.
                    </div>
                  )}

                  <span className="documentation-type">
                    {isImage ? 'FOTO' : isVideo ? 'VIDEO' : 'MEDIA'}
                  </span>
                </div>

                <div className="documentation-info">
                  <h3>{item.caption || 'Tanpa Keterangan'}</h3>

                  {item.description && (
                    <p className="documentation-description">
                      {item.description}
                    </p>
                  )}

                  <div className="documentation-meta">
                    <span>{formatDate(item.date)}</span>
                    <span>Progres {Number(item.progress_percentage)}%</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
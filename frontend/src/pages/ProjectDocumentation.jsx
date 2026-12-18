
import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import '../styles/global.css';

const BACKEND_ORIGIN = 'http://localhost:5000';

const resolveMediaUrl = (raw) => {
  if (!raw) return '';

  const url = String(raw).trim();

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  if (url.startsWith('/')) {
    return `${BACKEND_ORIGIN}${url}`;
  }

  return `${BACKEND_ORIGIN}/${url}`;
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
        const response = await axios.get(
          `/api/projects/${id}/progress`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const progressList = response.data?.data || [];

        const allMedia = progressList.flatMap((progress) =>
          (progress.media || []).map((item) => ({
            media_id: item.media_id,
            media_url: resolveMediaUrl(item.media_url),
            media_type: item.media_type,
            caption: item.caption,
            date: progress.created_at,
            progress_percentage: progress.progress_percentage,
            description: progress.description,
          }))
        );

        if (!cancelled) {
          setMedia(allMedia);
        }
      } catch (err) {
        console.error(
          'Fetch project documentation error:',
          err.response?.data || err.message
        );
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
      {/* Kembali ke detail */}
      <div className="documentation-back">
        <Link to={`/proyek/${id}`} className="warga-action-link">
          ← Kembali ke Detail Proyek
        </Link>
      </div>

      {/* Header */}
      <div className="warga-page-header">
        <div>
          <h1 className="warga-page-title">
            Dokumentasi Proyek
          </h1>

          <p className="warga-page-subtitle">
            Galeri foto dan video perkembangan proyek di lapangan.
          </p>
        </div>

        <div className="documentation-count">
          {media.length} Dokumentasi
        </div>
      </div>

      {/* Galeri */}
      {media.length === 0 ? (
        <div className="warga-empty-box">
          Belum ada dokumentasi untuk proyek ini.
        </div>
      ) : (
        <div className="project-documentation-grid">
          {media.map((item, idx) => (
            <article
              key={item.media_id || idx}
              className="project-documentation-card"
            >
              {/* Media */}
              <div className="documentation-media">
                {item.media_type === 'image' ? (
                  <img
                    src={item.media_url}
                    alt={item.caption || `Foto ${idx + 1}`}
                    loading="lazy"
                    onError={(e) => {
                      console.error(
                        'Gagal memuat dokumentasi:',
                        item.media_url
                      );
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : item.media_type === 'video' ? (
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
                  {item.media_type === 'image' ? 'FOTO' : 'VIDEO'}
                </span>
              </div>

              {/* Informasi dokumentasi */}
              <div className="documentation-info">
                <h3>
                  {item.caption || 'Tanpa Keterangan'}
                </h3>

                {item.description && (
                  <p className="documentation-description">
                    {item.description}
                  </p>
                )}

                <div className="documentation-meta">
                  <span>{formatDate(item.date)}</span>
                  <span>
                    Progres {Number(item.progress_percentage)}%
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

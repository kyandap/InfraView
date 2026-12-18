
import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import API from '../services/api';
import '../styles/global.css';

export default function ReportDetail() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [messages, setMessages] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    const fetchReport = async () => {
      const token = localStorage.getItem('infraview_token');

      if (!token) {
        navigate('/login', { replace: true });
        return;
      }

      if (!id || id === 'undefined' || id === 'null') {
        setErrorMsg('ID laporan tidak valid pada URL.');
        setLoading(false);
        return;
      }

      try {
        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };

        const reportRes = await API.get(`/api/reports/${id}`, config);

        const data =
          reportRes.data?.data ||
          reportRes.data ||
          null;

        if (!cancelled) {
          setReport(data);
        }

        try {
          const messagesRes = await API.get(
            `/api/reports/${id}/messages`,
            config
          );

          if (!cancelled) {
            const messageData =
              messagesRes.data?.data ||
              messagesRes.data ||
              [];

            setMessages(
              Array.isArray(messageData) ? messageData : []
            );
          }
        } catch (err) {
          console.error(
            'Gagal mengambil pesan:',
            err.response?.data || err.message
          );

          if (!cancelled) {
            setMessages([]);
          }
        }
      } catch (err) {
        console.error(
          'Fetch report detail error:',
          err.response?.data || err.message
        );

        if (!cancelled) {
          setErrorMsg(
            err.response?.data?.message ||
            `Gagal memuat detail laporan (ID: ${id}).`
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchReport();

    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="skeleton-stack">
        <div className="skeleton skeleton-header" />
        <div className="skeleton skeleton-hero" />
      </div>
    );
  }

  if (errorMsg || !report) {
    return (
      <div className="warga-section">
        <div style={{ marginBottom: 14 }}>
          <Link to="/laporan" className="warga-action-link">
            ← Kembali ke Laporan Saya
          </Link>
        </div>

        <div className="warga-alert-error">
          {errorMsg || 'Laporan tidak ditemukan.'}
        </div>
      </div>
    );
  }

  const photoSrc =
    report.photoUrl ||
    report.photo_url ||
    report.photo ||
    report.image;

  const reportType =
    report.infrastructure_type ||
    report.infrastructureType ||
    report.type ||
    'Kerusakan';

  const createdDate =
    report.createdAt ||
    report.created_at ||
    'Baru saja';

  return (
    <div className="warga-section">
      <div style={{ marginBottom: 12 }}>
        <Link to="/laporan" className="warga-action-link">
          ← Kembali ke Laporan Saya
        </Link>
      </div>

      <header className="warga-hero-header">
        <div>
          <span className="warga-eyebrow">
            Detail Laporan #{report.id || id}
          </span>

          <h1 className="warga-page-title">
            {report.title || 'Laporan Tanpa Judul'}
          </h1>

          <p className="warga-page-subtitle">
            {report.location || 'Lokasi tidak ditetapkan'}
          </p>
        </div>

        <span
          className={`warga-badge status-${(report.status || '').toLowerCase()}`}
        >
          {report.status || 'pending'}
        </span>
      </header>

      <div className="warga-split-grid">
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <section
            className="profile-identity-block"
            style={{ display: 'block', marginBottom: 0 }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 10,
                marginBottom: 12,
              }}
            >
              <span className="report-type-tag">{reportType}</span>
              <span className="warga-meta">{createdDate}</span>
            </div>

            <h3 style={{ fontSize: '1rem', marginBottom: 8 }}>
              Deskripsi Kerusakan
            </h3>

            <p
              style={{
                fontSize: '.92rem',
                color: 'var(--text-muted)',
              }}
            >
              {report.description || 'Tidak ada deskripsi.'}
            </p>
          </section>

          {photoSrc && (
            <section
              className="profile-identity-block"
              style={{ display: 'block', marginBottom: 0 }}
            >
              <h3 style={{ fontSize: '1rem', marginBottom: 12 }}>
                Foto Bukti Kerusakan
              </h3>

              <img
                src={photoSrc}
                alt="Bukti kerusakan"
                style={{
                  width: '100%',
                  maxHeight: 380,
                  objectFit: 'cover',
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                }}
              />
            </section>
          )}
        </div>

        <aside
          className="profile-identity-block"
          style={{ display: 'block', marginBottom: 0 }}
        >
          <h3 style={{ fontSize: '1rem', marginBottom: 12 }}>
            Tanggapan &amp; Komunikasi
          </h3>

          {messages.length === 0 ? (
            <p className="warga-meta">
              Belum ada tanggapan dari Dinas PUPR.
            </p>
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  style={{
                    background:
                      msg.sender === 'pupr'
                        ? 'rgba(255,200,50,.08)'
                        : 'rgba(255,255,255,.05)',
                    borderRadius: 10,
                    padding: '12px 14px',
                    borderLeft: `3px solid ${
                      msg.sender === 'pupr' ? '#ffc832' : '#e6527b'
                    }`,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 4,
                    }}
                  >
                    <strong
                      style={{
                        fontSize: '.85rem',
                        color: 'var(--off-white)',
                      }}
                    >
                      {msg.sender === 'pupr' ? 'Petugas PUPR' : 'Warga'}
                    </strong>

                    <span className="warga-meta">
                      {msg.createdAt || msg.created_at || 'Baru'}
                    </span>
                  </div>

                  <p style={{ fontSize: '.86rem' }}>
                    {msg.message || 'Tidak ada pesan'}
                  </p>

                  {msg.response && (
                    <p
                      className="warga-meta"
                      style={{ marginTop: 4 }}
                    >
                      {msg.response}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

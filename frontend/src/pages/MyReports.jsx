import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import '../styles/global.css';

export default function MyReports() {
  const [userReports, setUserReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    const fetchMyReports = async () => {
      const token = localStorage.getItem('infraview_token');

      if (!token) {
        navigate('/login', { replace: true });
        return;
      }

      try {
        const res = await axios.get('/api/reports', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (cancelled) return;

        const reports = res.data?.data || [];
        setUserReports(Array.isArray(reports) ? reports : []);
      } catch (err) {
        if (cancelled) return;

        console.error('Fetch my reports error:', err.response?.data || err.message);
        setError(
          err.response?.data?.message ||
            'Gagal memuat laporan. Silakan coba lagi.'
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchMyReports();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  if (loading) {
    return (
      <div className="warga-loading">
        <p>Memuat laporan...</p>
      </div>
    );
  }

  return (
    <div className="warga-section">
      <div className="warga-page-header">
        <div>
          <h1 className="warga-page-title">Laporan Saya</h1>
          <p className="warga-page-subtitle">
            Daftar laporan kerusakan infrastruktur yang pernah kamu kirimkan.
          </p>
        </div>
        <Link to="/laporan/buat" className="warga-btn-primary">
          + Buat Laporan
        </Link>
      </div>

      {error ? (
        <div className="warga-alert-error">{error}</div>
      ) : userReports.length === 0 ? (
        <div className="warga-empty-box">
          <p style={{ marginBottom: 14 }}>Belum ada laporan yang dikirim.</p>
          <Link to="/laporan/buat" className="warga-btn-outline">
            Kirim Laporan Pertama
          </Link>
        </div>
      ) : (
        <div className="warga-grid">
          {userReports.map((report) => (
            <div key={report.id} className="warga-report-card">
              <div>
                <div className="warga-card-header" style={{ marginBottom: 8 }}>
                  <h3 className="warga-report-card-title">
                    {report.title || 'Laporan Tanpa Judul'}
                  </h3>
                  <span className={`warga-badge status-${(report.status || '').toLowerCase()}`}>
                    {report.status || 'pending'}
                  </span>
                </div>

                <p className="warga-report-card-type" style={{ marginBottom: 4 }}>
                  {report.type || 'Kerusakan'}
                </p>

                {report.location && (
                  <p className="warga-meta" style={{ marginBottom: 4 }}>
                    {report.location}
                  </p>
                )}

                <p className="warga-report-card-date">
                  {report.createdAt || 'Tidak diketahui'}
                </p>
              </div>

              <div className="warga-card-footer">
                <span className="warga-meta">ID #{report.id}</span>
                <Link to={`/laporan/${report.id}`} className="warga-action-link">
                  Detail →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="warga-profile-card" style={{ marginTop: 28, marginBottom: 0 }}>
        <p>
          Melaporkan kerusakan adalah bagian penting untuk menjaga transparansi dan kualitas infrastruktur bersama.
        </p>
      </div>
    </div>
  );
}

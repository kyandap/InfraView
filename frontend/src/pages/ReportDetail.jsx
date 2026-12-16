import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import '../styles/global.css';

export default function ReportDetail() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [messages, setMessages] = useState([]);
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

      try {
        const reportRes = await axios.get(`/api/reports/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!cancelled) setReport(reportRes.data?.data || null);

        try {
          const messagesRes = await axios.get(`/api/reports/${id}/messages`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!cancelled) {
            setMessages(Array.isArray(messagesRes.data?.data) ? messagesRes.data.data : []);
          }
        } catch {
          // Optional messages fallback
        }
      } catch (err) {
        console.error('Fetch report detail error:', err.response?.data || err.message);
        if (!cancelled) navigate('/laporan', { replace: true });
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchReport();
    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="warga-loading">
        <p>Memuat detail laporan...</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="warga-section">
        <div className="warga-alert-error">Laporan tidak ditemukan</div>
        <Link to="/laporan" className="warga-action-link">
          ← Kembali ke Daftar Laporan
        </Link>
      </div>
    );
  }

  return (
    <div className="warga-section">
      <div style={{ marginBottom: 16 }}>
        <Link to="/laporan" className="warga-action-link">
          ← Kembali ke Laporan Saya
        </Link>
      </div>

      <div className="warga-page-header">
        <div>
          <h1 className="warga-page-title">{report.title || 'Laporan Tanpa Judul'}</h1>
          <p className="warga-page-subtitle">{report.location || 'Lokasi tidak ditetapkan'}</p>
        </div>
        <span className={`warga-badge status-${(report.status || '').toLowerCase()}`}>
          {report.status || 'pending'}
        </span>
      </div>

      {/* Report Info */}
      <div className="warga-profile-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
          <span className="warga-report-card-type">{report.type || 'Kerusakan'}</span>
          <span className="warga-meta">{report.createdAt || 'Tidak diketahui'}</span>
        </div>
        <p>{report.description || 'Tidak ada deskripsi'}</p>
      </div>

      {/* Photo Evidence */}
      {(report.photoUrl || report.photo_url) && (
        <div className="warga-profile-card">
          <h2>Foto Bukti Kerusakan</h2>
          <img
            src={report.photoUrl || report.photo_url}
            alt="Bukti kerusakan"
            style={{ width: '100%', maxHeight: '420px', objectFit: 'cover', borderRadius: '12px', marginTop: 12 }}
          />
        </div>
      )}

      {/* Messages / Comments Section */}
      <section className="warga-profile-card" style={{ marginBottom: 0 }}>
        <h2>Tanggapan &amp; Komunikasi</h2>
        {messages.length === 0 ? (
          <p className="warga-meta">Belum ada tanggapan dari Dinas PUPR.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
            {messages.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  background: msg.sender === 'pupr' ? 'rgba(255,200,50,.08)' : 'rgba(255,255,255,.06)',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  borderLeft: `4px solid ${msg.sender === 'pupr' ? '#ffc832' : '#e6527b'}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontWeight: 700, color: 'var(--off-white)', fontSize: '.9rem' }}>
                    {msg.sender === 'pupr' ? 'Petugas PUPR' : 'Warga'}
                  </span>
                  <span className="warga-meta">{msg.createdAt || 'Baru'}</span>
                </div>
                <p style={{ fontSize: '.9rem' }}>{msg.message || 'Tidak ada pesan'}</p>
                {msg.response && (
                  <p className="warga-meta" style={{ marginTop: 6 }}>{msg.response}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

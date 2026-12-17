import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import '../styles/global.css';

const STATUS_LABELS = {
  menunggu_verifikasi: 'Menunggu Verifikasi',
  diteruskan: 'Diteruskan',
  dalam_penanganan: 'Dalam Penanganan',
  selesai: 'Selesai',
  ditolak: 'Ditolak',
};

export default function PuprReportDetail() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const [statusValue, setStatusValue] = useState('menunggu_verifikasi');
  const [statusNotes, setStatusNotes] = useState('');
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const navigate = useNavigate();

  // Auto-hide toast setelah 3.5 detik
  useEffect(() => {
    if (!feedback.message) return;
    const timer = setTimeout(() => setFeedback({ type: '', message: '' }), 3500);
    return () => clearTimeout(timer);
  }, [feedback]);

  const fetchReportData = async () => {
    const token = localStorage.getItem('infraview_token');
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    try {
      const [reportRes, messagesRes] = await Promise.allSettled([
        axios.get(`/api/reports/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`/api/reports/${id}/messages`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (reportRes.status !== 'fulfilled' || !reportRes.value.data?.data) {
        navigate('/pupr/laporan', { replace: true });
        return;
      }

      const reportData = reportRes.value.data.data;
      setReport(reportData);
      if (reportData.status) setStatusValue(reportData.status);

      if (messagesRes.status === 'fulfilled') {
        setMessages(Array.isArray(messagesRes.value.data?.data) ? messagesRes.value.data.data : []);
      }
    } catch (err) {
      console.error('Fetch report detail error:', err.response?.data || err.message);
      navigate('/pupr/laporan', { replace: true });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleActionSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    const token = localStorage.getItem('infraview_token');
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    setSubmitting(true);
    try {
      await axios.patch(
        `/api/reports/${id}/status`,
        {
          status: statusValue,
          notes: statusNotes.trim() || undefined,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (replyText.trim()) {
        await axios.post(
          `/api/reports/${id}/messages`,
          { message: replyText.trim() },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setReplyText('');
      }

      setStatusNotes('');
      setFeedback({ type: 'success', message: 'Status dan tanggapan laporan berhasil diperbarui!' });
      await fetchReportData();
    } catch (err) {
      console.error('PUPR report action error:', err.response?.data || err.message);
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Gagal memperbarui laporan. Coba lagi.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="skeleton-stack">
        <div className="skeleton skeleton-header" />
        <div className="skeleton skeleton-hero" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="warga-dashboard-wrap">
        <div className="warga-alert-error">Laporan tidak ditemukan</div>
        <Link to="/pupr/laporan" className="warga-action-link">
          ← Kembali ke Laporan Masuk
        </Link>
      </div>
    );
  }

  return (
    <div className="warga-dashboard-wrap">
      {/* Floating Toast Notification */}
      {feedback.message && (
        <div
          className={`warga-toast ${feedback.type === 'error' ? 'error' : 'success'}`}
          role="status"
          aria-live="polite"
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            className="warga-toast-close"
            onClick={() => setFeedback({ type: '', message: '' })}
            aria-label="Tutup notifikasi"
          >
            ✕
          </button>
        </div>
      )}

      <div>
        <Link to="/pupr/laporan" className="warga-action-link">
          ← Kembali ke Laporan Masuk
        </Link>
      </div>

      <header className="warga-hero-header">
        <div>
          <h1 className="warga-page-title">{report.title || 'Laporan Tanpa Judul'}</h1>
          <p className="warga-page-subtitle">
            {report.location || 'Lokasi tidak ditetapkan'} · Dilaporkan oleh {report.reporter_name || 'Warga'}
          </p>
        </div>
        <span className={`warga-badge status-${(report.status || '').toLowerCase()}`}>
          {STATUS_LABELS[report.status] || report.status || 'Menunggu Verifikasi'}
        </span>
      </header>

      {/* Detail Laporan */}
      <section className="warga-panel-box">
        <div className="warga-section-header">
          <h2>Detail Aduan Warga</h2>
          <span className="warga-meta">
            {report.created_at ? new Date(report.created_at).toLocaleString('id-ID') : 'Tidak diketahui'}
          </span>
        </div>
        <p style={{ marginBottom: 8, color: 'var(--soft-blue)', fontSize: '0.86rem', fontWeight: 600 }}>
          {report.infrastructure_type || 'Infrastruktur'}
        </p>
        <p>{report.description || 'Tidak ada deskripsi'}</p>
      </section>

      {/* Media Bukti */}
      {report.media && report.media.length > 0 && (
        <section className="warga-panel-box">
          <div className="warga-section-header">
            <h2>Foto / Video Bukti Kerusakan</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
            {report.media.map((m) => (
              <div key={m.media_id} className="report-feed-item" style={{ padding: 10, cursor: 'default' }}>
                {m.media_type === 'video' ? (
                  <video
                    controls
                    src={m.media_url}
                    style={{ width: '100%', maxHeight: '300px', borderRadius: '8px', background: '#000' }}
                  />
                ) : (
                  <img
                    src={m.media_url}
                    alt={m.caption || 'Bukti kerusakan'}
                    style={{ width: '100%', maxHeight: '300px', objectFit: 'cover', borderRadius: '8px' }}
                  />
                )}
                {m.caption && <p className="warga-meta" style={{ marginTop: 6 }}>{m.caption}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Panel Tindak Lanjut */}
      <section className="warga-panel-box">
        <div className="warga-section-header">
          <h2>Tindak Lanjut Petugas PUPR</h2>
        </div>

        <form onSubmit={handleActionSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="warga-field">
            <label htmlFor="rep-status">Status Penanganan</label>
            <select
              id="rep-status"
              className="warga-select"
              value={statusValue}
              onChange={(e) => setStatusValue(e.target.value)}
            >
              <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
              <option value="diteruskan">Diteruskan</option>
              <option value="dalam_penanganan">Dalam Penanganan</option>
              <option value="selesai">Selesai</option>
              <option value="ditolak">Ditolak</option>
            </select>
          </div>

          <div className="warga-field">
            <label htmlFor="rep-notes">Catatan Perubahan Status (Opsional)</label>
            <input
              id="rep-notes"
              type="text"
              className="warga-input"
              value={statusNotes}
              onChange={(e) => setStatusNotes(e.target.value)}
              placeholder="Contoh: Diverifikasi oleh tim survei lapangan"
            />
          </div>

          <div className="warga-field">
            <label htmlFor="rep-reply">Pesan Tanggapan ke Warga (Opsional)</label>
            <textarea
              id="rep-reply"
              className="warga-textarea"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Tuliskan hasil survei lapangan, jadwal perbaikan, atau keterangan penyelesaian..."
            />
          </div>

          <div>
            <button type="submit" className="warga-btn-primary" disabled={submitting}>
              {submitting ? 'Menyimpan...' : 'Perbarui Status & Kirim Tanggapan'}
            </button>
          </div>
        </form>
      </section>

      {/* Riwayat Status */}
      {report.status_history && report.status_history.length > 0 && (
        <section className="warga-panel-box">
          <div className="warga-section-header">
            <h2>Riwayat Perubahan Status</h2>
          </div>
          <div className="report-feed">
            {report.status_history.map((h) => (
              <div key={h.history_id} className="report-feed-item" style={{ cursor: 'default' }}>
                <div className="report-feed-top">
                  <strong style={{ color: 'var(--yellow)', fontSize: '0.9rem' }}>
                    {STATUS_LABELS[h.old_status] || h.old_status} → {STATUS_LABELS[h.new_status] || h.new_status}
                  </strong>
                  <span className="warga-meta">
                    {h.changed_by_name} · {h.changed_at ? new Date(h.changed_at).toLocaleString('id-ID') : ''}
                  </span>
                </div>
                {h.notes && <p style={{ fontSize: '0.86rem', marginTop: 4 }}>{h.notes}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Riwayat Komunikasi */}
      <section className="warga-panel-box">
        <div className="warga-section-header">
          <h2>Riwayat Tanggapan &amp; Komunikasi</h2>
        </div>
        {messages.length === 0 ? (
          <div className="warga-empty-box">
            Belum ada riwayat tanggapan pada laporan ini.
          </div>
        ) : (
          <div className="report-feed">
            {messages.map((msg) => (
              <div
                key={msg.message_id}
                className="report-feed-item"
                style={{
                  cursor: 'default',
                  background: msg.sender_role === 'pupr' ? 'rgba(255,200,50,.08)' : 'rgba(255,255,255,.04)',
                }}
              >
                <div className="report-feed-top">
                  <strong style={{ color: 'var(--off-white)', fontSize: '0.9rem' }}>
                    {msg.sender_name || (msg.sender_role === 'pupr' ? 'Petugas PUPR' : 'Warga')}{' '}
                    ({msg.sender_role === 'pupr' ? 'PUPR' : 'Warga'})
                  </strong>
                  <span className="warga-meta">
                    {msg.sent_at ? new Date(msg.sent_at).toLocaleString('id-ID') : 'Baru'}
                  </span>
                </div>
                <p style={{ fontSize: '0.88rem', marginTop: 4 }}>{msg.message || 'Tidak ada pesan'}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
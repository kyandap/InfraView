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
      // 1. Update status laporan -> PATCH /api/reports/:id/status ({ status, notes })
      await axios.patch(
        `/api/reports/${id}/status`,
        {
          status: statusValue,
          notes: statusNotes.trim() || undefined,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // 2. Kirim pesan tanggapan jika diisi -> POST /api/reports/:id/messages ({ message })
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
      <div className="warga-loading">
        <p>Memuat detail laporan...</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="warga-section">
        <div className="warga-alert-error">Laporan tidak ditemukan</div>
        <Link to="/pupr/laporan" className="warga-action-link">
          ← Kembali ke Laporan Masuk
        </Link>
      </div>
    );
  }

  return (
    <div className="warga-section">
      <div style={{ marginBottom: 16 }}>
        <Link to="/pupr/laporan" className="warga-action-link">
          ← Kembali ke Laporan Masuk
        </Link>
      </div>

      <div className="warga-page-header">
        <div>
          <h1 className="warga-page-title">{report.title || 'Laporan Tanpa Judul'}</h1>
          <p className="warga-page-subtitle">
            {report.location || 'Lokasi tidak ditetapkan'} • Dilaporkan oleh {report.reporter_name || 'Warga'}
          </p>
        </div>
        <span className={`warga-badge status-${(report.status || '').toLowerCase()}`}>
          {STATUS_LABELS[report.status] || report.status || 'Menunggu Verifikasi'}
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

      {/* Detail Laporan Warga */}
      <div className="warga-profile-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
          <span className="warga-report-card-type">{report.infrastructure_type || 'Infrastruktur'}</span>
          <span className="warga-meta">
            Dilaporkan: {report.created_at ? new Date(report.created_at).toLocaleString('id-ID') : 'Tidak diketahui'}
          </span>
        </div>
        <p>{report.description || 'Tidak ada deskripsi'}</p>
      </div>

      {/* Media Bukti dari report_media */}
      {report.media && report.media.length > 0 && (
        <div className="warga-profile-card">
          <h2>Foto / Video Bukti Kerusakan</h2>
          <div className="warga-grid" style={{ marginTop: 12 }}>
            {report.media.map((m) => (
              <div key={m.media_id} className="warga-card" style={{ padding: 10 }}>
                {m.media_type === 'video' ? (
                  <video
                    controls
                    src={m.media_url}
                    style={{ width: '100%', maxHeight: '320px', borderRadius: '10px', background: '#000' }}
                  />
                ) : (
                  <img
                    src={m.media_url}
                    alt={m.caption || 'Bukti kerusakan'}
                    style={{ width: '100%', maxHeight: '320px', objectFit: 'cover', borderRadius: '10px' }}
                  />
                )}
                {m.caption && <p className="warga-meta">{m.caption}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Panel Tindak Lanjut PUPR */}
      <div className="warga-form-card" style={{ maxWidth: '100%', marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: 16 }}>Tindak Lanjut Petugas PUPR</h2>
        <form onSubmit={handleActionSubmit}>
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
            <label htmlFor="rep-notes">Catatan Riwayat Perubahan Status (Opsional)</label>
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
            <label htmlFor="rep-reply">Kirim Pesan Tanggapan ke Warga (Opsional)</label>
            <textarea
              id="rep-reply"
              className="warga-textarea"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Tuliskan hasil survei lapangan, jadwal perbaikan, atau keterangan penyelesaian..."
            />
          </div>

          <button
            type="submit"
            className="warga-btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Menyimpan...' : 'Perbarui Status & Kirim Tanggapan'}
          </button>
        </form>
      </div>

      {/* Riwayat Perubahan Status */}
      {report.status_history && report.status_history.length > 0 && (
        <section className="warga-profile-card">
          <h2>Riwayat Perubahan Status</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
            {report.status_history.map((h) => (
              <div
                key={h.history_id}
                style={{
                  background: 'rgba(255,255,255,.05)',
                  borderRadius: '10px',
                  padding: '12px 14px',
                  border: '1px solid rgba(255,255,255,.08)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <span style={{ fontWeight: 700, fontSize: '.9rem', color: 'var(--yellow)' }}>
                    {STATUS_LABELS[h.old_status] || h.old_status} → {STATUS_LABELS[h.new_status] || h.new_status}
                  </span>
                  <span className="warga-meta">
                    {h.changed_by_name} • {h.changed_at ? new Date(h.changed_at).toLocaleString('id-ID') : ''}
                  </span>
                </div>
                {h.notes && <p style={{ fontSize: '.88rem', marginTop: 4 }}>{h.notes}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Riwayat Komunikasi */}
      <section className="warga-profile-card" style={{ marginBottom: 0 }}>
        <h2>Riwayat Tanggapan &amp; Komunikasi</h2>
        {messages.length === 0 ? (
          <p className="warga-meta">Belum ada riwayat tanggapan pada laporan ini.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
            {messages.map((msg) => (
              <div
                key={msg.message_id}
                style={{
                  background: msg.sender_role === 'pupr' ? 'rgba(255,200,50,.08)' : 'rgba(255,255,255,.06)',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  borderLeft: `4px solid ${msg.sender_role === 'pupr' ? '#ffc832' : '#e6527b'}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontWeight: 700, color: 'var(--off-white)', fontSize: '.9rem' }}>
                    {msg.sender_name || (msg.sender_role === 'pupr' ? 'Petugas PUPR' : 'Warga')}{' '}
                    ({msg.sender_role === 'pupr' ? 'PUPR' : 'Warga'})
                  </span>
                  <span className="warga-meta">
                    {msg.sent_at ? new Date(msg.sent_at).toLocaleString('id-ID') : 'Baru'}
                  </span>
                </div>
                <p style={{ fontSize: '.9rem' }}>{msg.message || 'Tidak ada pesan'}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

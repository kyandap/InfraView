import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import '../styles/global.css';

const STATUS_LABELS = {
  menunggu_verifikasi: 'Menunggu Verifikasi',
  diteruskan: 'Diteruskan',
  dalam_penanganan: 'Dalam Penanganan',
  selesai: 'Selesai',
  ditolak: 'Ditolak',
};

export default function PuprReportList() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    const fetchReports = async () => {
      const token = localStorage.getItem('infraview_token');
      if (!token) {
        navigate('/login', { replace: true });
        return;
      }

      try {
        const res = await API.get('/api/reports', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (cancelled) return;
        const list = res.data?.data || [];
        setReports(Array.isArray(list) ? list : []);
      } catch (err) {
        if (cancelled) return;
        console.error('Fetch reports error:', err.response?.data || err.message);
        setError(err.response?.data?.message || 'Gagal memuat daftar laporan.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchReports();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Tidak diketahui';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const filteredReports = useMemo(() => {
    let result = [...reports];

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (r) =>
          (r.title && r.title.toLowerCase().includes(q)) ||
          (r.location && r.location.toLowerCase().includes(q)) ||
          (r.infrastructure_type && r.infrastructure_type.toLowerCase().includes(q)) ||
          (r.reporter_name && r.reporter_name.toLowerCase().includes(q))
      );
    }

    if (selectedStatus) {
      result = result.filter(
        (r) => (r.status || 'menunggu_verifikasi').toLowerCase() === selectedStatus.toLowerCase()
      );
    }

    return result;
  }, [reports, searchQuery, selectedStatus]);

  if (loading) {
    return (
      <div className="skeleton-stack">
        <div className="skeleton skeleton-header" />
        <div className="skeleton skeleton-hero" />
      </div>
    );
  }

  return (
    <div className="warga-dashboard-wrap">
      <header className="warga-hero-header">
        <div>
          <h1 className="warga-page-title">Laporan Masuk</h1>
          <p className="warga-page-subtitle">
            Verifikasi aduan kerusakan, ubah status penanganan, dan kirim tanggapan resmi.
          </p>
        </div>
        <div className="warga-count-pill">
          <strong>{filteredReports.length}</strong> laporan
        </div>
      </header>

      <section className="warga-panel-box" style={{ padding: '20px 22px' }}>
        <div
          className="warga-filter-bar"
          style={{
            marginBottom: 20,
            paddingBottom: 16,
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <input
            type="text"
            className="warga-input"
            placeholder="Cari judul laporan, jenis, lokasi, atau pelapor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            className="warga-select"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="">Semua Status</option>
            <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
            <option value="diteruskan">Diteruskan</option>
            <option value="dalam_penanganan">Dalam Penanganan</option>
            <option value="selesai">Selesai</option>
            <option value="ditolak">Ditolak</option>
          </select>
        </div>

        {error ? (
          <div className="warga-alert-error">{error}</div>
        ) : filteredReports.length === 0 ? (
          <div className="warga-empty-box">
            Tidak ada laporan warga yang sesuai dengan filter.
          </div>
        ) : (
          <div className="report-feed">
            {filteredReports.map((report) => (
              <article
                key={report.report_id}
                className="report-feed-item"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 14,
                  flexWrap: 'wrap',
                  padding: '14px 16px',
                }}
                onClick={() => navigate(`/pupr/laporan/${report.report_id}`)}
              >
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div className="report-list-top">
                    <h3>{report.title || 'Laporan Tanpa Judul'}</h3>
                    <span className={`warga-badge status-${(report.status || '').toLowerCase()}`}>
                      {STATUS_LABELS[report.status] || report.status || 'Menunggu Verifikasi'}
                    </span>
                  </div>
                  <div className="report-list-meta">
                    <span className="report-type-tag">
                      {report.infrastructure_type || 'Infrastruktur'}
                    </span>
                    {report.location && <span>{report.location}</span>}
                    <span>Pelapor: {report.reporter_name || 'Warga'}</span>
                    <span>{formatDate(report.created_at)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  className="warga-btn-outline"
                  style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/pupr/laporan/${report.report_id}`);
                  }}
                >
                  Tindak Lanjuti →
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
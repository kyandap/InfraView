import { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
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
        const res = await axios.get('/api/reports', {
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
      <div className="warga-loading">
        <p>Memuat laporan warga...</p>
      </div>
    );
  }

  return (
    <div className="warga-section">
      <div className="warga-page-header">
        <div>
          <h1 className="warga-page-title">Laporan Masuk dari Warga</h1>
          <p className="warga-page-subtitle">
            Verifikasi aduan kerusakan infrastruktur, ubah status penanganan, dan kirim tanggapan resmi.
          </p>
        </div>
      </div>

      <div className="warga-filter-bar">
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
        <div className="warga-grid">
          {filteredReports.map((report) => (
            <div key={report.report_id} className="warga-report-card">
              <div>
                <div className="warga-card-header" style={{ marginBottom: 8 }}>
                  <h3 className="warga-report-card-title">
                    {report.title || 'Laporan Tanpa Judul'}
                  </h3>
                  <span className={`warga-badge status-${(report.status || '').toLowerCase()}`}>
                    {STATUS_LABELS[report.status] || report.status || 'Menunggu Verifikasi'}
                  </span>
                </div>

                <p className="warga-report-card-type" style={{ marginBottom: 4 }}>
                  {report.infrastructure_type || 'Infrastruktur'}
                </p>

                {report.location && (
                  <p className="warga-meta" style={{ marginBottom: 4 }}>
                    {report.location}
                  </p>
                )}

                <p className="warga-report-card-date">
                  Pelapor: {report.reporter_name || 'Warga'} •{' '}
                  {report.created_at ? new Date(report.created_at).toLocaleDateString('id-ID') : 'Tidak diketahui'}
                </p>
              </div>

              <div className="warga-card-footer">
                <span className="warga-meta">ID #{report.report_id}</span>
                <Link to={`/pupr/laporan/${report.report_id}`} className="warga-action-link">
                  Tindak Lanjuti →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

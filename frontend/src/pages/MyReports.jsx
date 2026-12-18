
import { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import '../styles/global.css';

export default function MyReports() {
  const [userReports, setUserReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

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
        const res = await API.get('/api/reports', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (cancelled) return;

        const reports = res.data?.data || res.data || [];

        setUserReports(
          Array.isArray(reports) ? reports : []
        );
      } catch (err) {
        if (cancelled) return;

        console.error(
          'Fetch my reports error:',
          err.response?.data || err.message
        );

        if (err.response?.status === 401) {
          setError('Sesi login tidak valid. Silakan login ulang.');
        } else {
          setError(
            err.response?.data?.message ||
            'Gagal memuat laporan.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchMyReports();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const formatLabel = (text) => {
    if (!text) return '-';

    return String(text)
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Baru saja';

    const d = new Date(dateStr);

    if (Number.isNaN(d.getTime())) return dateStr;

    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusClass = (status) => {
    const s = (status || 'pending').toLowerCase();

    if (['selesai', 'completed'].includes(s)) {
      return 'status-selesai';
    }

    if (['diproses', 'proses', 'active', 'in_progress'].includes(s)) {
      return 'status-diproses';
    }

    if (
      ['pending', 'menunggu', 'menunggu_verifikasi', 'menunggu pemeriksaan'].includes(s)
    ) {
      return 'status-pending';
    }

    return '';
  };

  const getAccentColor = (status) => {
    const s = (status || 'pending').toLowerCase();

    if (['selesai', 'completed'].includes(s)) {
      return 'var(--mint)';
    }

    if (['diproses', 'proses', 'active', 'in_progress'].includes(s)) {
      return 'var(--soft-blue)';
    }

    if (
      ['pending', 'menunggu', 'menunggu_verifikasi', 'menunggu pemeriksaan'].includes(s)
    ) {
      return 'var(--yellow)';
    }

    return 'var(--rose-pink)';
  };

  const filteredReports = useMemo(() => {
    if (statusFilter === 'all') return userReports;

    return userReports.filter((r) => {
      const s = (r.status || 'pending').toLowerCase();

      if (statusFilter === 'pending') {
        return [
          'pending',
          'menunggu',
          'menunggu_verifikasi',
          'menunggu pemeriksaan',
        ].includes(s);
      }

      if (statusFilter === 'processing') {
        return [
          'diproses',
          'proses',
          'active',
          'in_progress',
        ].includes(s);
      }

      if (statusFilter === 'completed') {
        return ['selesai', 'completed'].includes(s);
      }

      if (statusFilter === 'rejected') {
        return ['ditolak', 'rejected'].includes(s);
      }

      return true;
    });
  }, [userReports, statusFilter]);

  const handleOpenDetail = (report) => {
    const reportId =
      report.id ??
      report.report_id ??
      report.id_laporan ??
      report.uuid ??
      report._id;

    if (!reportId) {
      console.log('DATA LAPORAN (ID tidak ditemukan):', report);
      return;
    }

    navigate(`/laporan/${reportId}`);
  };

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
          <h1 className="warga-page-title">Laporan Saya</h1>
          <p className="warga-page-subtitle">
            Pantau status laporan kerusakan yang sudah dikirim.
          </p>
        </div>

        <Link to="/laporan/buat" className="warga-btn-primary">
          + Buat Laporan
        </Link>
      </header>

      <section className="warga-panel-box accent-coral">
        <div
          className="warga-section-header"
          style={{ flexWrap: 'wrap' }}
        >
          <h2>Daftar Laporan</h2>

          <div
            className="warga-filter-pills"
            style={{ marginBottom: 0 }}
          >
            {[
              { key: 'all', label: 'Semua' },
              { key: 'pending', label: 'Menunggu' },
              { key: 'processing', label: 'Diproses' },
              { key: 'completed', label: 'Selesai' },
              { key: 'rejected', label: 'Ditolak' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`filter-pill ${
                  statusFilter === tab.key ? 'active' : ''
                }`}
                onClick={() => setStatusFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {error ? (
          <div className="warga-alert-error">{error}</div>
        ) : filteredReports.length === 0 ? (
          <div className="warga-empty-box">
            <p style={{ marginBottom: 10 }}>
              Belum ada laporan pada kategori ini.
            </p>

            <Link to="/laporan/buat" className="warga-btn-outline">
              + Buat Laporan
            </Link>
          </div>
        ) : (
          <div className="report-feed">
            {filteredReports.map((report, idx) => {
              const reportId =
                report.id ??
                report.report_id ??
                report.id_laporan ??
                report.uuid ??
                report._id;

              const photoUrl =
                report.photo_url ||
                report.photoUrl ||
                report.photo ||
                report.image;

              const typeLabel = formatLabel(
                report.infrastructure_type ||
                report.infrastructureType ||
                report.type ||
                'Kerusakan'
              );

              const dateLabel = formatDate(
                report.createdAt || report.created_at
              );

              const statusLabel = formatLabel(
                report.status || 'Menunggu'
              );

              return (
                <article
                  key={reportId || idx}
                  className="report-feed-item"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '68px 1fr auto',
                    gap: 14,
                    alignItems: 'center',
                    borderLeftColor: getAccentColor(report.status),
                  }}
                  onClick={() => handleOpenDetail(report)}
                >
                  <div
                    className="report-list-thumb"
                    style={{
                      width: 68,
                      height: 52,
                      ...(photoUrl
                        ? { backgroundImage: `url(${photoUrl})` }
                        : {}),
                    }}
                  >
                    {!photoUrl && <span>IV</span>}
                  </div>

                  <div>
                    <div className="report-list-top">
                      <h3 style={{ fontSize: '0.96rem' }}>
                        {report.title || 'Laporan Tanpa Judul'}
                      </h3>

                      <span
                        className={`warga-badge ${getStatusClass(report.status)}`}
                      >
                        {statusLabel}
                      </span>
                    </div>

                    <div className="report-list-meta">
                      <span className="report-type-tag">
                        {typeLabel}
                      </span>

                      {report.location && (
                        <span>{report.location}</span>
                      )}

                      <span>{dateLabel}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="warga-btn-outline"
                    style={{
                      padding: '6px 12px',
                      fontSize: '0.78rem',
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenDetail(report);
                    }}
                  >
                    Detail →
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

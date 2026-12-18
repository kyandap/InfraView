
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';

export default function DashboardPlaceholder({ expectedRole }) {
  const [status, setStatus] = useState('loading');
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    const verifySession = async () => {
      const token = localStorage.getItem('infraview_token');

      if (!token) {
        navigate('/login', { replace: true });
        return;
      }

      try {
        const res = await API.get('/api/auth/verify', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const verified =
          res.data?.user || res.data?.data?.user;

        if (!verified?.role) {
          throw new Error('Role pengguna tidak ditemukan.');
        }

        if (verified.role !== expectedRole) {
          if (verified.role === 'warga') {
            navigate('/dashboard/warga', { replace: true });
          } else if (verified.role === 'pupr') {
            navigate('/dashboard/pupr', { replace: true });
          } else {
            navigate('/login', { replace: true });
          }
          return;
        }

        let storedUser = {};

        try {
          storedUser = JSON.parse(
            localStorage.getItem('infraview_user') || '{}'
          );
        } catch {
          storedUser = {};
        }

        if (!cancelled) {
          setUser({ ...storedUser, ...verified });
          setStatus('ready');
        }
      } catch (err) {
        console.error(
          'Verifikasi sesi gagal:',
          err.response?.data || err.message
        );

        if (!cancelled) {
          setStatus('error');
          navigate('/login', { replace: true });
        }
      }
    };

    verifySession();

    return () => {
      cancelled = true;
    };
  }, [expectedRole, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('infraview_token');
    localStorage.removeItem('infraview_user');
    navigate('/login');
  };

  if (status === 'loading') {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        fontFamily: 'Plus Jakarta Sans, sans-serif'
      }}>
        <p>Memverifikasi sesi...</p>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      padding: '24px',
      background: '#f8f9fa',
      fontFamily: 'Plus Jakarta Sans, sans-serif'
    }}>
      <div style={{
        maxWidth: '480px',
        width: '100%',
        background: '#fff',
        borderRadius: '16px',
        padding: '32px',
        boxShadow: '0 10px 30px rgba(0, 24, 60, 0.08)'
      }}>
        <span style={{
          display: 'inline-block',
          padding: '4px 12px',
          borderRadius: '999px',
          background: '#262363',
          color: '#fff',
          fontSize: '12px',
          fontWeight: 700,
          textTransform: 'uppercase'
        }}>
          Role: {user?.role}
        </span>

        <h1 style={{
          marginTop: '16px',
          fontSize: '24px',
          color: '#00183c'
        }}>
          Dashboard {expectedRole === 'pupr' ? 'Dinas PUPR' : 'Warga'} (Sementara)
        </h1>

        <p style={{
          marginTop: '8px',
          color: '#4a5568',
          lineHeight: 1.6
        }}>
          Autentikasi berhasil diverifikasi oleh backend.
          Halaman dashboard lengkap belum tersedia pada tahap ini.
        </p>

        {user?.name && (
          <p style={{
            marginTop: '12px',
            color: '#00183c',
            fontWeight: 600
          }}>
            Masuk sebagai: {user.name} ({user.email})
          </p>
        )}

        <div style={{
          marginTop: '24px',
          display: 'flex',
          gap: '12px',
          flexWrap: 'wrap'
        }}>
          <Link to="/" className="btn btn-ghost" style={{ textDecoration: 'none' }}>
            Kembali ke Beranda
          </Link>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

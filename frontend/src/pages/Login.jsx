
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import './Login.css';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        const trimmedEmail = email.trim().toLowerCase();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(trimmedEmail)) {
            setError('Format email tidak valid');
            return;
        }

        if (!password) {
            setError('Password wajib diisi');
            return;
        }

        setLoading(true);

        try {
            const response = await API.post('/api/auth/login', {
                email: trimmedEmail,
                password,
            });

            const payload = response.data?.data;
            const token = payload?.token;
            const user = payload?.user;

            if (!token || !user) {
                setError('Respons server tidak valid');
                return;
            }

            const verifyResponse = await API.get('/api/auth/verify', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const verifiedRole =
                verifyResponse.data?.user?.role || user.role;

            const verifiedUser = {
                ...user,
                role: verifiedRole,
            };

            localStorage.setItem('infraview_token', token);
            localStorage.setItem(
                'infraview_user',
                JSON.stringify(verifiedUser)
            );

            if (verifiedRole === 'warga') {
                navigate('/dashboard/warga');
            } else if (verifiedRole === 'pupr') {
                navigate('/dashboard/pupr');
            } else {
                localStorage.removeItem('infraview_token');
                localStorage.removeItem('infraview_user');
                setError('Role tidak dikenali');
            }
        } catch (err) {
            console.error(
                'Login error:',
                err.response?.data || err.message
            );

            if (err.response?.status === 401) {
                setError('Email atau password salah');
            } else if (err.response?.status === 429) {
                setError(
                    'Terlalu banyak percobaan login. Silakan coba lagi nanti.'
                );
            } else if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError(
                    'Login gagal. Pastikan server backend berjalan dan coba lagi.'
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-wrapper">
                <div className="login-illustration" aria-hidden="true">
                    <div className="clouds">
                        <div className="cloud c-left" />
                        <div className="cloud c-right" />
                    </div>

                    <div className="login-illust-copy">
                        <span className="illust-badge">
                            Transparansi Infrastruktur
                        </span>

                        <h1>
                            Pantau Proyek &amp; Lapor Kerusakan Sekitarmu
                        </h1>

                        <p>
                            Masuk ke InfraView untuk melihat progres pembangunan
                            daerah dan menyampaikan laporan langsung ke Dinas PUPR.
                        </p>
                    </div>

                    <div className="login-city-scape">
                        <div className="city-scroll-track">
                            <div className="city-buildings">
                                <div className="building b1" />
                                <div className="building b2" />
                                <div className="building b3" />
                                <div className="building b4" />
                                <div className="building b5" />
                                <div className="building b2" />
                                <div className="building b4" />
                                <div className="building b1" />
                            </div>

                            <div className="city-buildings">
                                <div className="building b1" />
                                <div className="building b2" />
                                <div className="building b3" />
                                <div className="building b4" />
                                <div className="building b5" />
                                <div className="building b2" />
                                <div className="building b4" />
                                <div className="building b1" />
                            </div>
                        </div>

                        <div className="construction-crane">
                            <div className="crane-arm" />
                            <div className="crane-hook" />
                            <div className="crane-body" />
                        </div>
                    </div>

                    <div className="login-sidewalk">
                        <div className="mascot-container">
                            <img
                                src="/images/mascot.png"
                                alt="Maskot InfraView"
                            />
                            <div className="mascot-shadow" />
                        </div>

                        <div className="road">
                            <div className="road-lines" />
                        </div>
                    </div>
                </div>

                <div className="login-form-area">
                    <div className="login-card">
                        <Link to="/" className="auth-back-link">
                            ← Kembali ke Beranda
                        </Link>

                        <div className="login-brand">
                            <img
                                src="/images/logo.png"
                                alt="InfraView Logo"
                                className="login-logo-img"
                            />

                            <h2>Welcome Back!</h2>

                            <p className="login-subtitle">
                                Masuk ke akun InfraView kamu
                            </p>
                        </div>

                        {error && (
                            <div className="login-error" role="alert">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleLogin} className="login-form">
                            <div className="form-group">
                                <label
                                    htmlFor="login-email"
                                    className="form-label"
                                >
                                    <svg
                                        className="form-icon"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        aria-hidden="true"
                                    >
                                        <rect
                                            x="2"
                                            y="4"
                                            width="20"
                                            height="16"
                                            rx="3"
                                        />
                                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                                    </svg>
                                    Email
                                </label>

                                <input
                                    type="email"
                                    id="login-email"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        if (error) setError('');
                                    }}
                                    required
                                    autoComplete="email"
                                    className="form-input"
                                    placeholder="Masukkan email"
                                />
                            </div>

                            <div className="form-group">
                                <label
                                    htmlFor="login-password"
                                    className="form-label"
                                >
                                    <svg
                                        className="form-icon"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        aria-hidden="true"
                                    >
                                        <rect
                                            x="3"
                                            y="11"
                                            width="18"
                                            height="11"
                                            rx="2"
                                        />
                                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                    </svg>
                                    Password
                                </label>

                                <div className="form-input-wrapper">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        id="login-password"
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value);
                                            if (error) setError('');
                                        }}
                                        required
                                        autoComplete="current-password"
                                        className="form-input has-toggle"
                                        placeholder="Masukkan password"
                                    />

                                    <button
                                        type="button"
                                        className="toggle-password"
                                        onClick={() =>
                                            setShowPassword((prev) => !prev)
                                        }
                                        aria-label={
                                            showPassword
                                                ? 'Sembunyikan password'
                                                : 'Tampilkan password'
                                        }
                                    >
                                        {showPassword ? (
                                            <svg
                                                viewBox="0 0 24 24"
                                                width="18"
                                                height="18"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                                                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                                                <line x1="1" y1="1" x2="23" y2="23" />
                                            </svg>
                                        ) : (
                                            <svg
                                                viewBox="0 0 24 24"
                                                width="18"
                                                height="18"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                <circle cx="12" cy="12" r="3" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="login-btn"
                                disabled={loading}
                            >
                                {loading ? 'Memproses...' : 'Login'}
                            </button>

                            <div className="login-links">
                                <span className="login-link-text">
                                    Belum punya akun?
                                    <Link to="/register" className="login-link">
                                        Daftar
                                    </Link>
                                </span>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}


import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import './Register.css';

export default function RegisterPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (!success) return;

        const timer = setTimeout(() => {
            navigate('/login');
        }, 2000);

        return () => clearTimeout(timer);
    }, [success, navigate]);

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess(false);

        if (!name.trim()) {
            setError('Nama lengkap wajib diisi');
            return;
        }

        const normalizedEmail = email.trim().toLowerCase();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            setError('Format email tidak valid');
            return;
        }

        if (password.length < 8) {
            setError('Password harus minimal 8 karakter');
            return;
        }

        if (password !== confirmPassword) {
            setError('Password dan konfirmasi password tidak cocok');
            return;
        }

        setLoading(true);

        try {
            await API.post('/api/auth/register', {
                name: name.trim(),
                email: normalizedEmail,
                password,
                phone_number: phone.trim() || undefined,
            });

            setSuccess(true);
            setError('');
        } catch (err) {
            console.error(
                'Register error:',
                err.response?.data || err.message
            );

            if (err.response?.status === 409) {
                setError('Email sudah terdaftar. Gunakan email lain.');
            } else if (err.response?.status === 400) {
                setError(
                    err.response.data?.message ||
                    'Validasi gagal. Periksa inputan.'
                );
            } else if (err.response?.status === 429) {
                setError(
                    'Terlalu banyak percobaan. Silakan coba lagi nanti.'
                );
            } else {
                setError('Registrasi gagal. Coba lagi nanti.');
            }
        } finally {
            setLoading(false);
        }
    };

    const EyeIcon = ({ open }) =>
        open ? (
            <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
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
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
            </svg>
        );

    return (
        <div className="register-page">
            <div className="register-wrapper">
                <div className="register-illustration" aria-hidden="true">
                    <div className="clouds">
                        <div className="cloud c-left" />
                        <div className="cloud c-right" />
                    </div>

                    <div className="register-illust-copy">
                        <span className="illust-badge">
                            Bergabung Bersama Warga
                        </span>

                        <h1>
                            Ikut Awasi Pembangunan Infrastruktur Kota
                        </h1>

                        <p>
                            Buat akun gratis untuk mengirim laporan kerusakan
                            fasilitas umum dan memantau tindak lanjutnya secara
                            transparan.
                        </p>
                    </div>

                    <div className="register-city-scape">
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

                    <div className="register-sidewalk">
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

                <div className="register-form-area">
                    <div className="register-card">
                        <Link to="/" className="auth-back-link">
                            ← Kembali ke Beranda
                        </Link>

                        {success ? (
                            <div className="register-success">
                                <div className="success-circle">
                                    <svg
                                        viewBox="0 0 24 24"
                                        width="28"
                                        height="28"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                </div>

                                <h2>Akun Berhasil Dibuat!</h2>
                                <p>Mengalihkan ke halaman login...</p>

                                <button
                                    type="button"
                                    className="register-btn"
                                    onClick={() => navigate('/login')}
                                >
                                    Login Sekarang
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="register-brand">
                                    <img
                                        src="/images/logo.png"
                                        alt="InfraView Logo"
                                        className="register-logo-img"
                                    />

                                    <h2>Daftar Akun</h2>

                                    <p className="register-subtitle">
                                        Lengkapi data diri untuk membuat akun warga
                                    </p>
                                </div>

                                {error && (
                                    <div className="register-error" role="alert">
                                        {error}
                                    </div>
                                )}

                                <form
                                    onSubmit={handleRegister}
                                    className="register-form"
                                >
                                    <div className="form-row-2">
                                        <div className="form-group">
                                            <label
                                                htmlFor="register-name"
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
                                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                                    <circle cx="12" cy="7" r="4" />
                                                </svg>
                                                Nama Lengkap
                                            </label>

                                            <input
                                                type="text"
                                                id="register-name"
                                                value={name}
                                                onChange={(e) => {
                                                    setName(e.target.value);
                                                    if (error) setError('');
                                                }}
                                                required
                                                autoComplete="name"
                                                className="form-input"
                                                placeholder="Nama lengkapmu"
                                                name="name"
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label
                                                htmlFor="register-phone"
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
                                                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.35 19.35 0 0 1-1.89-7.14A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                                                </svg>
                                                No. Telepon <span className="optional-tag">(Opsional)</span>
                                            </label>

                                            <input
                                                type="tel"
                                                id="register-phone"
                                                value={phone}
                                                onChange={(e) => {
                                                    setPhone(e.target.value);
                                                    if (error) setError('');
                                                }}
                                                placeholder="+628xxxxxxxxxx"
                                                className="form-input"
                                                name="phone"
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label
                                            htmlFor="register-email"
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
                                            id="register-email"
                                            value={email}
                                            onChange={(e) => {
                                                setEmail(e.target.value);
                                                if (error) setError('');
                                            }}
                                            required
                                            autoComplete="email"
                                            className="form-input"
                                            placeholder="Masukkan email"
                                            name="email"
                                        />
                                    </div>

                                    <div className="form-row-2">
                                        <div className="form-group">
                                            <label
                                                htmlFor="register-password"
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
                                                    id="register-password"
                                                    value={password}
                                                    onChange={(e) => {
                                                        setPassword(e.target.value);
                                                        if (error) setError('');
                                                    }}
                                                    required
                                                    autoComplete="new-password"
                                                    className="form-input has-toggle"
                                                    placeholder="Min. 8 karakter"
                                                    name="password"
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
                                                    <EyeIcon open={showPassword} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="form-group">
                                            <label
                                                htmlFor="register-confirm-password"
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
                                                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                                </svg>
                                                Konfirmasi Password
                                            </label>

                                            <div className="form-input-wrapper">
                                                <input
                                                    type={showConfirmPassword ? 'text' : 'password'}
                                                    id="register-confirm-password"
                                                    value={confirmPassword}
                                                    onChange={(e) => {
                                                        setConfirmPassword(e.target.value);
                                                        if (error) setError('');
                                                    }}
                                                    required
                                                    autoComplete="new-password"
                                                    className="form-input has-toggle"
                                                    placeholder="Ulangi password"
                                                    name="confirmPassword"
                                                />

                                                <button
                                                    type="button"
                                                    className="toggle-password"
                                                    onClick={() =>
                                                        setShowConfirmPassword((prev) => !prev)
                                                    }
                                                    aria-label={
                                                        showConfirmPassword
                                                            ? 'Sembunyikan konfirmasi password'
                                                            : 'Tampilkan konfirmasi password'
                                                    }
                                                >
                                                    <EyeIcon open={showConfirmPassword} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        className="register-btn"
                                        disabled={loading}
                                    >
                                        {loading ? 'Membuat akun...' : 'Daftar'}
                                    </button>

                                    <div className="register-links">
                                        <span className="register-link-text">
                                            Sudah punya akun?
                                            <Link to="/login" className="register-link">
                                                Login
                                            </Link>
                                        </span>
                                    </div>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

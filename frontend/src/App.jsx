import { Component } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Link,
} from 'react-router-dom';

// Landing & Authentication
import LandingPage from './pages/Landing';
import LoginPage from './pages/Login';
import RegisterPage from './pages/Register';

// Warga Components
import WargaLayout from './components/WargaLayout';

// Warga Pages
import DashboardWarga from './pages/DashboardWarga';
import ProjectList from './pages/ProjectList';
import ProjectDetail from './pages/ProjectDetail';
import ProjectDocumentation from './pages/ProjectDocumentation';
import CreateReport from './pages/CreateReport';
import MyReports from './pages/MyReports';
import ReportDetail from './pages/ReportDetail';
import WargaProfile from './pages/WargaProfile';

// PUPR Components
import PuprLayout from './components/PuprLayout';

// PUPR Pages
import DashboardPupr from './pages/DashboardPupr';
import PuprProjectList from './pages/PuprProjectList';
import CreateProject from './pages/CreateProject';
import PuprProjectDetail from './pages/PuprProjectDetail';
import PuprReportList from './pages/PuprReportList';
import PuprReportDetail from './pages/PuprReportDetail';
import PuprProfile from './pages/PuprProfile';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Route ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 24, color: '#fff', background: '#111827', minHeight: '100vh' }}>
          <h2>Terjadi Error di Halaman</h2>
          <pre style={{ whiteSpace: 'pre-wrap', color: '#fca5a5' }}>
            {String(this.state.error?.message || this.state.error)}
          </pre>
          <Link to="/login" style={{ color: '#fde047' }}>
            Kembali ke Login
          </Link>
        </div>
      );
    }
    return this.props.children;
  }
}

function normalizeRole(role) {
  return String(role || '').toLowerCase().trim();
}

function getStoredAuth() {
  const token = localStorage.getItem('infraview_token');
  if (!token) return null;

  try {
    const user = JSON.parse(localStorage.getItem('infraview_user') || 'null');
    const role = normalizeRole(user?.role);
    return role ? { token, user: { ...user, role } } : null;
  } catch {
    return null;
  }
}

function RequireRole({ role, children }) {
  const auth = getStoredAuth();
  const expectedRole = normalizeRole(role);

  if (!auth) {
    return <Navigate to="/login" replace />;
  }

  if (auth.user.role !== expectedRole) {
    return (
      <Navigate
        to={auth.user.role === 'pupr' ? '/dashboard/pupr' : '/dashboard/warga'}
        replace
      />
    );
  }

  return children;
}

export default function App() {
  return (
    <Router>
      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            element={
              <RequireRole role="warga">
                <WargaLayout />
              </RequireRole>
            }
          >
            <Route path="/dashboard/warga" element={<DashboardWarga />} />
            <Route path="/proyek" element={<ProjectList />} />
            <Route path="/proyek/:id" element={<ProjectDetail />} />
            <Route path="/proyek/:id/dokumentasi" element={<ProjectDocumentation />} />
            <Route path="/laporan/buat" element={<CreateReport />} />
            <Route path="/laporan" element={<MyReports />} />
            <Route path="/laporan/:id" element={<ReportDetail />} />
            <Route path="/profil" element={<WargaProfile />} />
          </Route>

          <Route
            element={
              <RequireRole role="pupr">
                <PuprLayout />
              </RequireRole>
            }
          >
            <Route path="/dashboard/pupr" element={<DashboardPupr />} />
            <Route path="/pupr/proyek" element={<PuprProjectList />} />
            <Route path="/pupr/proyek/buat" element={<CreateProject />} />
            <Route path="/pupr/proyek/:id" element={<PuprProjectDetail />} />
            <Route path="/pupr/laporan" element={<PuprReportList />} />
            <Route path="/pupr/laporan/:id" element={<PuprReportDetail />} />
            <Route path="/pupr/profil" element={<PuprProfile />} />
          </Route>

          <Route
            path="*"
            element={
              <div style={{ padding: 24, color: '#fff', background: '#111827', minHeight: '100vh' }}>
                <h2>404 - Rute tidak cocok</h2>
                <p>Pathname: {window.location.pathname}</p>
                <Link to="/dashboard/pupr" style={{ color: '#fde047' }}>
                  Coba ke /dashboard/pupr
                </Link>
              </div>
            }
          />
        </Routes>
      </ErrorBoundary>
    </Router>
  );
}
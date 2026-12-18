
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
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


// ========================================
// AUTHENTICATION
// ========================================

function getStoredAuth() {
  const token = localStorage.getItem('infraview_token');

  if (!token) return null;

  try {
    const user = JSON.parse(
      localStorage.getItem('infraview_user') || 'null'
    );

    return user?.role ? { token, user } : null;
  } catch {
    return null;
  }
}


// ========================================
// ROLE PROTECTION
// ========================================

function RequireRole({ role, children }) {
  const auth = getStoredAuth();

  if (!auth) {
    return <Navigate to="/login" replace />;
  }

  if (auth.user.role !== role) {
    return (
      <Navigate
        to={
          auth.user.role === 'pupr'
            ? '/dashboard/pupr'
            : '/dashboard/warga'
        }
        replace
      />
    );
  }

  return children;
}


// ========================================
// MAIN APP
// ========================================

export default function App() {
  return (
    <Router>
      <Routes>

        {/* ==================================
            PUBLIC ROUTES
        ================================== */}

        <Route path="/" element={<LandingPage />} />

        <Route path="/login" element={<LoginPage />} />

        <Route path="/register" element={<RegisterPage />} />


        {/* ==================================
            WARGA ROUTES
        ================================== */}

        <Route
          element={
            <RequireRole role="warga">
              <WargaLayout />
            </RequireRole>
          }
        >

          {/* Dashboard */}
          <Route
            path="/dashboard/warga"
            element={<DashboardWarga />}
          />

          {/* Proyek */}
          <Route
            path="/proyek"
            element={<ProjectList />}
          />

          <Route
            path="/proyek/:id"
            element={<ProjectDetail />}
          />

          <Route
            path="/proyek/:id/dokumentasi"
            element={<ProjectDocumentation />}
          />

          {/* Laporan */}
          <Route
            path="/laporan/buat"
            element={<CreateReport />}
          />

          <Route
            path="/laporan"
            element={<MyReports />}
          />

          <Route
            path="/laporan/:id"
            element={<ReportDetail />}
          />

          {/* Profil */}
          <Route
            path="/profil"
            element={<WargaProfile />}
          />

        </Route>


        {/* ==================================
            PUPR ROUTES
        ================================== */}

        <Route
          element={
            <RequireRole role="pupr">
              <PuprLayout />
            </RequireRole>
          }
        >

          {/* Dashboard */}
          <Route
            path="/dashboard/pupr"
            element={<DashboardPupr />}
          />

          {/* Manajemen Proyek */}
          <Route
            path="/pupr/proyek"
            element={<PuprProjectList />}
          />

          <Route
            path="/pupr/proyek/buat"
            element={<CreateProject />}
          />

          <Route
            path="/pupr/proyek/:id"
            element={<PuprProjectDetail />}
          />

          {/* Manajemen Laporan */}
          <Route
            path="/pupr/laporan"
            element={<PuprReportList />}
          />

          <Route
            path="/pupr/laporan/:id"
            element={<PuprReportDetail />}
          />

          {/* Profil */}
          <Route
            path="/pupr/profil"
            element={<PuprProfile />}
          />

        </Route>


        {/* ==================================
            FALLBACK ROUTE
        ================================== */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </Router>
  );
}

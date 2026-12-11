
import { Routes, Route, Navigate } from 'react-router-dom';
import CityJourney from './pages/CityJourney.jsx';

function App() {
    return (
        <Routes>
            {/* Landing Page */}
            <Route path="/" element={<CityJourney />} />

            {/* Authentication */}
            <Route
                path="/login"
                element={<div>Login Page</div>}
            />
            <Route
                path="/register"
                element={<div>Register Page</div>}
            />

            {/* Dashboard */}
            <Route
                path="/citizen/dashboard"
                element={<div>Citizen Dashboard</div>}
            />
            <Route
                path="/pupr/dashboard"
                element={<div>PUPR Dashboard</div>}
            />

            {/* Unknown URL */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default App;

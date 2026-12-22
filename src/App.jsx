{/* 
    DEVELOPER: Jimmy W. Cabrera Soto (jimmy.cabrera@ambienteyenergia.gob.ec - jwsingenieria@gmail.com)
    CREATE AT: February, 2026.
    UPDATED AT: December, 2026
    VERSIÓN: 2.2.0
*/}

{/* -------------------------------------------------------- REACT */ }
import { useState } from "react";
import { BrowserRouter, Routes, Route } from 'react-router-dom';

{/* -------------------------------------------------------- DATA */ }
import { META } from "./data/dataMeta";

{/* -------------------------------------------------------- CONTEXT */ }
import { useAuth } from "./context/AuthContext";

{/* -------------------------------------------------------- COMPONENTS */ }
import Navbar from './components/Navbar';
import { ToastProvider } from "./components/ToastProvider";
import LeftSidebar from "./components/LeftAside";
import RightSidebar from "./components/RightAside";
import ProtectedRoute from "./components/ProtectedRoute";
import AccesibleRoute from "./components/AccesibleRoute";
import SuperadminRoute from "./components/SuperadminRoute";
import AdminRoute from "./components/AdminRoute";
import PlanetValidationViewer from "./components/PlanetValidationViewer";

{/* -------------------------------------------------------- PAGES */ }
import LandingPage from "./pages/Landing";
import MainDashboard from "./pages/MainDashboard";
import SataDashboard from "./pages/SataDashboard";
import FichasDashboard from "./pages/FichasDashboard";
import FichasMonitoreoDashboard from "./pages/FichasMonitoreoDashboard";
import SeguimientoDashboard from "./pages/SeguimientoDashboard";
import RegistroDashboard from "./pages/RegistroDashboard";
import Login from "./pages/LoginPage";
import Register from "./pages/RegisterPage";
import UnauthorizedWelcome from "./pages/UnauthorizedWelcome";
import AdminAccessRequestsPanel from "./pages/AdminAccessRequestPanel";
import EditProfilePage from "./pages/EditProfilePage";
import ResetPassPage from "./pages/ResetPassPage";
import AdminPlanetCachePanel from "./pages/AdminPlanetCachePanel";
import ReportGeneratorHTML from "./pages/ReportGeneratorHTML";
import FichasMonitoreo from "./pages/FichasMonitoreo";

{/* -------------------------------------------------------- MAIN FUNCTION */ }
function App() {
    const { user } = useAuth();
    const [leftOpen, setLeftOpen] = useState(false);
    const [rightOpen, setRightOpen] = useState(false);

    // Integración mapas
    const [layers, setLayers] = useState([]);

    const [filters, setFilters] = useState({
        anio: [2026], // Cambiar todos a [] para habilitar selección multiple
        mes: [],
        provincia: [],
        delimitacion: [],
        trimestre: []
    });

    const [stats, setStats] = useState({});

    return (
        <BrowserRouter>

            <ToastProvider>

                <div className="h-screen flex flex-col">

                    {/* -------------------------------------------------------- NAVBAR */ }
                    <Navbar
                        user={user}
                        onToggleLeft={() => setLeftOpen(!leftOpen)}
                        onToggleRight={() => setRightOpen(!rightOpen)}
                    />

                    {/* -------------------------------------------------------- BODY */ }
                    <div className="flex flex-1 overflow-hidden relative">

                        {/* -------------------------------------------------------- LEFT SIDEBAR */ }
                        {leftOpen &&
                            <LeftSidebar
                                onAddLayer={(layer) => {
                                    setLayers((prev) => [...prev, layer]);
                                }}
                                filters={filters}
                                setFilters={setFilters}
                            />
                        }

                        {/* -------------------------------------------------------- MAIN */ }
                        <main className="flex-1 overflow-y-auto bg-[var(--color-bg)]">

                            <Routes>

                                {/* -------------------------------------------------------- LANDING PAGE */ }
                                <Route
                                    path="/"
                                    element={
                                        <LandingPage
                                            externalLayers={layers}
                                            filters={filters}
                                            onStats={(statistics => {
                                                if (statistics) return setStats(statistics);
                                            })}
                                        />
                                    }
                                />

                                {/* -------------------------------------------------------- LOGIN */ }
                                <Route
                                    path="/login"
                                    element={<Login />}
                                />
                                
                                {/* -------------------------------------------------------- REGISTER */ }
                                <Route
                                    path="/register"
                                    element={<Register />}
                                />

                                {/* -------------------------------------------------------- WELCOME */ }
                                <Route
                                    path="/welcome"
                                    element={
                                        <ProtectedRoute>
                                            <UnauthorizedWelcome />
                                        </ProtectedRoute>
                                    }
                                />

                                {/* -------------------------------------------------------- PROFILE */ }
                                <Route
                                    path="/profile"
                                    element={
                                        <ProtectedRoute>
                                            <EditProfilePage userId={user?.id} currentUserRole={user?.role}/>
                                        </ProtectedRoute>
                                    }
                                />

                                {/* -------------------------------------------------------- RESET PASS */ }
                                <Route
                                    path="/reset-pass"
                                    element={
                                        <ProtectedRoute>
                                            <ResetPassPage userId={user?.id} currentUserRole={user?.role}/>
                                        </ProtectedRoute>
                                    }
                                />

                                {/* -------------------------------------------------------- ACCESS PANEL */ }
                                <Route
                                    path="/access-panel"
                                    element={
                                        <ProtectedRoute>
                                            <SuperadminRoute>
                                                <AdminAccessRequestsPanel />
                                            </SuperadminRoute>
                                        </ProtectedRoute>
                                    }
                                />

                                {/* -------------------------------------------------------- CACHE PLANET */ }
                                <Route
                                    path="/cache-panel"
                                    element={
                                        <ProtectedRoute>
                                            <SuperadminRoute>
                                                <AdminPlanetCachePanel/>
                                            </SuperadminRoute>
                                        </ProtectedRoute>
                                    }
                                />

                                {/* -------------------------------------------------------- PLANET VALIDATION VIEWER */ }
                                <Route
                                    path="/planet-validation-viewer"
                                    element={
                                        <ProtectedRoute>
                                            <AdminRoute>
                                                <PlanetValidationViewer/>
                                            </AdminRoute>
                                        </ProtectedRoute>
                                    }
                                />

                                {/* -------------------------------------------------------- SATA DASHBOARD */ }
                                <Route
                                    path="/sata"
                                    element={
                                        <ProtectedRoute>
                                            <AccesibleRoute>
                                                <SataDashboard
                                                    externalLayers={layers}
                                                    filters={filters}
                                                    onStats={(statistics => {
                                                        if (statistics) return setStats(statistics);
                                                    })}
                                                />
                                            </AccesibleRoute>
                                        </ProtectedRoute>
                                    }
                                />

                                {/* -------------------------------------------------------- OLD DASHBOARD */ }
                                <Route
                                    path="/dashboard"
                                    element={
                                        <ProtectedRoute>
                                            <AccesibleRoute>
                                                <MainDashboard
                                                    externalLayers={layers}
                                                    filters={filters}
                                                    onStats={(statistics => {
                                                        if (statistics) return setStats(statistics);
                                                    })}
                                                />
                                            </AccesibleRoute>
                                        </ProtectedRoute>
                                    }
                                />

                                {/* -------------------------------------------------------- OLD REGISTRY */ }
                                <Route
                                    path="/registro"
                                    element={
                                        <ProtectedRoute>
                                            <AccesibleRoute>
                                                <RegistroDashboard
                                                    externalLayers={layers}
                                                    filters={filters}
                                                    onStats={(statistics => {
                                                        if (statistics) return setStats(statistics);
                                                    })}
                                                />
                                            </AccesibleRoute>

                                        </ProtectedRoute>
                                    }
                                />

                                {/* -------------------------------------------------------- REPORT GENERATOR */ }
                                <Route
                                    path="/report"
                                    element={
                                        <ProtectedRoute>
                                            <AccesibleRoute>
                                                <ReportGeneratorHTML
                                                    externalLayers={layers}
                                                    filters={filters}
                                                    onStats={(statistics => {
                                                        if (statistics) return setStats(statistics);
                                                    })}
                                                />
                                            </AccesibleRoute>
                                        </ProtectedRoute>
                                    }
                                />

                                {/* -------------------------------------------------------- FICHAS */ }
                                <Route
                                    path="/fichas"
                                    element={
                                        <ProtectedRoute>
                                            <AccesibleRoute>
                                                <FichasMonitoreoDashboard
                                                    externalLayers={layers}
                                                    filters={filters}
                                                    onStats={(statistics => {
                                                        if (statistics) return setStats(statistics);
                                                    })}
                                                />
                                            </AccesibleRoute>
                                        </ProtectedRoute>
                                    }
                                />

                                {/* -------------------------------------------------------- FICHAS */ }
                                <Route
                                    path="/fichas-dashboard"
                                    element={
                                        <ProtectedRoute>
                                            <AccesibleRoute>
                                                <FichasDashboard
                                                    externalLayers={layers}
                                                    filters={filters}
                                                    onStats={(statistics => {
                                                        if (statistics) return setStats(statistics);
                                                    })}
                                                />
                                            </AccesibleRoute>
                                        </ProtectedRoute>
                                    }
                                />

                                {/* -------------------------------------------------------- FICHAS MONITOREO */ }
                                <Route
                                    path="/fichas-monitoreo"
                                    element={
                                        <ProtectedRoute>
                                            <AccesibleRoute>
                                                <FichasMonitoreo
                                                    externalLayers={layers}
                                                    filters={filters}
                                                    onStats={(statistics => {
                                                        if (statistics) return setStats(statistics);
                                                    })}
                                                />
                                            </AccesibleRoute>
                                        </ProtectedRoute>
                                    }
                                />

                                {/* -------------------------------------------------------- SEGUIMIENTO */ }
                                <Route
                                    path="/seguimiento"
                                    element={
                                        <ProtectedRoute>
                                            <SuperadminRoute>
                                                <SeguimientoDashboard
                                                    externalLayers={layers}
                                                    filters={filters}
                                                    onStats={(statistics => {
                                                        if (statistics) return setStats(statistics);
                                                    })}
                                                />
                                            </SuperadminRoute>
                                        </ProtectedRoute>
                                    }
                                />

                            </Routes>

                        </main>

                        {/* -------------------------------------------------------- RIGHT SIDEBAR */ }
                        {<RightSidebar rightOpen={rightOpen} data={stats} />}

                    </div>

                    {/* -------------------------------------------------------- FOOTER */ }
                    {/*<footer className="h-10 flex items-center justify-center text-xs text-white bg-red-500">
                        {META.copyright}
                    </footer>*/}

                </div>

            </ToastProvider>

        </BrowserRouter>
    );
}

export default App;

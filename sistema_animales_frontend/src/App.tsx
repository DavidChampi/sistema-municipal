import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './auth/ProtectedRoute';
import RoleRedirect from './auth/RoleRedirect';
import AutoLogout from './shared/components/AutoLogout';
import escudoColor from './assets/ESCUDO COLOR.png';

// Layouts (loaded eagerly — they wrap everything)
import AdminLayout from './layouts/AdminLayout';
import CitizenLayout from './layouts/CitizenLayout';
import PublicLayout from './layouts/PublicLayout';
import PortalLayout from './layouts/PortalLayout';
import BackupsPage from './pages/admin/BackupsPage';
import CitizenProfile from './pages/citizen/Profile';

// ── Lazy-loaded pages (PERF-04: code splitting) ────────────────────────
const Login            = lazy(() => import('./pages/auth/Login'));
const AdminLogin       = lazy(() => import('./pages/auth/AdminLogin'));
const Register         = lazy(() => import('./pages/auth/Register'));
const ForgotPassword   = lazy(() => import('./pages/auth/ForgotPassword'));
const Dashboard        = lazy(() => import('./pages/dashboard/Dashboard'));
const UserList         = lazy(() => import('./features/users/UserList'));
const AnimalForm       = lazy(() => import('./features/animals/AnimalForm'));
const AnimalDetail     = lazy(() => import('./features/animals/AnimalDetail'));
const AnimalList       = lazy(() => import('./features/animals/AnimalList'));
const CampaignList     = lazy(() => import('./features/campaigns/CampaignList'));
const AdoptionList     = lazy(() => import('./features/adoptions/AdoptionList'));
const StrayAnimalList  = lazy(() => import('./features/strayAnimals/StrayAnimalList'));
const PostList         = lazy(() => import('./features/posts/PostList'));
const NotificationList = lazy(() => import('./features/notifications/NotificationList'));
const ReportsDashboard = lazy(() => import('./features/reports/ReportsDashboard'));
const HealthDashboard  = lazy(() => import('./features/health/HealthDashboard'));
const Unauthorized     = lazy(() => import('./pages/errors/Unauthorized'));
const CatalogDashboard = lazy(() => import('./features/catalogs/CatalogDashboard'));
const LandingPage      = lazy(() => import('./pages/public/LandingPage'));
const PublicCampaigns  = lazy(() => import('./pages/public/PublicCampaigns'));
const PublicLost       = lazy(() => import('./pages/public/PublicLost'));
const PublicAdoptions  = lazy(() => import('./pages/public/PublicAdoptions'));
const PublicStray      = lazy(() => import('./pages/public/PublicStray'));

const ADMIN_ROLES = ['ADMIN', 'COORDINATOR', 'VETERINARIAN', 'INSPECTOR'];

function RouteFallback() {
  return (
    <div className="siracom-module-loader" style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      height: '100%', minHeight: 200, flexDirection: 'column', gap: 12,
    }}>
      <div className="siracom-module-loader__badge">
        <img
          src={escudoColor}
          alt="Municipalidad de San Jeronimo"
          className="siracom-module-loader__logo"
        />
      </div>
      <p style={{ color: 'var(--text-secondary, #94a3b8)', fontSize: '0.85rem' }}>Cargando modulo...</p>
    </div>
  );
}

function InitialLoader() {
  return (
    <div className="siracom-initial-loader">
      <div className="siracom-initial-loader__halo" />
      <img
        src={escudoColor}
        alt="Municipalidad de San Jeronimo"
        className="siracom-initial-loader__logo"
      />
      <div className="siracom-initial-loader__text">
        <span>SIRACOM</span>
        <small>Cargando sistema municipal</small>
      </div>
    </div>
  );
}

function App() {
  const [showInitialLoader, setShowInitialLoader] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowInitialLoader(false);
    }, 1100);

    return () => window.clearTimeout(timer);
  }, []);

  if (showInitialLoader) {
    return <InitialLoader />;
  }

  return (
    <AuthProvider>
      <AutoLogout />
      <Router>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            {/* ═══ Public Portal Routes ═══ */}
            <Route element={<PortalLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/campanas" element={<PublicCampaigns />} />
              <Route path="/perdidos" element={<PublicLost />} />
              <Route path="/adopcion" element={<PublicAdoptions />} />
            </Route>

            {/* ═══ Auth Routes (Clean layout) ═══ */}
            <Route element={<PublicLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
            </Route>

            {/* ═══ Admin Routes ═══ */}
            <Route element={<ProtectedRoute allowedRoles={ADMIN_ROLES} redirectTo="/admin/login" />}>
              <Route element={<AdminLayout />}>
                <Route path="/admin/dashboard" element={<Dashboard />} />
                
                <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'COORDINATOR', 'INSPECTOR', 'VETERINARIAN']} />}>
                  <Route path="/admin/users" element={<UserList />} />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'COORDINATOR']} />}>
                  <Route path="/admin/catalogs" element={<CatalogDashboard />} />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'VETERINARIAN', 'INSPECTOR', 'COORDINATOR']} />}>
                  <Route path="/admin/animals">
                    <Route index element={<AnimalList />} />
                    <Route path="new" element={<AnimalForm />} />
                    <Route path=":id" element={<AnimalDetail />} />
                    <Route path=":id/edit" element={<AnimalForm />} />
                  </Route>
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'VETERINARIAN', 'COORDINATOR']} />}>
                  <Route path="/admin/health" element={<HealthDashboard />} />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'COORDINATOR']} />}>
                  <Route path="/admin/adoptions" element={<AdoptionList />} />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'COORDINATOR', 'VETERINARIAN']} />}>
                  <Route path="/admin/campaigns" element={<CampaignList />} />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'COORDINATOR', 'INSPECTOR']} />}>
                  <Route path="/admin/stray" element={<StrayAnimalList />} />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'COORDINATOR', 'VETERINARIAN']} />}>
                  <Route path="/admin/reports" element={<ReportsDashboard />} />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'COORDINATOR']} />}>
                  <Route path="/admin/notifications" element={<NotificationList />} />
                  <Route path="/admin/posts" element={<PostList />} />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                  <Route path="/admin/backups" element={<BackupsPage />} />
                </Route>
              </Route>
            </Route>

            {/* ═══ Citizen Routes (all authenticated users) ═══ */}
            <Route element={<ProtectedRoute />}>
              <Route element={<CitizenLayout />}>
                <Route path="/app/dashboard" element={<Navigate to="/app/posts" replace />} />
                <Route path="/app/animals">
                  <Route index element={<AnimalList />} />
                  <Route path="new" element={<AnimalForm />} />
                  <Route path=":id" element={<AnimalDetail />} />
                  <Route path=":id/edit" element={<AnimalForm />} />
                </Route>
                <Route path="/app/adoptions" element={<AdoptionList />} />
                <Route path="/app/campaigns" element={<CampaignList />} />
                <Route path="/app/stray" element={<StrayAnimalList />} />
                <Route path="/app/posts" element={<PostList />} />
                <Route path="/app/notifications" element={<NotificationList />} />
                <Route path="/app/profile" element={<CitizenProfile />} />
              </Route>
            </Route>

            {/* ═══ Error pages ═══ */}
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* ═══ Catch-all ═══ */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  );
}

export default App;

import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout.jsx";
import { LoginPage } from "./pages/Login.jsx";
import { DashboardPage } from "./pages/Dashboard.jsx";
import { LeaderboardPage } from "./pages/Leaderboard.jsx";
import { AdminPage } from "./pages/Admin.jsx";
import { BossPage } from "./pages/Boss.jsx";
import { useAuth } from "./state/auth.jsx";

function roleHome(role) {
  if (role === "USER") return "/dashboard";
  if (role === "ADMIN") return "/admin";
  if (role === "SUPER_USER") return "/leaderboard";
  if (role === "BOSS") return "/boss";
  return "/login";
}

function RequireAuth({ children }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireRole({ allow, children }) {
  const { team } = useAuth();
  if (!team) return <Navigate to="/login" replace />;
  if (!allow.includes(team.role))
    return <Navigate to={roleHome(team.role)} replace />;
  return <>{children}</>;
}

function AuthedHomeRedirect() {
  const { team } = useAuth();
  if (!team) return <Navigate to="/login" replace />;
  return <Navigate to={roleHome(team.role)} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/"
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route index element={<AuthedHomeRedirect />} />

        <Route
          path="dashboard"
          element={
            <RequireRole allow={["USER"]}>
              <DashboardPage />
            </RequireRole>
          }
        />

        <Route
          path="leaderboard"
          element={
            <RequireRole allow={["SUPER_USER"]}>
              <LeaderboardPage />
            </RequireRole>
          }
        />

        <Route
          path="admin"
          element={
            <RequireRole allow={["ADMIN"]}>
              <AdminPage />
            </RequireRole>
          }
        />

        <Route
          path="boss"
          element={
            <RequireRole allow={["BOSS"]}>
              <BossPage />
            </RequireRole>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

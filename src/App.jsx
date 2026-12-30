
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";

import Sidebar from "./components/Sidebar";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Areas from "./pages/Areas";
import AreaShops from "./pages/AreaShops";
import ShopDashboard from "./pages/ShopDashboard";
import Documents from "./pages/Documents";
import Search from "./pages/Search";

import "./index.css";

function ProtectedRoute() {
  const { unlocked, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading">
        Checking device security...
      </div>
    );
  }

  if (!unlocked) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function MainLayout() {
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<MainLayout />}>
              
                <Route path="/" element={<Dashboard />} />
                <Route path="/areas" element={<Areas />} />
                <Route path="/areas/:areaId/shops" element={<AreaShops />} />
                <Route path="/area/:shopId" element={<ShopDashboard />} />
                <Route path="/documents" element={<Documents />} />
                <Route path="/search" element={<Search />} />
                
              </Route>
            </Route>

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Public pages
import HomePage       from './pages/public/HomePage';
import RegisterPage   from './pages/public/RegisterPage';
import VerifyPage     from './pages/public/VerifyPage';

// Trader pages
import TraderLogin    from './pages/trader/TraderLogin';
import TraderDashboard from './pages/trader/TraderDashboard';

// Admin pages
import AdminLogin     from './pages/admin/AdminLogin';
import AdminLayout    from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminTraders   from './pages/admin/AdminTraders';
import AdminTraderDetail from './pages/admin/AdminTraderDetail';
import AdminLoans     from './pages/admin/AdminLoans';
import AdminCollection from './pages/admin/AdminCollection';

function ProtectedAdmin({ children }) {
  const { admin, loading } = useAuth();
  if (loading) return null;
  return admin ? children : <Navigate to="/admin/login" replace />;
}

function ProtectedTrader({ children }) {
  const { trader, loading } = useAuth();
  if (loading) return null;
  return trader ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/"           element={<HomePage />} />
      <Route path="/register"   element={<RegisterPage />} />
      <Route path="/verify"     element={<VerifyPage />} />
      <Route path="/login"      element={<TraderLogin />} />

      {/* Trader portal */}
      <Route path="/my-account" element={<ProtectedTrader><TraderDashboard /></ProtectedTrader>} />

      {/* Admin portal */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<ProtectedAdmin><AdminLayout /></ProtectedAdmin>}>
        <Route index element={<AdminDashboard />} />
        <Route path="traders" element={<AdminTraders />} />
        <Route path="traders/:id" element={<AdminTraderDetail />} />
        <Route path="loans" element={<AdminLoans />} />
        <Route path="collection" element={<AdminCollection />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-center"
          toastOptions={{
            style: { fontFamily:'DM Sans,sans-serif', fontSize:'0.88rem' },
            success: { style: { background:'#1A7A4A', color:'#fff' } },
            error:   { style: { background:'#C0392B', color:'#fff' } },
          }}
        />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Unauthorized from './pages/Unauthorized';
import AdminPanel from './pages/AdminPanel';
import Settings from './pages/Settings';
import ProtectedRoute from './components/ProtectedRoute';
import NotFound from './pages/NotFound';

import ReportsLayout from './pages/reports/ReportsLayout';
import SalesReport from './pages/reports/SalesReport';
import AnalyticsReport from './pages/reports/AnalyticsReport';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="reports" element={<ProtectedRoute allowedRoles={['admin', 'super-admin']}><ReportsLayout /></ProtectedRoute>}>
          <Route index element={<SalesReport />} />
          <Route path="sales" element={<SalesReport />} />
          <Route path="analytics" element={<AnalyticsReport />} />
        </Route>
        <Route path="admin" element={<ProtectedRoute allowedRoles={['admin', 'super-admin']}><AdminPanel /></ProtectedRoute>} />
        <Route path="settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="unauthorized" element={<Unauthorized />} />
        <Route path="*" element={<NotFound />} />
      </Route>

    </Routes>
  );
}

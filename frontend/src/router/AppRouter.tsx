import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from '@/router/ProtectedRoute';
import AdminRoute from '@/router/AdminRoute';

import HomePage from '@/pages/HomePage';
import BookDetailPage from '@/pages/BookDetailPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import NotFoundPage from '@/pages/NotFoundPage';
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
import AdminBooksPage from '@/pages/admin/AdminBooksPage';
import AdminInsightsPage from '@/pages/admin/AdminInsightsPage';

const AppRouter = () => (
  <BrowserRouter>
    <Routes>
      {/* Public */}
      <Route path="/" element={<HomePage />} />
      <Route path="/books/:id" element={<BookDetailPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Admin only */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/books" element={<AdminBooksPage />} />
        <Route path="/admin/insights" element={<AdminInsightsPage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </BrowserRouter>
);

export default AppRouter;

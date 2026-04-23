import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TodoPage from './pages/TodoPage';
import BlogPage from './pages/BlogPage';
import BlogPostPage from './pages/BlogPostPage';
import FeedPage from './pages/FeedPage';
import ProfilePage from './pages/ProfilePage';
import './index.css';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Navigate to="/feed" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Exp 3.3.1 — Todos (protected) */}
            <Route path="/todos" element={<ProtectedRoute><TodoPage /></ProtectedRoute>} />

            {/* Exp 3.3.2 — Blog */}
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/new" element={<ProtectedRoute><BlogPostPage /></ProtectedRoute>} />
            <Route path="/blog/:id" element={<BlogPostPage />} />
            <Route path="/blog/:id/edit" element={<ProtectedRoute><BlogPostPage /></ProtectedRoute>} />

            {/* Exp 3.3.3 — Social Feed */}
            <Route path="/feed" element={<FeedPage />} />
            <Route path="/feed/:id" element={<FeedPage />} />

            {/* Profile */}
            <Route path="/profile/:id" element={<ProfilePage />} />

            <Route path="*" element={<Navigate to="/feed" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}

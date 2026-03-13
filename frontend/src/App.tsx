import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import AppLayout from './components/AppLayout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import IngredientsPage from './pages/IngredientsPage';
import RecommendPage from './pages/RecommendPage';
import PreferencesPage from './pages/PreferencesPage';
import ShoppingPage from './pages/ShoppingPage';
import HistoryPage from './pages/HistoryPage';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore(s => s.token);
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <AppLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<HomePage />} />
        <Route path="ingredients" element={<IngredientsPage />} />
        <Route path="recommend" element={<RecommendPage />} />
        <Route path="preferences" element={<PreferencesPage />} />
        <Route path="shopping" element={<ShoppingPage />} />
        <Route path="history" element={<HistoryPage />} />
      </Route>
    </Routes>
  );
}

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="container py-5 text-center"><div className="spinner-border text-warning"></div></div>;
  return user ? children : <Navigate to="/login" replace />;
};

export default ProtectedRoute;

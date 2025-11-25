// components/ProtectedRoute/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useContext(AuthContext);

  // While auth state is loading, render nothing (or a spinner if desired)
  if (loading) return null;

  // If user is not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // After authentication, ensure a class is selected (use sessionStorage)
  const selectedClass = sessionStorage.getItem('selectedClass');
  if (!selectedClass) {
    return <Navigate to="/select-class" replace />;
  }

  return children;
};

export default ProtectedRoute;

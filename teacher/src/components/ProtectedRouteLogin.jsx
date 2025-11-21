// components/ProtectedRoute/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';

const ProtectedRouteLogin = ({ children }) => {
  const selectedClass = localStorage.getItem('selectedClass');

  if (!selectedClass) {
    return <Navigate to="/select-class" replace />;
  }

  return children;
};

export default ProtectedRouteLogin;

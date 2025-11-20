// components/ProtectedRoute/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const selectedClass = localStorage.getItem('selectedClass');

  if (!selectedClass) {
    return <Navigate to="/select-class" replace />;
  }

  return children;
};

export default ProtectedRoute;

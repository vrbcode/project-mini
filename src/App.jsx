import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/Dashboard/StudentDashboard';
import FacultyDashboard from './pages/Dashboard/FacultyDashboard';
import AdminDashboard from './pages/Dashboard/AdminDashboard';
import StudentAttendance from './pages/Attendance/StudentAttendance';
import FacultyAttendance from './pages/Attendance/FacultyAttendance';
import StudentMarks from './pages/Marks/StudentMarks';
import FacultyMarks from './pages/Marks/FacultyMarks';
import RiskAssessment from './pages/Predictions/RiskAssessment';
import PerformancePrediction from './pages/Predictions/PerformancePrediction';
import FacultyPredictions from './pages/Predictions/FacultyPredictions';
import AdminAnalytics from './pages/Predictions/AdminAnalytics';
import Profile from './pages/Profile/Profile';
import Layout from './components/Layout/Layout';

const FullScreenLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
  </div>
);

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <FullScreenLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const DashboardRouter = () => {
  const { user } = useAuth();

  if (user?.role === 'student') return <StudentDashboard />;
  if (user?.role === 'faculty') return <FacultyDashboard />;
  if (user?.role === 'admin') return <AdminDashboard />;
  return <Navigate to="/login" replace />;
};

const AttendanceRouter = () => {
  const { user } = useAuth();
  if (user?.role === 'student') return <StudentAttendance />;
  if (user?.role === 'faculty') return <FacultyAttendance />;
  return <Navigate to="/dashboard" replace />;
};

const MarksRouter = () => {
  const { user } = useAuth();
  if (user?.role === 'student') return <StudentMarks />;
  if (user?.role === 'faculty') return <FacultyMarks />;
  return <Navigate to="/dashboard" replace />;
};

const PredictionsRouter = () => {
  const { user } = useAuth();
  if (user?.role === 'student') return <PerformancePrediction />;
  if (user?.role === 'faculty') return <FacultyPredictions />;
  if (user?.role === 'admin') return <AdminAnalytics />;
  return <Navigate to="/dashboard" replace />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<ProtectedRoute><Navigate to="/dashboard" replace /></ProtectedRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><Layout><DashboardRouter /></Layout></ProtectedRoute>} />
      <Route path="/attendance" element={<ProtectedRoute allowedRoles={['student', 'faculty']}><Layout><AttendanceRouter /></Layout></ProtectedRoute>} />
      <Route path="/marks" element={<ProtectedRoute allowedRoles={['student', 'faculty']}><Layout><MarksRouter /></Layout></ProtectedRoute>} />
      <Route path="/risk-assessment" element={<ProtectedRoute allowedRoles={['student']}><Layout><RiskAssessment /></Layout></ProtectedRoute>} />
      <Route path="/predictions" element={<ProtectedRoute allowedRoles={['student', 'faculty', 'admin']}><Layout><PredictionsRouter /></Layout></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router
      future={{ 
          v7_startTransition: true, 
          v7_relativeSplatPath: true 
        }}
      >
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;

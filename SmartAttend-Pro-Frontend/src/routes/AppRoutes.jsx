import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import ProtectedRoute, { PublicRoute } from './ProtectedRoute';
import DashboardLayout from '../components/layout/DashboardLayout';

import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';

import LecturerDashboard from '../pages/lecturer/Dashboard';
import Courses from '../pages/lecturer/Courses';
import CreateCourse from '../pages/lecturer/CreateCourse';
import Sessions from '../pages/lecturer/Sessions';
import StartSession from '../pages/lecturer/StartSession';
import QrAttendance from '../pages/lecturer/QrAttendance';
import Analytics from '../pages/lecturer/Analytics';
import FraudLogs from '../pages/lecturer/FraudLogs';

import StudentDashboard from '../pages/student/StudentDashboard';
import ScanAttendance from '../pages/student/ScanAttendance';
import AttendanceHistory from '../pages/student/AttendanceHistory';
import StudentCourses from '../pages/student/StudentCourses';

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          <Route element={<ProtectedRoute role="lecturer" />}>
            <Route element={<DashboardLayout />}>
              <Route path="/lecturer" element={<LecturerDashboard />} />
              <Route path="/lecturer/courses" element={<Courses />} />
              <Route path="/lecturer/courses/create" element={<CreateCourse />} />
              <Route path="/lecturer/sessions" element={<Sessions />} />
              <Route path="/lecturer/sessions/start" element={<StartSession />} />
              <Route path="/lecturer/sessions/:id/qr" element={<QrAttendance />} />
              <Route path="/lecturer/analytics" element={<Analytics />} />
              <Route path="/lecturer/fraud" element={<FraudLogs />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute role="student" />}>
            <Route element={<DashboardLayout />}>
              <Route path="/student" element={<StudentDashboard />} />
              <Route path="/student/scan" element={<ScanAttendance />} />
              <Route path="/student/history" element={<AttendanceHistory />} />
              <Route path="/student/courses" element={<StudentCourses />} />
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

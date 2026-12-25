import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from './components/ui/sonner';
import { AuthProvider, useAuth } from './context/AuthContext';


// Pages
import HomePage from './pages/HomePage';
import CoursesPage from './pages/CoursesPage';
import CourseDetailPage from './pages/CourseDetailPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import DataDeletion from './pages/DataDeletion';
import LoginPage from './pages/LoginPage';
import EnrollmentOfferPage from './pages/EnrollmentOfferPage';
import RegisterPage from './pages/RegisterPage';
import PaymentPage from './pages/PaymentPage';
import PaymentCallback from './pages/PaymentCallback';
import TestimonialPage from "./pages/TestimonialPage";
import ProfilePage from "./pages/ProfilePage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import CertificateVerificationPage from "./pages/CertificateVerificationPage";
import AlumniPage from "./pages/AlumniPage";
import AlumniProfileForm from "./components/AlumniProfileForm";
import AlumniDirectoryPage from "./pages/AlumniDirectoryPage";



// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentCourses from './pages/student/StudentCourses';
import StudentPayments from './pages/student/StudentPayments';
import CoursePlayer from './pages/student/CoursePlayer';
import LiveClassRoomPage from "./pages/student/LiveClassRoomPage";
import StudentLiveClasses from "./pages/student/LiveClassRoomPage";
import QuizPage from "./pages/student/QuizPage";
import AlumniProtectedRoute from "./components/AlumniProtectedRoute";
import AlumniDashboard from "./pages/student/AlumniDashboard";

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCourses from './pages/admin/AdminCourses';
import AdminLessons from './pages/admin/AdminLessons';
import AdminPayments from './pages/admin/AdminPayments';
import AdminStudents from './pages/admin/AdminStudents';
import AdminMessages from './pages/admin/AdminMessages';
import AdminSettings from './pages/admin/AdminSettings';
import AdminTestimonial from "./pages/admin/AdminTestimonial";
import AdminAnalytics from './pages/admin/AdminAnalytics';
import CreateUser from "./pages/admin/CreateUser";
import AdminQuiz from './pages/admin/AdminQuiz';
import AdminLiveClasses from './pages/admin/AdminLiveClasses';
import AdminAlumni from "./pages/admin/AdminAlumni";
import AdminAlumniManagement from './pages/admin/AdminAlumniManagement';


import AdminInstructors from "./pages/admin/AdminInstructors";
import OutlineWorkspace from "./pages/instructor/OutlineWorkspace";
import {InstructorDashboard, InstructorCourses, DraftList, DraftEditor} from "./pages/instructor/InstructorStudio";

// Protected Route Component
const ProtectedRoute = ({ children, adminOnly = false, instructorOnly = false }) => {
  const { isAuthenticated, isAdmin, isInstructor, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  if (instructorOnly && !isInstructor && !isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
};

// Student Route - redirects admins to admin dashboard
const StudentRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, isInstructor, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  if (isInstructor) return <Navigate to="/instructor" replace />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
    
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/offers/:offerId" element={<EnrollmentOfferPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />}/>
      <Route path="/courses" element={<CoursesPage />} />
      <Route path="/courses/:id" element={<CourseDetailPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/terms-of-service" element={<TermsOfService />} />
      <Route path="/data-deletion" element={<DataDeletion />} />
      <Route path="/testimonials" element={<TestimonialPage />} />
      <Route path="/verify/:certificateId" element={<CertificateVerificationPage />} />
      <Route path="/verify" element={<CertificateVerificationPage />} />
      <Route path="/alumni/directory" element={<AlumniDirectoryPage />}/>

      {/* Paystack Payment Callback */}

      <Route
        path="/payment/callback"
        element={<PaymentCallback />}
      />
      
      {/* Payment Page - requires authentication */}
      
      <Route
        path="/payment/:courseId"
        element={
          <ProtectedRoute>
            <PaymentPage />
          </ProtectedRoute>
        }
      />

      {/* Student Routes */}
      <Route path="/dashboard" element={<StudentRoute><StudentDashboard /></StudentRoute>} />
      <Route path="/dashboard/courses" element={<StudentRoute><StudentCourses /></StudentRoute>} />
      <Route path="/dashboard/payments" element={<StudentRoute><StudentPayments /></StudentRoute>} />
      <Route path="/dashboard/learn/:courseId" element={<StudentRoute><CoursePlayer /></StudentRoute>} />
      <Route path="/dashboard/live/:classId" element={<LiveClassRoomPage />} />
      <Route path="/student/live-classes" element={<StudentLiveClasses />} />
      <Route path="/live-class/:classId" element={<LiveClassRoomPage />} />
      <Route path="/dashboard/quiz/:quizId" element={<QuizPage />} />
        
      <Route element={<AlumniProtectedRoute />}>
        <Route path="/alumni/dashboard" element={<AlumniDashboard />}/>
      </Route>

      {/* Instructor Routes */}
      <Route path="/instructor" element={<ProtectedRoute instructorOnly><InstructorDashboard /></ProtectedRoute>} />
      <Route path="/instructor/courses" element={<ProtectedRoute instructorOnly><InstructorCourses /></ProtectedRoute>} />
      <Route path="/instructor/studio" element={<ProtectedRoute instructorOnly><DraftList /></ProtectedRoute>} />
      <Route path="/instructor/studio/new" element={<ProtectedRoute instructorOnly><DraftEditor /></ProtectedRoute>} />
      <Route path="/instructor/studio/:id/outline" element={<ProtectedRoute instructorOnly><OutlineWorkspace /></ProtectedRoute>} />
      <Route path="/instructor/studio/:id" element={<ProtectedRoute instructorOnly><DraftEditor /></ProtectedRoute>} />
      <Route path="/admin/instructors" element={<ProtectedRoute adminOnly><AdminInstructors /></ProtectedRoute>} />
      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/courses" element={<ProtectedRoute adminOnly><AdminCourses /></ProtectedRoute>} />
      <Route path="/admin/courses/:courseId/lessons" element={<ProtectedRoute adminOnly><AdminLessons /></ProtectedRoute>} />
      <Route path="/admin/payments" element={<ProtectedRoute adminOnly><AdminPayments /></ProtectedRoute>} />
      <Route path="/admin/students" element={<ProtectedRoute adminOnly><AdminStudents /></ProtectedRoute>} />
      <Route path="/admin/messages" element={<ProtectedRoute adminOnly><AdminMessages /></ProtectedRoute>} />
      <Route path="/admin/settings" element={<ProtectedRoute adminOnly><AdminSettings /></ProtectedRoute>} />
      <Route path="/admin/testimonials" element={<ProtectedRoute adminOnly> <AdminTestimonial /></ProtectedRoute>} />
      <Route path="/admin/analytics" element={<ProtectedRoute adminOnly> <AdminAnalytics /></ProtectedRoute>} />
      <Route path="/admin/create-user" element={<ProtectedRoute adminOnly><CreateUser /> </ProtectedRoute>}/>
      <Route path="/admin/quiz" element={<ProtectedRoute adminOnly> <AdminQuiz /></ProtectedRoute>}/>
      <Route path="/admin/live-classes" element={<ProtectedRoute adminOnly> <AdminLiveClasses /></ProtectedRoute>}/>
      <Route path='/admin/alumni/manage' element={<AdminAlumniManagement />} />
      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" richColors />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

// frontend/src/App.jsx

import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { Button } from 'react-bootstrap'; 

// Authentication/Public Pages
import SignUp from './pages/SignUp';
import Login from './pages/Login';
import LandingPage from './pages/LandingPage';
import ForgotPassword from './pages/ForgotPassword'; 
import ResetPassword from './pages/ResetPassword'; 

// Core Application Structure & Auth
import MainLayout from './components/MainLayout'; // Wraps core protected pages
import useAuth from './useAuth'; 

// Onboarding Steps (All Functional)
import OnboardingLayout from './components/OnboardingLayout'; 
import ProfileSetup from './pages/ProfileSetup'; 
import LearningStyleAssessment from './pages/LearningStyleAssessment'; 
import InterestSelection from './pages/InterestSelection'; 

// Core Application Pages 
import Dashboard from './pages/Dashboard'; 
import LearningPaths from './pages/LearningPaths';
import CourseCatalog from './pages/CourseCatalog'; 
import CourseDetails from './pages/CourseDetails'; 
import ProfileSettings from './pages/ProfileSettings'; 
import AnalyticsDashboard from './pages/AnalyticsDashboard'; 
import ProgressTracking from './pages/ProgressTracking'; 
import GoalsMilestones from './pages/GoalsMilestones'; // <-- FINAL FEATURE IMPORT
import Community from './pages/Community'; // <-- FINAL FEATURE IMPORT
import Notifications from './pages/Notifications';
import PathDetails from './pages/PathDetails';

// --- CORE APPLICATION COMPONENTS ---

// Functional Component: Onboarding Welcome Screen (Step 1)
const OnboardingWelcome = () => {
    const navigate = useNavigate();
    const { logout } = useAuth();
    
    const handleContinue = () => navigate('/onboarding/profile');
    const handleLogout = () => logout();

    return (
        <OnboardingLayout 
            stepIndex={0} 
            onNext={handleContinue}
            onPrevious={handleLogout} 
        >
            <h2 className="fw-bold mb-4" style={{ color: '#333' }}>
                Welcome to Your Personalized Learning Path!
            </h2>
            <div className="mb-4">
                <p className="lead text-muted">
                    Before we generate your AI-optimized curriculum, we need to understand a few things about you. This process takes less than 5 minutes.
                </p>
                <p className="mt-4 fw-medium">
                    **What you'll gain:**
                    <ul>
                        <li>A learning plan perfectly aligned with your career goals.</li>
                        <li>Recommendations based on your unique learning style.</li>
                    </ul>
                </p>
            </div>
        </OnboardingLayout>
    );
};


// Mock Component for Protected Content Pages
const ProtectedContentPage = ({ title, description }) => (
    <>
        <h1 className="fw-bold mb-4" style={{ fontFamily: 'var(--font-heading)', color: '#333' }}>{title}</h1>
        <p className="lead">{description}</p>
        <div className="p-5 mt-4 text-center bg-white rounded-3 shadow-sm">
            <h3 className="text-muted">Placeholder Content: Use the Sidebar to navigate.</h3>
        </div>
    </>
);


// 1. PrivateRoute: Blocks access if no token is found
const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useAuth(); 
  
  if (!isAuthenticated()) {
      return <Navigate to="/login" replace={true} />;
  }

  return children; 
};

// 2. AuthRedirect: Redirects authenticated users away from login/signup forms
const AuthRedirect = ({ children }) => {
    const { isAuthenticated } = useAuth(); 
    
    if (isAuthenticated()) {
        const onboardingComplete = sessionStorage.getItem('onboarding_complete') === 'true'; 
        return <Navigate to={onboardingComplete ? "/dashboard" : "/onboarding/welcome"} />;
    }
    
    return children;
}

// Mock Component for Missing URL Parameters in Reset Flow
const ErrorPage = ({ message }) => (
    <div className="container py-5 text-center" style={{ backgroundColor: 'var(--color-secondary-bg)', minHeight: '100vh' }}>
        <h1 style={{ color: 'var(--color-warning)' }}>Error</h1>
        <p className="lead text-danger">{message}</p>
        <Link to="/login" className="text-primary fw-bold">Back to Login</Link>
    </div>
);


function App() {
  return (
    <Router>
      <Routes>
        
        {/* --------------------- PUBLIC ROUTES --------------------- */}

        <Route path="/" element={<LandingPage />} /> 
        
        <Route path="/login" element={<AuthRedirect><Login /></AuthRedirect>} />
        <Route path="/signup" element={<AuthRedirect><SignUp /></AuthRedirect>} />
        
        {/* Password Reset Flow */}
        <Route path="/reset-password" element={<ForgotPassword />} />
        <Route path="/reset-password-confirm" element={<ResetPassword />} />


        {/* ------------------- PROTECTED ROUTES -------------------- */}
        
        {/* Onboarding Flow (Not wrapped in MainLayout) */}
        <Route 
          path="/onboarding/welcome" 
          element={<PrivateRoute><OnboardingWelcome /></PrivateRoute>} 
        />
        <Route 
          path="/onboarding/profile" 
          element={<PrivateRoute><ProfileSetup /></PrivateRoute>} 
        />
        <Route 
          path="/onboarding/learning-style" 
          element={<PrivateRoute><LearningStyleAssessment /></PrivateRoute>} 
        />
        <Route 
          path="/onboarding/interests" 
          element={<PrivateRoute><InterestSelection /></PrivateRoute>} 
        />
        
        {/* Main Application Routes: WRAPPED in MainLayout */}
        <Route element={<PrivateRoute><MainLayout /></PrivateRoute>}>
            
            {/* 1. Dashboard (The Index Route for MainLayout) */}
            <Route index path="dashboard" element={<Dashboard />} /> 
            
            {/* 2. Main Navigation Items */}
            <Route path="learning-paths" element={<LearningPaths />} /> 
            <Route path="courses" element={<CourseCatalog />} /> 
            
            <Route path="progress" element={<ProgressTracking />} /> 
            <Route path="analytics" element={<AnalyticsDashboard />} /> 
            
            {/* FINAL FEATURE ROUTES */}
            <Route path="goals" element={<GoalsMilestones />} /> 
            <Route path="community" element={<Community />} /> 

            <Route path="notifications" element={<ProtectedContentPage title="Notifications" description="Your activity feed and reminders." />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<ProfileSettings />} /> 
            
            {/* 3. Detailed/Dynamic Routes */}
            <Route path="learning-paths/:id" element={<PathDetails />} />
            <Route path="courses/:id" element={<CourseDetails />} />
        </Route>
        
        {/* 404/Error Page */}
        <Route path="*" element={<ErrorPage message="404 Page Not Found" />} />
        
      </Routes>
    </Router>
  );
}

export default App;
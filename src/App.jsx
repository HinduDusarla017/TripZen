import { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import AuthProvider from './auth/AuthProvider';
import { useAuth } from './auth/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import EmailVerificationBanner from './components/EmailVerificationBanner';
import HomePage from './pages/HomePage';
import TripPlannerPage from './pages/TripPlannerPage';
import ExplorePage from './pages/ExplorePage';
import ItineraryPage from './pages/ItineraryPage';
import AboutPage from './pages/AboutPage';
import NotFoundPage from './pages/NotFoundPage';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import TravelDNAPage from './pages/TravelDNAPage';

const AUTH_PATHS = ['/login', '/signup', '/forgot-password', '/onboarding'];

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function AuthLoadingScreen() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-[#F4F0E6] text-[#294536]"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3 text-sm font-medium">
        <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
        Restoring your TripZen session…
      </div>
    </div>
  );
}

function AuthenticatedApplication({ showPortalReveal }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { finishPortalReveal } = useAuth();

  useEffect(() => {
    if (!showPortalReveal) return undefined;
    const timer = window.setTimeout(finishPortalReveal, 900);
    return () => window.clearTimeout(timer);
  }, [showPortalReveal, finishPortalReveal]);

  const dismissAuthNotice = () => {
    navigate(`${location.pathname}${location.search}${location.hash}`, {
      replace: true,
      state: { ...location.state, authNotice: null },
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0B1F3A]">
      <Navbar />
      <EmailVerificationBanner />
      {location.state?.authNotice && (
        <div
          role="status"
          className="flex items-start justify-between gap-4 border-b border-[#C5A572]/35 bg-[#F6F0E4] px-5 py-3 text-sm text-[#544B3B] sm:px-8 lg:px-14"
        >
          <p>{location.state.authNotice}</p>
          <button
            type="button"
            onClick={dismissAuthNotice}
            className="shrink-0 rounded px-2 py-1 text-xs font-semibold text-[#294536] hover:bg-white/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#294536]"
          >
            Dismiss
          </button>
        </div>
      )}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/planner" element={<TripPlannerPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/itinerary" element={<ItineraryPage />} />
          <Route path="/itinerary/:id" element={<ItineraryPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route
            path="/profile/preferences"
            element={<TravelDNAPage />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      {showPortalReveal && (
        <div
          className="portal-reveal"
          aria-hidden="true"
          onAnimationEnd={finishPortalReveal}
        >
          <div className="portal-reveal__arch" />
        </div>
      )}
    </div>
  );
}

function ApplicationRoutes() {
  const location = useLocation();
  const { user, loading, portalReveal } = useAuth();

  if (loading) return <AuthLoadingScreen />;

  if (AUTH_PATHS.includes(location.pathname)) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/onboarding" element={<TravelDNAPage />} />
      </Routes>
    );
  }

  if (!user) {
    return location.pathname === '/' ? (
      <LandingPage />
    ) : (
      <Navigate to="/" replace state={{ from: location }} />
    );
  }

  return <AuthenticatedApplication showPortalReveal={portalReveal} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToTop />
        <ApplicationRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

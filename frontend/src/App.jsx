import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from './context/AuthContext.jsx';
import { PageLoader } from './components/ui.jsx';
import { PageTransition } from './components/motion.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import NewProject from './pages/NewProject.jsx';
import ProjectOverview from './pages/ProjectOverview.jsx';
import Brief from './pages/Brief.jsx';
import Templates from './pages/Templates.jsx';
import Blend from './pages/Blend.jsx';
import Setup from './pages/Setup.jsx';
import Builder from './pages/Builder.jsx';
import Export from './pages/Export.jsx';
import Settings from './pages/Settings.jsx';
import Notifications from './pages/Notifications.jsx';
import Usage from './pages/Usage.jsx';
import TemplateGallery from './pages/TemplateGallery.jsx';
import Legal from './pages/Legal.jsx';
import NotFound from './pages/NotFound.jsx';

function Protected({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  return children;
}

const page = (el, className) => <PageTransition className={className}>{el}</PageTransition>;
const guarded = (el, className) => page(<Protected>{el}</Protected>, className);

export default function App() {
  const location = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);
  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={page(<Landing />)} />
        <Route path="/login" element={page(<Login />)} />
        <Route path="/templates" element={page(<TemplateGallery />)} />
        <Route path="/terms" element={page(<Legal kind="terms" />)} />
        <Route path="/privacy" element={page(<Legal kind="privacy" />)} />
        <Route path="/dashboard" element={guarded(<Dashboard />)} />
        <Route path="/notifications" element={guarded(<Notifications />)} />
        <Route path="/usage" element={guarded(<Usage />)} />
        <Route path="/projects/new" element={guarded(<NewProject />)} />
        <Route path="/projects/:id" element={guarded(<ProjectOverview />)} />
        <Route path="/projects/:id/brief" element={guarded(<Brief />)} />
        <Route path="/projects/:id/templates" element={guarded(<Templates />)} />
        <Route path="/projects/:id/blend" element={guarded(<Blend />)} />
        <Route path="/projects/:id/setup" element={guarded(<Setup />)} />
        <Route path="/projects/:id/builder" element={guarded(<Builder />, 'h-full')} />
        <Route path="/projects/:id/export" element={guarded(<Export />)} />
        <Route path="/settings" element={guarded(<Settings />)} />
        <Route path="*" element={page(<NotFound />)} />
      </Routes>
    </AnimatePresence>
  );
}

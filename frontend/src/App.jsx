import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { PageLoader } from './components/ui.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import NewProject from './pages/NewProject.jsx';
import Brief from './pages/Brief.jsx';
import Templates from './pages/Templates.jsx';
import Blend from './pages/Blend.jsx';
import Setup from './pages/Setup.jsx';
import Builder from './pages/Builder.jsx';
import Export from './pages/Export.jsx';
import Settings from './pages/Settings.jsx';
import NotFound from './pages/NotFound.jsx';

function Protected({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/projects/new" element={<Protected><NewProject /></Protected>} />
      <Route path="/projects/:id/brief" element={<Protected><Brief /></Protected>} />
      <Route path="/projects/:id/templates" element={<Protected><Templates /></Protected>} />
      <Route path="/projects/:id/blend" element={<Protected><Blend /></Protected>} />
      <Route path="/projects/:id/setup" element={<Protected><Setup /></Protected>} />
      <Route path="/projects/:id/builder" element={<Protected><Builder /></Protected>} />
      <Route path="/projects/:id/export" element={<Protected><Export /></Protected>} />
      <Route path="/settings" element={<Protected><Settings /></Protected>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

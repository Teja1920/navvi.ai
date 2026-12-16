import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AppHeader from './AppHeader.jsx';
import { Logo } from './ui.jsx';

/** Header for pages anyone can open: the full app header when signed in, a light one otherwise. */
export default function PublicHeader() {
  const { user } = useAuth();
  if (user) return <AppHeader />;
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Logo />
        <nav className="flex items-center gap-2">
          <Link to="/templates" className="btn-ghost hidden sm:inline-flex">Templates</Link>
          <Link to="/login" className="btn-secondary">Sign in</Link>
        </nav>
      </div>
    </header>
  );
}

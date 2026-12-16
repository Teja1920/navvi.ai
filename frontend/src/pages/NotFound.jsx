import { Link } from 'react-router-dom';
import { Logo } from '../components/ui.jsx';

export default function NotFound() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-4 p-8 text-center">
      <Logo />
      <h1 className="text-3xl font-extrabold">Page not found</h1>
      <p className="text-ink-soft">The page you are looking for does not exist.</p>
      <Link to="/" className="btn-primary">Back to home</Link>
    </div>
  );
}

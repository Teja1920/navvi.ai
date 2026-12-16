import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Logo } from '../components/ui.jsx';
import { AnimatedBackdrop, Stagger, StaggerItem } from '../components/motion.jsx';

export default function NotFound() {
  return (
    <div className="relative flex min-h-full flex-col items-center justify-center gap-4 overflow-hidden p-8 text-center">
      <AnimatedBackdrop />
      <Stagger className="relative flex flex-col items-center gap-4" stagger={0.1}>
        <StaggerItem><Logo /></StaggerItem>
        <StaggerItem>
          <motion.p className="text-gradient text-7xl font-extrabold" animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>404</motion.p>
        </StaggerItem>
        <StaggerItem as="h1" className="text-3xl font-extrabold">Page not found</StaggerItem>
        <StaggerItem as="p" className="text-ink-soft">The page you are looking for does not exist.</StaggerItem>
        <StaggerItem className="flex gap-2"><Link to="/" className="btn-primary">Back to home</Link><Link to="/dashboard" className="btn-secondary">Dashboard</Link></StaggerItem>
      </Stagger>
    </div>
  );
}

import { Plus, Shirt } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/utils/cn';

interface HeaderProps {
  onCreateNew: () => void;
}

export function Header({ onCreateNew }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const isStudio = location.pathname.startsWith('/studio');

  return (
    <header className="sticky top-0 w-full z-40 bg-surface/95 border-b border-outline-variant">
      <div className="h-16 max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
        {/* Brand Wordmark */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-on-surface text-primary-container flex items-center justify-center shadow-sm">
            <Shirt className="w-4 h-4" />
          </div>
          <span className="font-display font-bold text-xl text-on-surface tracking-tight">
            TiriAdda
          </span>
        </Link>

        {/* Center Navigation Pills */}
        <nav className="hidden md:flex items-center gap-2">
          <Link
            to="/"
            className={cn(
              'px-3.5 py-2 rounded-lg text-sm font-medium transition-colors',
              !isStudio
                ? 'bg-primary-container text-on-primary-fixed font-semibold'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
            )}
          >
            My Designs
          </Link>
          <button
            type="button"
            onClick={() => navigate('/studio')}
            className={cn(
              'px-3.5 py-2 rounded-lg text-sm font-medium transition-colors',
              isStudio
                ? 'bg-primary-container text-on-primary-fixed font-semibold'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
            )}
          >
            Design Studio
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-container text-on-primary-fixed text-sm font-medium hover:bg-primary-fixed transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Design</span>
          </button>
          <div
            title="Local Workspace (No sign-in required)"
            className="w-8 h-8 rounded-full bg-surface-container border border-outline-variant flex items-center justify-center text-xs font-display font-bold text-on-surface select-none"
          >
            TA
          </div>
        </div>
      </div>
    </header>
  );
}

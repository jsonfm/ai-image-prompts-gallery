import { Aperture, Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';

const links = [
  { to: '/', label: 'Explore' },
  { to: '/labs', label: 'Visual labs' },
  { to: '/composer', label: 'Composer' },
  { to: '/learn', label: 'Learn' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ink/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-10">
        <NavLink to="/" className="group flex items-center gap-3" aria-label="PromptFrame home">
          <span className="grid size-8 place-items-center rounded-full border border-accent/60 text-accent transition-transform group-hover:rotate-45">
            <Aperture size={17} />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">PromptFrame</span>
        </NavLink>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) => `rounded-full px-4 py-2 text-sm transition ${isActive ? 'bg-bone text-ink' : 'text-muted hover:text-bone'}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button className="grid size-9 place-items-center rounded-full border border-line text-muted transition hover:border-accent hover:text-bone" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`} title={`Use ${theme === 'light' ? 'dark' : 'light'} theme`}>
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
          <button className="rounded-full border border-line p-2 md:hidden" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label="Toggle navigation">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-line bg-panel p-3 md:hidden" aria-label="Mobile navigation">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `block rounded-lg px-4 py-3 ${isActive ? 'bg-bone text-ink' : 'text-muted'}`}>
              {link.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}

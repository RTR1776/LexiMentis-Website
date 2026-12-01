import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import Logo from './Logo';

const DEMO_PATHS = ['/demos', '/bill-review', '/analytics', '/contract-review', '/records', '/ask', '/small-firms'];
const NAV = [
  { name: 'Demos', path: '/demos', match: DEMO_PATHS },
  { name: 'Services', path: '/services' },
  { name: 'About', path: '/about' },
];

const Header = ({ scrolled }) => {
  const [open, setOpen] = useState(false);
  const { darkMode, toggleDarkMode } = useTheme();
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  const linkClass = (item) => ({ isActive }) =>
    `relative py-1 text-[15px] font-medium transition-colors ${
      isActive || item.match?.includes(pathname) ? 'text-ink after:absolute after:inset-x-0 after:-bottom-[17px] after:h-0.5 after:bg-pen' : 'text-ink-2 hover:text-ink'
    }`;

  const themeButton = (
    <button
      type="button"
      onClick={toggleDarkMode}
      className="rounded-md p-2 text-ink-2 hover:bg-ink/[0.06] hover:text-ink"
      aria-label={darkMode ? 'Use light theme' : 'Use dark theme'}
    >
      {darkMode ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  );

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b bg-paper/90 backdrop-blur transition-colors ${
        scrolled ? 'border-rule' : 'border-transparent'
      }`}
    >
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <Logo className="h-[22px] w-auto" />

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {NAV.map((item) => (
            <NavLink key={item.path} to={item.path} className={linkClass(item)}>
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {themeButton}
          <Link to="/book" className="button-ink px-4 py-2 text-sm">
            Book a call
          </Link>
        </div>

        <div className="flex items-center gap-1 md:hidden">
          {themeButton}
          <button
            type="button"
            className="rounded-md p-2 text-ink"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" className="border-t border-rule bg-paper md:hidden" aria-label="Main">
          <div className="wrap flex flex-col py-3">
            {NAV.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `border-b border-rule py-3 text-lg ${isActive ? 'font-semibold text-ink' : 'text-ink-2'}`}
              >
                {item.name}
              </NavLink>
            ))}
            <Link to="/book" className="button-ink mt-4">
              Book a call
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
};

export default Header;

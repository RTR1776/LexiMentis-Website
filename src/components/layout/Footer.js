import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import Logo from './Logo';
import services from '../../data/services';

const CONTACT_EMAIL = 'lj.cox@leximentis.com';

const Footer = () => {
  const { darkMode } = useTheme();
  const muted = darkMode ? 'text-secondary-300' : 'text-secondary-600';
  const link = `${muted} transition-colors ${darkMode ? 'hover:text-white' : 'hover:text-primary-600'}`;

  const columns = [
    {
      heading: 'Services',
      links: services.map((s) => ({ name: s.shortTitle, to: `/services/${s.slug}` })),
    },
    {
      heading: 'Showcase',
      links: [
        { name: "WC Assistant Demo", to: '/demo' },
        { name: 'How It Works', to: '/how-it-works' },
        { name: 'Cost Calculator', to: '/calculator' },
        { name: 'Case Management', to: '/case-management' },
      ],
    },
  ];

  return (
    <footer className={`${darkMode ? 'bg-secondary-800 text-white' : 'bg-white text-secondary-800'} border-t ${darkMode ? 'border-secondary-700' : 'border-neutral-200'}`}>
      <div className="container-custom py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div>
            <div className="mb-4">
              <Logo size="lg" linkTo={null} />
            </div>
            <p className={muted}>
              Legal AI and legal operations consulting for legal departments, insurers, and claims organizations.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.heading}>
              <h4 className="mb-4 text-lg font-semibold">{col.heading}</h4>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className={link}>{l.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h4 className="mb-4 text-lg font-semibold">Contact</h4>
            <ul className="space-y-2">
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`} className={link}>{CONTACT_EMAIL}</a>
              </li>
              <li>
                <a href="tel:+19135236061" className={link}>(913) 523-6061</a>
              </li>
              <li className={muted}>Olathe, Kansas</li>
              <li>
                <Link to="/about" className={link}>About L.J. Cox</Link>
              </li>
              <li>
                <Link to="/book" className="btn btn-primary mt-4 inline-block">Book a Consultation</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className={`mt-8 border-t pt-8 ${darkMode ? 'border-secondary-700' : 'border-neutral-200'}`}>
          <p className={`mb-3 text-sm ${darkMode ? 'text-secondary-400' : 'text-secondary-500'}`}>
            LexiMentis LLC provides technology and operations consulting. It is not a law firm and does not provide legal
            advice or legal representation.
          </p>
          <p className={`text-sm ${darkMode ? 'text-secondary-400' : 'text-secondary-500'}`}>
            © {new Date().getFullYear()} LexiMentis LLC. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

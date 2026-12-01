import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import services from '../../data/services';

const CONTACT_EMAIL = 'lj.cox@leximentis.com';

const Footer = () => {
  const link = 'text-ink-2 hover:text-ink';
  return (
    <footer className="border-t border-rule bg-paper">
      <div className="wrap grid grid-cols-1 gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo className="h-6 w-auto" linkTo={null} />
          <p className="mt-4 max-w-xs text-ink-2">
            Legal bill review and legal AI systems, from a former litigator and carrier bill auditor in Olathe, Kansas.
          </p>
        </div>

        <div className="md:col-span-3">
          <h2 className="mb-3 font-sans text-sm font-semibold text-ink">Services</h2>
          <ul className="space-y-2">
            {services.map((s) => (
              <li key={s.slug}>
                <Link to={`/services/${s.slug}`} className={link}>{s.shortTitle}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h2 className="mb-3 font-sans text-sm font-semibold text-ink">See the work</h2>
          <ul className="space-y-2">
            <li><Link to="/demos" className={link}>All demos</Link></li>
            <li><Link to="/bill-review" className={link}>Bill review demo</Link></li>
            <li><Link to="/bill-review?tab=yours" className={link}>Check your own invoice</Link></li>
            <li><Link to="/small-firms" className={link}>Small-office AI setup</Link></li>
            <li><Link to="/about" className={link}>About L.J. Cox</Link></li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <h2 className="mb-3 font-sans text-sm font-semibold text-ink">Contact</h2>
          <ul className="space-y-2">
            <li><a href={`mailto:${CONTACT_EMAIL}`} className={link}>{CONTACT_EMAIL}</a></li>
            <li><a href="tel:+19135236061" className={link}>(913) 523-6061</a></li>
            <li><Link to="/book" className="link-ink">Book a call</Link></li>
          </ul>
        </div>
      </div>

      <div className="wrap border-t border-rule py-6 text-sm text-muted">
        <p className="max-w-3xl">
          LexiMentis LLC provides technology and operations consulting. It is not a law firm and does not provide legal advice
          or legal representation. Sample invoices, carriers, firms, and people in the demos are fictional.
        </p>
        <p className="mt-2">© {new Date().getFullYear()} LexiMentis LLC</p>
      </div>
    </footer>
  );
};

export default Footer;

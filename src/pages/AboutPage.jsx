import React from 'react';
import { Link } from 'react-router-dom';
import profilePic from '../assets/profilePic.jpg';
import SEO from '../components/SEO';

// From L.J.'s resume. Keep figures exactly as stated there.
const CAREER = [
  {
    org: 'SigmaSight',
    role: 'Principal Legal AI Engineer',
    when: 'Legal AI',
    points: [
      'Built production agentic LLM systems for insurance defense litigation, processing thousands of defense files.',
      'Retrieval pipelines, extraction prompt libraries, hallucination checks, and evaluation against attorney ground truth.',
    ],
  },
  {
    org: 'LexiMentis LLC',
    role: 'Founder, legal operations and AI consulting',
    when: '2024 to present',
    points: ['AI workflows for legal research, contract review, and policy drafting; legal technology and e-billing advisory.'],
  },
  {
    org: 'Compass Minerals',
    role: 'Legal operations and project management',
    when: '2024',
    points: ['Legal billing, budgeting, and spend analysis; automated spend reporting for senior leadership; a revamped panel counsel RFP.'],
  },
  {
    org: 'EMC Insurance',
    role: 'Claims legal spend management specialist',
    when: '2022 to 2024',
    points: [
      'Oversaw 500+ law firms and $50M+ in annual legal spend.',
      'Raised invoice review savings from under 1% to over 4%; negotiated more than $250K in rate savings in six months.',
      'Rebuilt spend reporting with Power BI and APIs.',
    ],
  },
  {
    org: 'AIG',
    role: 'Director of Legal Invoice Review and Litigation Support; earlier, Legal Auditor',
    when: '2007 to 2022',
    points: [
      'Led a ten-person team reviewing $500M+ in legal bills a year; raised savings from 3% to over 6%.',
      'Led an e-billing system implementation and a 50% increase in invoices reviewed with no added headcount.',
      'Audited panel and staff counsel against litigation management guidelines; recovered millions in reimbursements.',
    ],
  },
  {
    org: 'Shook, Hardy & Bacon; Rasmussen, Willis, Dickey & Moore',
    role: 'Associate attorney',
    when: '2000 to 2007',
    points: ['Products liability, tobacco, pharmaceutical, and asbestos defense, including two tobacco trials and a second-chaired trial in Los Angeles.'],
  },
];

const AboutPage = () => {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      name: 'L.J. Cox',
      jobTitle: 'Legal AI engineer and legal operations consultant',
      alumniOf: ['Washington University in St. Louis', 'University of Missouri'],
      worksFor: { '@type': 'Organization', name: 'LexiMentis LLC' },
    },
  };

  return (
    <div>
      <SEO
        title="About L.J. Cox"
        description="L.J. Cox: former litigator, former AIG Director of Legal Invoice Review, and legal AI engineer who built production LLM systems for insurance defense."
        canonical="/about"
        schema={schema}
      />

      <section className="wrap grid grid-cols-1 gap-10 pb-14 pt-10 sm:pt-16 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:items-end">
        <div>
          <h1 className="text-4xl text-ink sm:text-5xl">L.J. Cox</h1>
          <p className="mt-2 text-lg text-ink-2">Founder of LexiMentis · Olathe, Kansas</p>
          <div className="mt-6 space-y-4 prose-measure text-[17px] leading-relaxed text-ink-2">
            <p>
              I started as a trial lawyer, defending product liability cases at Shook, Hardy &amp; Bacon. Then I spent fifteen years on the
              carrier's side of the desk at AIG, auditing panel counsel and running the team that reviewed more than half a billion dollars in
              legal bills a year, followed by legal spend at EMC Insurance.
            </p>
            <p>
              Along the way I started building the tools I wished we'd had. As Principal Legal AI Engineer at SigmaSight, I built production
              agentic LLM systems that read insurance defense files at scale, and the evaluation harnesses that show whether they're right.
            </p>
            <p>
              LexiMentis is where those two careers meet: legal bill review that makes the calls a good auditor would, legal AI that shows its
              work, and practical AI setup for small firms and agencies here in Kansas City.
            </p>
          </div>
        </div>
        <img src={profilePic} alt="L.J. Cox" className="aspect-[4/5] w-full max-w-sm rounded-md object-cover md:justify-self-end" />
      </section>

      <section className="border-t border-rule bg-panel">
        <div className="wrap py-14">
          <h2 className="text-3xl text-ink">Career</h2>
          <ol className="mt-8 border-t-2 border-ink">
            {CAREER.map((c) => (
              <li key={c.org} className="grid grid-cols-1 gap-2 border-b border-rule py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-10">
                <div>
                  <p className="font-serif text-xl font-semibold text-ink">{c.org}</p>
                  <p className="text-[15px] text-ink-2">{c.role}</p>
                  <p className="text-sm text-muted">{c.when}</p>
                </div>
                <ul className="space-y-1.5 text-[15px] text-ink-2">
                  {c.points.map((p) => <li key={p}>{p}</li>)}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap grid grid-cols-1 gap-10 py-14 md:grid-cols-3">
        <div>
          <h2 className="text-xl text-ink">Education</h2>
          <p className="mt-2 text-[15px] text-ink-2">J.D., Washington University in St. Louis, top 15% of class, Jessup Moot Court finalist</p>
          <p className="mt-2 text-[15px] text-ink-2">B.S., Political Science, University of Missouri, with study at Sophia University in Tokyo</p>
        </div>
        <div>
          <h2 className="text-xl text-ink">Tools</h2>
          <p className="mt-2 text-[15px] text-ink-2">
            Python, Claude and other LLMs, retrieval-augmented generation, fine-tuning, evaluation harnesses, MCP, Power BI and Tableau,
            CounselLink, TeamConnect, and Legal Exchange.
          </p>
        </div>
        <div>
          <h2 className="text-xl text-ink">A note on practice</h2>
          <p className="mt-2 text-[15px] text-ink-2">
            LexiMentis is a consulting firm, not a law firm. L.J. doesn't practice law or give legal advice through LexiMentis.
          </p>
        </div>
      </section>

      <section className="wrap pb-20">
        <div className="flex flex-col gap-4 border-t-2 border-ink pt-6 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl font-serif text-2xl text-ink">Have an invoice problem or an AI project in mind?</p>
          <div className="flex gap-3">
            <Link to="/book" className="button-ink">Book a call</Link>
            <Link to="/bill-review" className="button-line">See the demo</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;

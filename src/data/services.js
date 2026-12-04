/**
 * LexiMentis consulting services.
 *
 * Content rules (keep these when editing):
 * - "proof" entries are results from L.J.'s current (SigmaSight) and prior roles,
 *   taken from his resume and stated by him. They are labeled as such on the page. Do not present them as LexiMentis
 *   client case studies.
 * - Add real client case studies only with the client's written permission.
 * - LexiMentis is not a law firm; no copy should imply legal representation.
 */

const services = [
  {
    slug: 'legal-bill-review',
    icon: 'Receipt',
    title: 'Legal Bill Review & Spend Management',
    shortTitle: 'Legal Bill Review',
    demo: '/bill-review',
    summary:
      'Outside counsel invoices reviewed against your guidelines: code for the math, AI for the judgment calls, a person for every cut.',
    metaDescription:
      'Legal spend management and e-billing optimization consulting for corporate legal departments and insurers, led by a former AIG Director of Legal Invoice Review.',
    heroSubheading:
      'Turn outside counsel spend from a monthly surprise into a managed, measurable program.',
    overview:
      'Legal bill review is one of the few levers a claims or legal department controls every month, and it is usually understaffed. LexiMentis reviews invoices the way an experienced carrier auditor does: rates, math, increments, caps, and codes are checked by code, exactly; vague entries, block billing, clerical work, staffing, and code mismatches are judged by AI against your own guidelines; and a person approves every reduction. The same review works on the other side of the desk, so law firms and vendors can fix an invoice before it goes out. Around that, LexiMentis fixes the program itself: guidelines, e-billing rules, reviewer workflow, and rate strategy.',
    problems: [
      'Invoice review savings are low or unmeasured',
      'Billing guidelines exist but are not enforced consistently',
      'Rate negotiations happen without benchmark data',
      'The e-billing platform is underused or misconfigured',
    ],
    deliverables: [
      {
        title: 'Program assessment',
        description:
          'Baseline of current savings, cycle time, guideline compliance, and reviewer workload.',
      },
      {
        title: 'Billing guidelines',
        description:
          'Clear, enforceable outside counsel guidelines mapped to e-billing rules and review checklists.',
      },
      {
        title: 'E-billing configuration',
        description:
          'Rule, workflow, and reporting setup on platforms such as CounselLink, TeamConnect, and Legal Exchange.',
      },
      {
        title: 'Rate and panel strategy',
        description:
          'Data-backed preparation for rate negotiations, RFPs, and panel counsel decisions.',
      },
      {
        title: 'AI-assisted review',
        description:
          'Your guidelines turned into code checks plus AI judgment calls, scored against your own reviewers\' decisions before anyone relies on it.',
      },
    ],
    proof: [
      'At AIG, directed review of $500M+ in annual legal bills and raised savings from 3% to over 6%',
      'Enabled a 50% increase in invoices reviewed without adding headcount',
      'At EMC Insurance, raised invoice review savings from under 1% to over 4% across 500+ firms and $50M+ in annual spend',
      'Negotiated more than $250K in rate savings within six months',
    ],
    faqs: [
      {
        question: 'Do we need a new e-billing system?',
        answer:
          'Rarely. Most programs gain more from configuring and enforcing what they already own. A platform change is recommended only when the current one cannot support the program.',
      },
      {
        question: 'Will this damage our law firm relationships?',
        answer:
          'Clear guidelines applied consistently usually improve relationships. Firms know the rules up front and appeals drop.',
      },
    ],
  },
  {
    slug: 'legal-ai-systems',
    icon: 'BrainCircuit',
    title: 'Legal AI Systems: RAG & Fine-Tuned LLMs',
    shortTitle: 'Legal AI Systems',
    demo: '/ask',
    summary:
      'Retrieval-augmented and fine-tuned language model systems built on your own documents, with evaluation you can trust.',
    metaDescription:
      'Design and deployment of retrieval-augmented (RAG) and fine-tuned LLM systems for legal departments, insurers, and law firms, built by a former litigator and legal operations leader.',
    heroSubheading:
      'AI that answers from your files, cites its sources, and is measured before anyone relies on it.',
    overview:
      'Most legal AI pilots stall for the same reasons: the model cannot see the right documents, nobody can tell when it is wrong, and it lives outside the tools people actually use. LexiMentis designs retrieval-augmented generation (RAG) pipelines and, where it pays off, fine-tuned models around your own briefs, claim files, guidelines, and forms. Every system ships with an evaluation set drawn from your real work, so accuracy is measured rather than assumed.',
    problems: [
      'Attorneys and adjusters re-research questions the organization has already answered',
      'Generic chat tools hallucinate citations and cannot see internal documents',
      'Pilots never move to production because no one can prove they are accurate',
      'Sensitive client and claimant data cannot leave controlled environments',
    ],
    deliverables: [
      {
        title: 'Use-case and data assessment',
        description:
          'Identify the workflows where AI saves real time, and the document sets that can support them.',
      },
      {
        title: 'Retrieval pipeline',
        description:
          'Document parsing, chunking, embedding, and search tuned for legal text, with source citations on every answer.',
      },
      {
        title: 'Evaluation harness',
        description:
          'A test set built from your own matters, scored automatically so model or prompt changes can be compared objectively.',
      },
      {
        title: 'Fine-tuning, where justified',
        description:
          'Model fine-tuning for drafting style or classification tasks when retrieval alone is not enough.',
      },
      {
        title: 'Deployment and integration',
        description:
          'Delivery inside existing tools through APIs or a lightweight interface, with access controls and logging.',
      },
    ],
    proof: [
      'Built production agentic LLM systems for insurance defense litigation at SigmaSight, processing thousands of defense files',
      'Six years practicing complex litigation, including tobacco and product liability trial teams',
    ],
    faqs: [
      {
        question: 'Do we need to fine-tune a model?',
        answer:
          'Usually not at first. Retrieval over your documents solves most knowledge problems more cheaply and is easier to keep current. Fine-tuning is recommended only when the evaluation shows a gap retrieval cannot close.',
      },
      {
        question: 'Where does our data go?',
        answer:
          'That is decided up front with your security team. Options range from enterprise API agreements with no training on your data to models hosted entirely inside your own cloud.',
      },
      {
        question: 'How do we know it is accurate?',
        answer:
          'Every engagement includes an evaluation set drawn from your own work. You see measured accuracy before launch and after every change.',
      },
    ],
  },
  {
    slug: 'legal-operations-analytics',
    icon: 'BarChart3',
    title: 'Legal Operations Analytics & Reporting',
    shortTitle: 'Legal Ops Analytics',
    demo: '/analytics',
    summary:
      'Dashboards and automated reporting that show where legal dollars and hours actually go.',
    metaDescription:
      'Legal operations analytics consulting: Power BI and Tableau dashboards, automated spend reporting, and KPI frameworks for legal departments and claims organizations.',
    heroSubheading:
      'Answer leadership questions about legal spend and performance in minutes, not weeks of spreadsheet work.',
    overview:
      'Legal and claims data usually lives in several systems that do not talk to each other: e-billing, matter management, claims, and finance. LexiMentis connects those sources, defines the metrics that matter for your organization, and builds dashboards and scheduled reports that replace manual compilation.',
    problems: [
      'Monthly reporting is assembled by hand from exports',
      'Leadership cannot see spend by matter type, firm, or outcome',
      'Data quality issues undermine trust in the numbers',
      'No agreed definition of legal department KPIs',
    ],
    deliverables: [
      {
        title: 'KPI framework',
        description:
          'Agreed definitions for spend, cycle time, firm performance, and outcome metrics.',
      },
      {
        title: 'Data integration',
        description:
          'API and export pipelines from e-billing, matter, and claims systems into one reporting layer.',
      },
      {
        title: 'Dashboards',
        description:
          'Power BI or Tableau dashboards tailored to the general counsel, claims leadership, and finance.',
      },
      {
        title: 'Automated reporting',
        description:
          'Scheduled reports and alerts that replace manual monthly compilation.',
      },
    ],
    proof: [
      'Redesigned EMC Insurance legal spend reporting with Power BI and APIs, eliminating manual work',
      'Built automated legal spend reporting for senior leadership at Compass Minerals',
    ],
    faqs: [
      {
        question: 'Which BI tools do you work with?',
        answer:
          'Primarily Power BI and Tableau, matched to whatever your organization already licenses.',
      },
    ],
  },
  {
    slug: 'document-intelligence',
    icon: 'FileSearch',
    title: 'Medical Record & Document Extraction',
    shortTitle: 'Document Intelligence',
    demo: '/records',
    summary:
      'AI extraction and summarization for medical records, claim files, and other high-volume legal documents.',
    metaDescription:
      'AI-assisted medical record review, chronologies, and data extraction for insurance defense, workers compensation, and claims organizations.',
    heroSubheading:
      'Get structured chronologies and summaries out of thousands of pages, with every fact linked back to its source page.',
    overview:
      'Claims and litigation teams spend enormous time reading medical records and claim files to find a handful of facts. LexiMentis builds extraction pipelines that read those documents, pull out diagnoses, treatment dates, providers, restrictions, and opinions, and assemble them into chronologies and summaries. Every extracted item links back to its page so reviewers can verify it in seconds.',
    problems: [
      'Paralegals and adjusters spend hours building medical chronologies by hand',
      'Key opinions on causation or restrictions are buried in large record sets',
      'Poor scans and inconsistent formats defeat simple keyword search',
      'Records contain protected health information that needs careful handling',
    ],
    deliverables: [
      {
        title: 'Extraction schema',
        description:
          'The fields and summaries your reviewers actually need, defined with them.',
      },
      {
        title: 'Processing pipeline',
        description:
          'OCR, page classification, and LLM extraction with confidence scores and page citations.',
      },
      {
        title: 'Chronologies and summaries',
        description:
          'Treatment timelines, provider lists, and issue summaries in the formats your team uses.',
      },
      {
        title: 'Review workflow',
        description:
          'Low-confidence items routed for human review, with measured accuracy against a hand-checked sample.',
      },
    ],
    proof: [
      'Built document ingestion and extraction pipelines for messy insurance defense files at SigmaSight',
      'Directed litigation support analysts and large-scale document review in prior roles',
    ],
    faqs: [
      {
        question: 'How is protected health information handled?',
        answer:
          'The architecture is agreed with your compliance team before any records are processed, including hosting location, vendor agreements, access controls, and retention.',
      },
      {
        question: 'Does this replace human review?',
        answer:
          'No. It removes the reading-and-typing work so reviewers spend their time verifying and analyzing.',
      },
    ],
  },
  {
    slug: 'contract-review-automation',
    icon: 'FileCheck2',
    title: 'Contract Review Automation',
    shortTitle: 'Contract Review',
    demo: '/contract-review',
    summary:
      'Playbook-driven AI review that flags deviations and risky terms for attorney attention.',
    metaDescription:
      'AI-assisted contract review consulting: playbook-driven clause extraction, deviation flagging, and summaries for in-house legal teams.',
    heroSubheading:
      'Let AI handle the first pass against your playbook so attorneys focus on the clauses that matter.',
    overview:
      'Routine agreements such as NDAs, vendor contracts, and service agreements consume attorney time out of proportion to their risk. LexiMentis turns your negotiation playbook into an AI-assisted first-pass review that extracts key terms, flags deviations from your standards, and produces a short summary for the reviewing attorney.',
    problems: [
      'Routine contracts queue behind higher-priority legal work',
      'Review standards vary from reviewer to reviewer',
      'Business teams cannot see where a contract stands or why',
    ],
    deliverables: [
      {
        title: 'Playbook capture',
        description:
          'Your preferred positions, fallbacks, and escalation rules written down in a form AI can apply.',
      },
      {
        title: 'First-pass review',
        description:
          'Clause extraction and deviation flags with references to the contract text.',
      },
      {
        title: 'Summaries',
        description:
          'Short plain-language summaries for business stakeholders.',
      },
      {
        title: 'Workflow fit',
        description:
          'Integration with your intake process, document storage, or contract management system.',
      },
    ],
    proof: [
      'Former litigator with in-house legal operations and process optimization experience',
      'Designs AI workflows for contract review and policy drafting',
    ],
    faqs: [
      {
        question: 'Does the AI approve contracts?',
        answer:
          'No. It prepares the review; an attorney makes every decision.',
      },
    ],
  },
  {
    slug: 'ai-setup-small-firms',
    icon: 'Building2',
    title: 'AI Setup for Small Law Firms & Insurance Agencies',
    shortTitle: 'AI Setup for Small Firms',
    demo: '/small-firms',
    demoLabel: 'See the 30-day setup',
    demoKind: 'Interactive walkthrough',
    summary:
      'A fixed-scope setup for Kansas City firms and agencies: Claude or Copilot configured for your office, plus three working automations.',
    metaDescription:
      'Done-for-you AI setup for small law firms (2-20 lawyers) and independent insurance agencies in the Kansas City area, from a former litigator who builds production legal AI.',
    heroSubheading:
      'Not another AI training. A working setup in 30 days, built around how your office actually runs.',
    overview:
      'Free AI training is everywhere; what small offices lack is someone to set it up safely and make it stick. In about 30 days, LexiMentis configures Claude or Microsoft Copilot for your office with sensible data and privilege boundaries, and builds three automations chosen with you, such as intake summaries, first-draft correspondence, or renewal and claims follow-up. A monthly plan keeps them running and adjusts them as your work changes. As a former litigator, L.J. understands confidentiality, privilege, and what ethics rules require before client information goes anywhere.',
    problems: [
      'Staff are using AI tools on their own, with no policy on client information',
      'Intake, correspondence, and follow-up eat hours that should go to clients',
      'Training sessions came and went, but nothing changed in the daily work',
      'No one in the office has time to set it up or keep it working',
    ],
    deliverables: [
      { title: 'Office setup', description: 'Claude or Copilot configured for your team, with an AI use policy that covers client confidentiality.' },
      { title: 'Three automations', description: 'Picked with you from your most repetitive work, built and tested on real examples.' },
      { title: 'Training on your workflows', description: 'Short sessions on the tools as set up for your office, not generic prompting tips.' },
      { title: 'Monthly support', description: 'Fixes, adjustments, and new small automations as your work changes.' },
    ],
    proof: [
      'Former litigator: understands privilege, confidentiality, and professional responsibility limits',
      'Built AI agents over legal guidance and took them through IT, security, and privacy review',
    ],
    faqs: [
      { question: 'Who is this for?', answer: 'Small law firms of roughly 2 to 20 lawyers and independent insurance agencies in the Kansas City area.' },
      { question: 'Is client information safe?', answer: 'The setup starts with where client information may and may not go, using business plans whose terms exclude training on your data, and a written policy your team can follow.' },
    ],
  },
];

export const getServiceBySlug = (slug) => services.find((s) => s.slug === slug);

export default services;

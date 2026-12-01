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
    slug: 'legal-ai-systems',
    icon: 'BrainCircuit',
    title: 'Legal AI Systems: RAG & Fine-Tuned LLMs',
    shortTitle: 'Legal AI Systems',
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
      'At SigmaSight, builds production agentic LLM systems for insurance defense litigation',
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
    slug: 'legal-spend-optimization',
    icon: 'Receipt',
    title: 'Legal Spend & E-Billing Optimization',
    shortTitle: 'Legal Spend Optimization',
    summary:
      'Invoice review, billing guidelines, rate strategy, and e-billing configuration from someone who has run it at scale.',
    metaDescription:
      'Legal spend management and e-billing optimization consulting for corporate legal departments and insurers, led by a former AIG Director of Legal Invoice Review.',
    heroSubheading:
      'Turn outside counsel spend from a monthly surprise into a managed, measurable program.',
    overview:
      'Legal bill review is often treated as a clerical task, but it is one of the few levers a legal department controls every single month. LexiMentis assesses your current program, from billing guidelines and e-billing rules to reviewer workflow and rate structures, then puts practical changes in place and builds the reporting to prove they are working. AI-assisted review is added where it measurably raises savings or reviewer throughput.',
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
          'LLM-based flagging of block billing, vague entries, and guideline violations to raise reviewer throughput.',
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
    slug: 'legal-operations-analytics',
    icon: 'BarChart3',
    title: 'Legal Operations Analytics & Reporting',
    shortTitle: 'Legal Ops Analytics',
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
      'At SigmaSight, builds production document processing and RAG pipelines for insurance defense litigation',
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
];

export const getServiceBySlug = (slug) => services.find((s) => s.slug === slug);

export default services;

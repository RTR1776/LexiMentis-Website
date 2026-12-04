/**
 * Content for the small-firm AI setup walkthrough (/small-firms).
 * All names, matters, policies and carriers are fictional.
 * Before/after examples are written by hand to show what each automation
 * produces; they are not live AI output.
 */

export const OFFICES = [
  { id: 'law', label: 'Small law firm', hint: '2 to 20 lawyers' },
  { id: 'agency', label: 'Independent insurance agency', hint: 'Personal or commercial lines' },
];

export const TOOLS = [
  {
    id: 'claude',
    label: 'Claude',
    plan: 'Claude Team or Enterprise plan',
    where: 'Claude, with a shared project per workflow holding your templates and instructions',
    terms: 'Anthropic does not use inputs or outputs from its business plans to train its models by default.',
    termsUrl: 'https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-training',
    setup: [
      'Team plan seats for the people who will use it, with an admin who is not L.J.',
      'One shared project per automation, holding your templates, examples and instructions',
      'Connectors only where needed, such as your email or document storage',
    ],
  },
  {
    id: 'copilot',
    label: 'Microsoft Copilot',
    plan: 'Microsoft 365 Copilot licenses on your Microsoft 365 tenant',
    where: 'Word, Outlook and Teams, with templates and saved prompts kept in SharePoint',
    terms: 'Microsoft says prompts, responses and the files Copilot reads are not used to train foundation models, and Copilot follows your existing file permissions.',
    termsUrl: 'https://learn.microsoft.com/en-us/copilot/microsoft-365/enterprise-data-protection',
    setup: [
      'Copilot licenses for the people who will use it, assigned in your Microsoft 365 admin center',
      'A permissions check first, because Copilot can read anything the user can already open',
      'Templates and saved prompts in a SharePoint library the team shares',
    ],
  },
];

/**
 * Tasks the visitor can pick. Each becomes an automation with a recorded
 * before/after example. `data` lists what the automation reads.
 */
export const TASKS = {
  law: [
    {
      id: 'intake',
      task: 'New-client intake calls',
      automation: 'Intake memo and conflict list',
      what: 'Turns rough call notes into a structured intake memo and the list of names to run through conflicts.',
      check: 'An attorney confirms every date and decides whether to take the matter.',
      data: ['Call notes', 'Client and party names'],
      before: `Call 10/14 w/ Dana Reyes. Rear-ended on 435 near Metcalf 9/30, other driver was in a Pinnacle Freight box truck. ER at Overland Park Regional that night, now PT 2x wk. Missed 6 days at work (dental office). Pinnacle's insurer already called her - she gave a recorded statement (!). Husband Marco was a passenger, neck pain, hasn't seen anyone. Wants to know if she should talk to them again. Referred by Tom Hale.`,
      after: `INTAKE MEMO (draft for attorney review)

Prospective client   Dana Reyes
Matter type          Auto collision, personal injury
Incident date        September 30 (year to be confirmed)
Location             I-435 near Metcalf Ave.

Facts reported
- Rear-ended by a Pinnacle Freight box truck
- ER visit at Overland Park Regional the same night; physical therapy twice a week
- Missed 6 days of work

Flags for the attorney
- Gave a recorded statement to Pinnacle's insurer before calling us
- Spouse (Marco Reyes) was a passenger with neck pain, untreated; possible separate client
- Limitation dates: attorney to confirm

Conflict check
Dana Reyes, Marco Reyes, Pinnacle Freight, Pinnacle's insurer (name unknown), Tom Hale (referral)

Documents to request
ER records, PT records, crash report, work absence records`,
    },
    {
      id: 'engagement',
      task: 'Engagement letters',
      automation: 'First-draft engagement letters',
      what: 'Fills your own engagement letter template from the intake memo and the fee terms the attorney chose.',
      check: 'The attorney reviews every term before it goes to the client.',
      data: ['Intake memo', 'Your template', 'Fee terms'],
      before: `Template: Contingency engagement (firm form CF-2)
Client: Dana Reyes
Scope: claims arising from 9/30 collision
Fee: 33 1/3% pre-suit, 40% after suit filed
Costs: advanced by firm, repaid from recovery
Excluded: Marco Reyes claim, any appeal`,
      after: `Dear Ms. Reyes:

Thank you for choosing [Firm] to represent you. This letter sets out the
terms of our engagement.

1. Scope. We will represent you in your claims arising from the
   September 30 collision on I-435. This engagement does not include any
   claim by Marco Reyes or any appeal, which would need a separate
   agreement.

2. Fee. Our fee is 33 1/3% of any recovery before suit is filed and 40%
   of any recovery after suit is filed.

3. Costs. The firm will advance case costs, which are repaid from any
   recovery as described in paragraph 4 of the attached terms.

[Remaining sections from form CF-2, unchanged]`,
    },
    {
      id: 'status',
      task: 'Client status updates',
      automation: 'Monthly status letter drafts',
      what: 'Reads the month\'s file notes and drafts a plain-language update for each client.',
      check: 'The responsible attorney edits and signs each letter.',
      data: ['File notes', 'Calendar entries'],
      before: `File notes, Reyes, October
10/16 sent LOR to Pinnacle's carrier (Great Plains Mutual)
10/21 rec'd ER records, 14 pp
10/24 PT records requested, follow up 11/7
10/28 adjuster Kim Ortiz called, wants records + wage info, said
      "no offer until treatment done"`,
      after: `Dear Dana,

Here is where your case stands as of the end of October.

We notified Pinnacle's insurer, Great Plains Mutual, that we represent
you. From now on they should contact us, not you.

We have your emergency room records. We have asked for your physical
therapy records and will follow up on November 7 if they have not
arrived.

The adjuster has asked for your medical records and lost wage
information. She told us no settlement offer will be made until your
treatment is finished, which is normal at this stage.

Please keep going to therapy and let us know about any new providers.`,
    },
    {
      id: 'deadlines',
      task: 'Deadlines from court orders',
      automation: 'Deadline list from scheduling orders',
      what: 'Pulls every date out of a scheduling order into a list ready to calendar, with the paragraph it came from.',
      check: 'A person calendars the dates after checking each one against the order.',
      data: ['Court orders'],
      before: `SCHEDULING ORDER (excerpt)
3. Plaintiff shall disclose expert witnesses on or before March 2.
4. Defendant shall disclose expert witnesses 45 days after
   Plaintiff's disclosure.
5. All discovery shall be completed by June 15.
7. Dispositive motions shall be filed no later than July 13.
9. Pretrial conference: August 20 at 9:00 a.m.`,
      after: `Date        Deadline                               Order ¶
Mar 2       Plaintiff expert disclosures           3
Apr 16      Defendant expert disclosures           4  (45 days after Mar 2)
Jun 15      Discovery closes                       5
Jul 13      Dispositive motions due                7
Aug 20      Pretrial conference, 9:00 a.m.         9

Computed date (¶4) shown with its rule. Check court holidays and
local rules before calendaring.`,
    },
    {
      id: 'records',
      task: 'Medical records requests',
      automation: 'Records request letters',
      what: 'Drafts a request letter for each provider on the client\'s list, using your standard form and the signed authorization.',
      check: 'Staff confirm provider addresses and the authorization before sending.',
      data: ['Provider list', 'Your letter form'],
      before: `Providers from intake:
- Overland Park Regional ER, 9/30
- Midwest PT & Sports, 10/2 - present
- Dr. Alan Whitt (family doctor), before and after
Authorization signed 10/15`,
      after: `Three request letters drafted on form RR-1:

1. Overland Park Regional Medical Center, Health Information Dept.
   Records and itemized bills for September 30 emergency visit.

2. Midwest PT & Sports
   Records and itemized bills from October 2 to present.

3. Alan Whitt, M.D.
   Records from two years before September 30 to present, to show
   prior condition. (Attorney: confirm the look-back period.)

Each letter encloses the authorization signed October 15.`,
    },
    {
      id: 'summaries',
      task: 'Deposition and document summaries',
      automation: 'Page-cited summaries',
      what: 'Summarizes a transcript or document set by topic, with a page and line cite on every point.',
      check: 'The attorney spot-checks cites before relying on the summary.',
      data: ['Transcripts', 'Documents'],
      before: `Deposition of Ray Collins (Pinnacle driver), 112 pages`,
      after: `SUMMARY BY TOPIC (draft; verify cites before use)

Hours before the collision
- Started his shift at 4:30 a.m.; collision was about 3:15 p.m.  14:3-12
- Took one 20-minute break, not logged  15:1-9

Phone use
- Phone was in a dash mount, "might have" checked navigation  41:18-42:6
- Denies texting while driving  42:7-15

Training
- No refresher training since hire in 2019  63:2-20`,
    },
  ],
  agency: [
    {
      id: 'renewals',
      task: 'Renewal follow-up',
      automation: 'Renewal emails from the expiring list',
      what: 'Takes the monthly expiring-policy list and drafts a personal renewal email for each account, flagging changes to ask about.',
      check: 'The account manager reviews each email before it is sent.',
      data: ['Expiring policy list', 'Account notes'],
      before: `Expiring in 45 days (from AMS export)
Hollis Bakery LLC   BOP + WC   exp 12/15   notes: added delivery van in May
Granite Ridge HOA   GL + D&O   exp 12/20   notes: board changed in Aug
P. Vance (personal) Home+Auto  exp 12/22   notes: teen driver turns 16 in Jan`,
      after: `To: Hollis Bakery LLC
Subject: Your business policies renew December 15

Hi Maria,

Your business owner's and workers' comp policies renew on December 15.
Before we shop the renewal, two quick questions:

- In May you added a delivery van. Is it still the only vehicle used
  for deliveries, and who drives it?
- Has your payroll or head count changed this year?

A short reply is all we need. We'll send options by December 1.

[2 more drafts: Granite Ridge HOA (asks about new board members for
D&O), P. Vance (asks about adding the new driver in January)]`,
    },
    {
      id: 'coi',
      task: 'Certificate of insurance requests',
      automation: 'Certificate request check',
      what: 'Reads the request, compares it with what the policy summary shows, and lists what can be issued and what needs the carrier.',
      check: 'A licensed person issues the certificate; nothing is issued automatically.',
      data: ['Request email', 'Policy summary'],
      before: `From: Brennan Construction (GC)
Need COI for Ortega Electric before they start Monday. Brennan
Construction as additional insured on GL, primary and non-contributory,
waiver of subrogation on GL and WC, 30-day notice of cancellation.

Policy summary on file: GL with blanket AI endorsement (written
contract), primary/non-contrib endorsement: yes. WC: no waiver found.`,
      after: `CERTIFICATE CHECK: Ortega Electric for Brennan Construction

Can be shown from the policy summary
- Additional insured on GL (blanket, requires written contract)
- Primary and non-contributory on GL
- Waiver of subrogation on GL (included in blanket endorsement)

Needs the carrier before issuing
- Waiver of subrogation on WC: no endorsement found
- 30-day notice of cancellation: confirm what the carrier provides

Draft reply to Brennan: we can issue today with the GL items above;
the WC waiver is being requested from the carrier.`,
    },
    {
      id: 'fnol',
      task: 'First notice of loss',
      automation: 'Claim intake summary',
      what: 'Turns a client\'s call or email about a loss into a clean first report for the carrier, with what is still missing.',
      check: 'The agent confirms details with the client before submitting.',
      data: ['Call notes or email', 'Policy number'],
      before: `Granite Ridge HOA called 11/3. Pipe burst in clubhouse kitchen sometime over weekend, found Sunday AM by maintenance guy (Lou). Water through to the community room, carpet + drywall, maybe the piano. They shut off water, called a dry-out company (ServPro?). Board president is Janet Kim 913-555-0148.`,
      after: `FIRST REPORT (draft)

Insured         Granite Ridge HOA
Policy          [GL/property policy number]
Loss            Burst pipe, clubhouse kitchen
Discovered      Sunday, November 2, by maintenance staff
Damage          Kitchen; water into community room carpet and drywall;
                piano possibly damaged
Steps taken     Water shut off; dry-out company called
Contact         Janet Kim, board president, 913-555-0148

Still needed
- Exact name of the dry-out company and their estimate
- Photos before cleanup
- Age and value of the piano`,
    },
    {
      id: 'quotes',
      task: 'Quote comparison',
      automation: 'Side-by-side quote summary',
      what: 'Lines up carrier quotes on premium, limits, deductibles and the exclusions that differ, in plain language for the client.',
      check: 'The agent confirms every figure against the quotes before presenting.',
      data: ['Carrier quotes'],
      before: `3 BOP quotes for Hollis Bakery (PDFs from carriers A, B, C)`,
      after: `                      Carrier A     Carrier B     Carrier C
Annual premium        $3,840        $3,410        $4,120
Building limit        $650,000      $650,000      $700,000
Deductible            $1,000        $2,500        $1,000
Spoilage coverage     $10,000       not included  $25,000
Employee dishonesty   $10,000       $5,000        $25,000

What differs most for a bakery
- Carrier B is cheapest but has no spoilage coverage, which matters
  if the walk-in cooler fails.
- Carrier C costs $280 more than A and raises spoilage to $25,000.`,
    },
    {
      id: 'newbiz',
      task: 'New business questionnaires',
      automation: 'Exposure summary and missing items',
      what: 'Reads a prospect\'s questionnaire and website notes and lists the exposures, the coverages to quote, and what is still missing.',
      check: 'The producer decides what to quote.',
      data: ['Questionnaire', 'Producer notes'],
      before: `Ortega Electric questionnaire: 6 employees, commercial and residential wiring, 2 vans, some solar panel installs "a few a year", subcontracts trenching. Revenue ~$1.1M.`,
      after: `EXPOSURES
- Commercial and residential electrical work
- Solar installation (roof work): ask how many jobs and what share of revenue
- Two vans used on job sites
- Subcontracted trenching: ask for subcontractor certificates

COVERAGES TO QUOTE
General liability, workers' comp, commercial auto, tools and
equipment, umbrella if GCs require higher limits

MISSING
- Payroll by class code
- Loss runs for the last 3 years
- Driver list with license numbers`,
    },
    {
      id: 'policycheck',
      task: 'Policy checking',
      automation: 'Policy against the application',
      what: 'Compares an issued policy with what was applied for and lists every difference for the account manager.',
      check: 'The account manager decides what to send back to the carrier.',
      data: ['Issued policy', 'Application'],
      before: `Application: Hollis Bakery BOP, building $650,000, deductible $1,000,
spoilage $10,000, additional insured: Pine St. Properties (landlord)
Issued policy received 12/18`,
      after: `DIFFERENCES FOUND
1. Deductible issued at $2,500; applied for $1,000
2. Landlord Pine St. Properties not listed as additional insured
3. Spoilage limit matches ($10,000)
4. Building limit matches ($650,000)

Suggested next step: ask the carrier to correct items 1 and 2 by
endorsement, backdated to the policy start.`,
    },
  ],
};

export const DEFAULT_PICKS = { law: ['intake', 'status', 'deadlines'], agency: ['renewals', 'coi', 'fnol'] };

/** The 30-day setup, week by week. */
export const WEEKS = [
  {
    title: 'Week 1: Map the work and set the rules',
    lj: ['Sit with the people who do each task now', 'Collect 10 real examples of each task', 'Draft your AI use policy'],
    office: ['Name one person who owns the setup', 'Pull the examples together', 'Decide who may use the tools'],
  },
  {
    title: 'Week 2: Set up the tools',
    lj: ['Configure accounts, permissions and admin settings', 'Build each automation around your own templates', 'Set where client information may and may not go'],
    office: ['Approve the policy', 'Share the templates you already use'],
  },
  {
    title: 'Week 3: Test on real work',
    lj: ['Run every automation on the real examples', 'Fix what the reviewers mark wrong', 'Write a one-page guide for each automation'],
    office: ['Reviewers mark up the drafts', 'Say which ones are ready'],
  },
  {
    title: 'Week 4: Train and hand over',
    lj: ['Short training on your three automations', 'Check in after the first week of real use'],
    office: ['Use them on live work', 'Keep a list of what to adjust'],
  },
];

/** Starting-template AI use policy. Plain text, adapted from the visitor's choices. */
export function policyText({ office, tool, names }) {
  const t = TOOLS.find((x) => x.id === tool) || TOOLS[0];
  const law = office === 'law';
  const org = law ? 'the firm' : 'the agency';
  const Org = law ? 'The firm' : 'The agency';
  const clients = law ? 'clients' : 'clients and prospects';
  const lines = [
    `AI USE POLICY (starting template)`,
    `A sample for ${org} to adapt. Not legal advice; have it reviewed before adopting.`,
    '',
    `1. Approved tools`,
    `   ${Org} uses ${t.plan} for work. Personal or free AI accounts may not be used for ${org}'s work.`,
    '',
    `2. Approved uses`,
    ...names.map((n) => `   - ${n}`),
    `   Other uses need approval from the setup owner.`,
    '',
    `3. Information that may be used`,
    `   Information about ${clients} may be used only in the approved tools and only for the approved uses above.`,
    '',
    `4. Information that may not be entered`,
    `   - Social Security, driver's license, bank and card numbers`,
    law ? `   - Anything a client has asked us not to share outside the firm` : `   - Medical information beyond what a claim report requires`,
    `   - Passwords or access codes`,
    '',
    `5. A person checks every output`,
    law
      ? `   No AI draft is sent to a client, court or other party until a lawyer has read it. Every date, citation and figure is checked against the source.`
      : `   No AI draft is sent to a client or carrier until a licensed person has read it. Coverage is never confirmed from an AI summary alone; check the policy.`,
    '',
    `6. Who to ask`,
    `   The setup owner answers questions and keeps this policy current.`,
  ];
  if (law) lines.splice(lines.indexOf('5. A person checks every output'), 0, `   Check your state's professional conduct rules and any ethics opinions on AI before relying on this section.`, '');
  return lines.join('\n');
}

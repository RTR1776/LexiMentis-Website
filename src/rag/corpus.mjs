/**
 * Document library for the "answers from your own documents" demo.
 * Ridgeline Mutual is fictional; every policy, matter, and person here is
 * invented. Each chunk is one section or one paragraph, the unit the
 * retrieval step ranks.
 */

const MANUAL = [
  ['M-1', 'Reserves', 'Set the initial indemnity and expense reserves within 30 days of receiving a lawsuit. Review every open litigated reserve at least every 90 days and whenever defense counsel reports a material change in liability, damages, or venue. Document the reason for each change in the claim notes.'],
  ['M-2', 'Settlement authority', 'Adjusters may settle litigated claims up to $25,000. Settlements from $25,001 to $50,000 need the claims supervisor. Settlements over $50,000 need written approval from the litigation manager and a current evaluation from defense counsel dated within 60 days. Settlements over $250,000 also need the Claims Committee.'],
  ['M-3', 'Recorded statements', 'Take a recorded statement from the insured within 10 days of first notice. Never contact a claimant who is represented by an attorney; all communication goes through claimant\'s counsel. Unrepresented claimants may be asked for a recorded statement only after being told it is being recorded.'],
  ['M-4', 'Referral to defense counsel', 'Assign panel counsel within 5 business days of receiving suit papers. Send the assignment letter, the claim file, coverage position, and the approved staffing plan. Defense counsel must acknowledge the assignment within 2 business days.'],
  ['M-5', 'Coverage positions', 'If any part of the claim may not be covered, send a reservation of rights letter to the insured before or at the same time as assigning defense counsel. Coverage questions go to coverage counsel, never to panel defense counsel.'],
  ['M-6', 'Exposure above policy limits', 'When a demand or a defense evaluation suggests exposure above the policy limits, send the insured an excess exposure letter within 10 days, advising that they may retain personal counsel at their own expense. Notify the litigation manager the same day.'],
  ['M-7', 'Experts', 'Defense counsel must obtain the litigation manager\'s written approval before retaining any expert. The request states the expert\'s field, the issue, and a budget. Challenges to an opposing expert under Daubert or a state equivalent also need the litigation manager\'s approval before filing.'],
  ['M-8', 'Mediation', 'Ridgeline attends every mediation with settlement authority present or reachable by phone. Defense counsel sends a mediation report at least 14 days before the session with a verdict range and a recommended settlement range.'],
  ['M-9', 'Special Investigations Unit', 'Refer a claim to the Special Investigations Unit within 5 business days when a red flag for fraud appears, such as treatment that does not match the reported injury, a prior claim history the claimant did not disclose, or inconsistent accounts of the accident. Continue handling the claim while SIU reviews it.'],
  ['M-10', 'Subrogation', 'Identify subrogation potential at first notice. Send a notice of subrogation interest to the responsible party within 30 days of payment. Claims with recovery potential over $10,000 go to the recovery unit.'],
  ['M-11', 'Reinsurance reporting', 'Report any litigated claim with incurred loss over $500,000, any wrongful death claim, and any claim with a demand at or above the policy limits to reinsurance within 30 days.'],
  ['M-12', 'Closing a litigated file', 'Close the file within 30 days of final payment or dismissal. Confirm all defense invoices are paid, reserves are released, and the subrogation status is recorded.'],
];

const REPORTS = [
  ['Delgado v. Prairie Line Logistics', 'Harlan, Pruitt & Moss', [
    'Status, October 2026. Plaintiff alleges our insured\'s tractor-trailer rear-ended her vehicle on I-70 in October 2025. Liability is disputed: our driver says plaintiff changed lanes abruptly. Written discovery is complete; plaintiff\'s deposition is set for November 18.',
    'Plaintiff disclosed an accident reconstructionist whose speed estimate relies on a crush analysis we believe is unreliable. With the litigation manager\'s approval, we will file a Daubert motion to exclude his opinion by December 15.',
    'Evaluation: verdict range $180,000 to $420,000 if the reconstructionist testifies. We recommend increasing the indemnity reserve from $150,000 to $225,000. Mediation is scheduled for January 21, 2027.',
  ]],
  ['Okonkwo v. Ridgeline Mutual insured Brightway Grocers', 'Castellan Reid', [
    'Status, October 2026. Plaintiff slipped on a wet floor near the produce section. Store video shows a warning cone placed four minutes before the fall. Plaintiff claims a torn rotator cuff.',
    'We have retained no experts. Plaintiff\'s treating surgeon will testify on causation. Discovery closes March 1.',
    'Evaluation: defense verdict likely given the video. Current reserve of $40,000 is adequate. Plaintiff has demanded $95,000; we recommend offering $15,000 at mediation on February 4.',
  ]],
  ['Haverford Estate v. Copperline Builders', 'Merriweather & Kahn', [
    'Status, September 2026. Wrongful death claim arising from a scaffold collapse. Our insured was the general contractor. Co-defendant scaffold supplier has tendered its defense to us under the subcontract.',
    'Plaintiff\'s engineering expert attributes the collapse to missing base plates. Our engineer agrees base plates were missing but places responsibility on the scaffold supplier. We do not recommend a Daubert challenge; the expert is qualified and his method is standard.',
    'Evaluation: exposure exceeds the $1,000,000 policy limit if the jury apportions fault mainly to our insured. We recommend the excess exposure letter go to the insured now and that the reserve be set at the limit.',
  ]],
  ['Pruitt v. Sandhill Transport', 'Okafor Lindqvist', [
    'Status, October 2026. Two-vehicle collision at an intersection in Wichita. Plaintiff alleges a mild traumatic brain injury. Liability is clear against our driver, who ran a red light.',
    'Plaintiff\'s neuropsychologist diagnoses cognitive deficits based on testing six months after the accident. We have asked the litigation manager to approve a defense neuropsychologist with a $12,000 budget.',
    'Evaluation: damages are the only issue. Verdict range $250,000 to $600,000. We recommend increasing the reserve to $350,000 and early mediation in January.',
  ]],
  ['Linwood v. Tallgrass Apartments', 'Ashgrove Dunn', [
    'Status, August 2026. Tenant alleges a fall on an icy exterior stairway. Our insured\'s maintenance log shows salting at 6 a.m.; the fall was at 7:40 a.m. during continuing freezing rain.',
    'Plaintiff\'s premises expert opines that the handrail height violated code. Our review found the handrail was replaced in 2024 and meets code; we will depose the expert rather than file a Daubert motion.',
    'Evaluation: comparative fault likely. Reserve of $60,000 is adequate. No mediation is scheduled yet.',
  ]],
  ['Mercer v. Prairie Line Logistics', 'Harlan, Pruitt & Moss', [
    'Status, October 2026. Cargo shifted during a turn and the trailer rolled, striking plaintiff\'s pickup. Plaintiff had a prior back surgery in 2021.',
    'Plaintiff\'s life care planner projects $1.1 million in future care. We have the litigation manager\'s approval to retain a physiatrist and a life care planner with a combined budget of $28,000. The opposing life care plan relies on treatment no physician has prescribed; we will challenge it under Daubert once our experts report.',
    'Evaluation: liability is probable. With the prior surgery, the verdict range is $400,000 to $900,000. We recommend increasing the reserve to $600,000 and reporting the claim to reinsurance.',
  ]],
  ['Saldana v. Bluestem Home Health', 'Vance & Abernathy', [
    'Status, September 2026. Employment claim: a former nurse alleges retaliation for reporting staffing shortages. The EEOC issued a right-to-sue letter in May.',
    'Written discovery is underway. Our insured\'s HR file supports a performance-based termination, but two supervisors\' emails discuss the plaintiff\'s complaints near the termination date.',
    'Evaluation: verdict range $75,000 to $250,000 plus fee shifting. Mediation is set for January 9, 2027. We recommend settlement authority of $90,000.',
  ]],
  ['Arnett v. Ridgeline Mutual insured Kessler Farms', 'Pellham Vargas', [
    'Status, October 2026. Plaintiff was injured when a grain auger restarted during maintenance. Our insured says the lockout procedure was posted; plaintiff says no one trained him on it.',
    'Plaintiff is an employee of a contractor, not of our insured, so the workers\' compensation bar does not apply to his claim against our insured.',
    'Evaluation: verdict range $300,000 to $700,000. We recommend the reserve stay at $400,000 until plaintiff\'s deposition in December.',
  ]],
  ['Thibodeaux v. Northline Fitness', 'Sutter & Nakamura', [
    'Status, September 2026. Plaintiff alleges a treadmill belt stopped suddenly. Maintenance records show the machine was serviced two days earlier.',
    'Plaintiff has not disclosed experts. Our biomechanical engineer has inspected the treadmill and found no defect.',
    'Evaluation: defense verdict likely. Plaintiff\'s counsel has asked about dismissal in exchange for a waiver of costs; we recommend accepting.',
  ]],
  ['Rourke v. Plainsview Logistics', 'Graylock Hughes', [
    'Status, October 2026. Forklift struck a delivery driver at our insured\'s dock. Plaintiff\'s medical bills total $86,000 to date.',
    'Plaintiff has told the treating physicians a different account of the accident than he gave in his recorded statement, and his gym membership shows workouts during claimed total disability. We have referred these facts to the adjuster for possible SIU review.',
    'Evaluation: verdict range $120,000 to $300,000. We recommend holding the reserve at $175,000 pending SIU review. Mediation is planned for late January.',
  ]],
];

const GUIDELINE_CHUNKS = [
  ['G-1.1', 'Invoices', 'Submit one invoice per matter per month in LEDES 1998B format, referencing the Ridgeline claim number. Every time entry must carry a valid UTBMS litigation task code and activity code.'],
  ['G-1.3', 'Invoices', 'Each line\'s amount must equal hours times rate. Lines with arithmetic errors are returned unpaid. Do not bill the same work twice; duplicate lines are removed.'],
  ['G-2', 'Rates', 'Approved hourly rates by timekeeper class: Partner $250, Associate $190, Paralegal $105. Rates above the approved rate are reduced to the approved rate. Rate increases need Ridgeline\'s written approval before the work is done.'],
  ['G-3.1', 'Time entries', 'Bill in increments of 0.1 hour. Each entry must state the task performed, its subject, and its purpose. Entries such as "review documents," "research," or "work on file" with no more detail will be reduced.'],
  ['G-3.3', 'Block billing', 'Block billing is not allowed. Block billing means putting several different tasks in one entry under one total time. Bill each task separately with its own time.'],
  ['G-3.4', 'Daily hours', 'No timekeeper may bill more than 10.0 hours in one day unless Ridgeline approved it in advance. Task and activity codes must match the work described.'],
  ['G-4.1', 'Staffing', 'Staff the matter with one partner, one associate, and one paralegal unless Ridgeline approves more. Only one attorney may bill for attending a deposition, hearing, mediation, or meeting unless Ridgeline approved additional attendance in advance.'],
  ['G-4.3', 'Internal conferences and training', 'Conferences between attorneys, paralegals, or staff within the firm are not billable. Time for a newly assigned timekeeper to get up to speed, and time spent training firm personnel, is not billable.'],
  ['G-5.1', 'Non-billable work', 'Administrative and clerical work is overhead and not billable, whoever performs it: scheduling, calendaring, organizing files, indexing, copying, data entry. Preparing or reviewing invoices is not billable.'],
  ['G-5.3', 'Travel', 'Travel time is billed at 50% of the approved rate. Travel of less than 50 miles each way is not billable.'],
  ['G-6', 'Legal research', 'No more than 3.0 hours of legal research may be billed on a matter without Ridgeline\'s prior written approval. Research on basic law an experienced practitioner should know is not billable.'],
  ['G-7.1', 'Reductions', 'Standard reductions: vague narrative 50%; block billing 50%; excess attendance, internal conferences, onboarding or training 100%; administrative or billing work 100%; rate above approved reduced to the approved rate; travel above 50% reduced to 50%; research beyond approved hours 100% of the excess.'],
  ['G-7.2', 'Appeals', 'Counsel may appeal a reduction in writing within 30 days.'],
];

export const DOCS = [
  { id: 'manual', title: 'Claims Handling Manual (Litigated Claims)', kind: 'Manual' },
  { id: 'guidelines', title: 'Litigation Management and Billing Guidelines', kind: 'Guidelines' },
  { id: 'reports', title: 'Defense status reports, fall 2026', kind: 'Reports' },
];

export const CHUNKS = [
  ...MANUAL.map(([id, heading, text]) => ({ id, doc: 'manual', heading: `§${id.slice(2)} ${heading}`, text })),
  ...GUIDELINE_CHUNKS.map(([id, heading, text]) => ({ id, doc: 'guidelines', heading: `§${id.slice(2)} ${heading}`, text })),
  ...REPORTS.flatMap(([matter, firm, paras], i) =>
    paras.map((text, j) => ({ id: `R-${i + 1}.${j + 1}`, doc: 'reports', heading: `${matter} (${firm}), para. ${j + 1}`, matter, text }))),
];

/**
 * Preset questions with the hand-written answer and the chunks that support it.
 * `gold` empty means the documents don't answer it.
 */
export const QUESTIONS = [
  { id: 'q1', q: 'What approvals do we need before settling a lawsuit for more than $50,000?', gold: ['M-2'], answer: 'Written approval from the litigation manager, plus a defense counsel evaluation dated within the last 60 days. Above $250,000, the Claims Committee must also approve.' },
  { id: 'q2', q: 'Which defense reports mention a Daubert challenge?', gold: ['R-1.2', 'R-3.2', 'R-5.2', 'R-6.2'], answer: 'Four. Delgado and Mercer (both Harlan, Pruitt & Moss) plan Daubert challenges. Haverford Estate and Linwood discuss one and recommend against filing.' },
  { id: 'q3', q: 'How many hours of legal research can panel counsel bill without asking first?', gold: ['G-6'], answer: 'Up to 3.0 hours per matter. More needs Ridgeline\'s prior written approval.' },
  { id: 'q4', q: 'How often should a litigated reserve be reviewed?', gold: ['M-1'], answer: 'At least every 90 days, and whenever defense counsel reports a material change in liability, damages, or venue.' },
  { id: 'q5', q: 'A bill lumps several tasks into one time entry. How much do we cut?', gold: ['G-3.3', 'G-7.1'], answer: 'That is block billing, which the guidelines prohibit. The standard reduction is 50% of the entry.' },
  { id: 'q6', q: 'Which matters have mediation scheduled in January?', gold: ['R-1.3', 'R-4.3', 'R-7.3', 'R-10.3'], answer: 'Delgado (January 21), Saldana (January 9), and, without a date yet, Pruitt (early January) and Rourke (late January).' },
  { id: 'q7', q: 'Can defense counsel hire an expert witness on their own?', gold: ['M-7'], answer: 'No. They need the litigation manager\'s written approval first, with the expert\'s field, the issue, and a budget.' },
  { id: 'q8', q: 'Can our adjuster call the claimant directly if she has a lawyer?', gold: ['M-3'], answer: 'No. A represented claimant is never contacted directly; everything goes through her attorney.' },
  { id: 'q9', q: 'What do we do when a case could be worth more than the policy limits?', gold: ['M-6'], answer: 'Send the insured an excess exposure letter within 10 days, telling them they may hire personal counsel at their own expense, and notify the litigation manager the same day.' },
  { id: 'q10', q: 'Do we pay for a lawyer\'s drive time?', gold: ['G-5.3'], answer: 'At 50% of the approved rate, and not at all for trips under 50 miles each way.' },
  { id: 'q11', q: 'Which reports recommend raising the reserve?', gold: ['R-1.3', 'R-3.3', 'R-4.3', 'R-6.3'], answer: 'Delgado (to $225,000), Haverford Estate (to the $1,000,000 limit), Pruitt (to $350,000), and Mercer (to $600,000).' },
  { id: 'q12', q: 'When should a claim go to the fraud unit?', gold: ['M-9'], answer: 'Within 5 business days of a fraud red flag, such as treatment that doesn\'t match the injury, undisclosed prior claims, or inconsistent accounts. Handling continues during the review.' },
  { id: 'q13', q: 'Does our policy cover punitive damages in Kansas?', gold: [], answer: 'The documents don\'t say. The manual sends coverage questions to coverage counsel, not to panel defense counsel.' },
  { id: 'q14', q: 'What hourly rate do we pay expert witnesses?', gold: [], answer: 'The documents don\'t set one. Expert requests carry a budget that the litigation manager approves case by case.' },
  { id: 'q15', q: 'Can two lawyers from the firm both bill for the same deposition?', gold: ['G-4.1'], answer: 'Only one attorney may bill for attending, unless Ridgeline approved additional attendance in advance.' },
  { id: 'q16', q: 'How long does a firm have to dispute a bill reduction?', gold: ['G-7.2'], answer: '30 days, in writing.' },
  { id: 'q17', q: 'Which claims should be reported to our reinsurers?', gold: ['M-11', 'R-6.3', 'R-3.1'], answer: 'Litigated claims with incurred loss over $500,000, wrongful death claims, and claims with a demand at or above the limits, within 30 days. Mercer\'s counsel recommends reporting it, and Haverford Estate is a wrongful death claim.' },
  { id: 'q18', q: 'What happens if a firm charges more than its agreed hourly price?', gold: ['G-2'], answer: 'The rate is reduced to the approved rate. Increases need Ridgeline\'s written approval before the work is done.' },
];

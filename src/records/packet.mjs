/**
 * Synthetic workers' compensation medical packet for the records demo.
 * Every person, provider, and record is invented. The same claim is written
 * twice, once on Kansas conventions and once on Missouri conventions; only
 * the pages that differ by state have two versions.
 *
 * Page quality: clean | scan (rough fax/scan, OCR errors left in) | handwritten | duplicate
 * The answer key (`key`) is the hand-checked chronology for each page.
 */

export const CLAIMANT = {
  name: 'Teresa Alvarado',
  dob: '02/17/1982',
  employer: 'Prairie Line Logistics, LLC',
  job: 'Warehouse order selector',
  injury: 'Right knee twisted stepping off a pallet jack',
  doi: '2026-03-09',
};

export const STATES = {
  ks: {
    label: 'Kansas',
    claim: 'KS-WC-26-30418',
    venue: 'Kansas Division of Workers Compensation',
    employerForm: 'Employer\'s Report of Accident',
    city: 'Lenexa, Kansas',
  },
  mo: {
    label: 'Missouri',
    claim: 'MO-WC-26-77152',
    venue: 'Missouri Division of Workers\' Compensation',
    employerForm: 'Report of Injury (Form WC-1)',
    city: 'Kansas City, Missouri',
  },
};

/** Differences the demo explains, with the source for each. */
export const STATE_NOTES = [
  {
    topic: 'How the permanent rating is stated',
    ks: 'Impairment of the scheduled member using the AMA Guides, Sixth Edition (injuries on or after Jan 1, 2015).',
    mo: 'A physician-certified percentage of permanent partial disability, usually stated "at the 160-week level" for the knee. No edition of the AMA Guides is required by statute.',
    sources: [
      ['K.S.A. 44-510d', 'https://kslegislature.org/li/b2021_22/statute/044_000_0000_chapter/044_005_0000_article/044_005_0010d_section/044_005_0010d_k/'],
      ['RSMo 287.190', 'https://revisor.mo.gov/main/OneChapter.aspx?chapter=287'],
    ],
  },
  {
    topic: 'Weeks on the schedule for a knee',
    ks: 'Rated to the leg: 200 weeks.',
    mo: 'Leg at or above the knee: 160 weeks.',
    sources: [
      ['K.S.A. 44-510d', 'https://kslegislature.org/li/b2021_22/statute/044_000_0000_chapter/044_005_0000_article/044_005_0010d_section/044_005_0010d_k/'],
      ['RSMo 287.190', 'https://revisor.mo.gov/main/OneChapter.aspx?chapter=287'],
    ],
  },
  {
    topic: 'Prior condition of the same knee',
    ks: 'An award is reduced by preexisting functional impairment to the same body part. In this sample the IME finds none ratable.',
    mo: 'An award is reduced by the share of disability from a preexisting condition. In this sample the IME apportions 1% to the 2017 episode.',
    sources: [
      ['K.S.A. 44-501(e)', 'https://ksrevisor.gov/statutes/chapters/ch44/044_005_0001.html'],
      ['RSMo 287.190.6(3)', 'https://revisor.mo.gov/main/OneChapter.aspx?chapter=287'],
    ],
  },
  {
    topic: 'Employer\'s first report',
    ks: 'Employer\'s Report of Accident.',
    mo: 'Report of Injury (Form WC-1).',
    sources: [
      ['Kansas forms', 'https://forms.justia.com/kansas/workers-compensation'],
      ['Missouri DWC', 'https://labor.mo.gov/dwc/injured-workers/file-claim'],
    ],
  },
  {
    topic: 'Causation standard in the opinions',
    ks: 'The accident must be the "prevailing factor" (the primary factor) causing the injury.',
    mo: 'Also "prevailing factor." The same question, asked the same way, so the extraction looks for the same words.',
    sources: [
      ['K.S.A. 44-508', 'https://kslegislature.gov/li_2022/s/statute/044_000_0000_chapter/044_005_0000_article/044_005_0008_section/044_005_0008_k.pdf'],
      ['RSMo 287.020', 'https://revisor.mo.gov/main/OneChapter.aspx?chapter=287'],
    ],
  },
];

const page = (p) => p;

/** Build the packet for one state. */
export function buildPacket(state) {
  const S = STATES[state];
  const ks = state === 'ks';
  const pages = [
    page({
      quality: 'clean',
      text: ks
        ? `KANSAS DIVISION OF WORKERS COMPENSATION
EMPLOYER'S REPORT OF ACCIDENT

Employer: Prairie Line Logistics, LLC, 14400 W. 99th St., Lenexa, KS
Employee: Teresa Alvarado        Date of birth: 02/17/1982
Occupation: Warehouse order selector
Date of accident: 03/09/2026     Time: 2:40 PM
Date employer notified: 03/09/2026
Description: Employee stepped down from pallet jack platform, right foot
caught on pallet edge, twisted right knee. Reported pain and swelling.
Part of body: Right knee
Medical treatment: Emergency room, St. Brigid Medical Center
Date report prepared: 03/10/2026   Prepared by: L. Ruiz, HR Manager`
        : `MISSOURI DIVISION OF WORKERS' COMPENSATION
REPORT OF INJURY (FORM WC-1)

Employer: Prairie Line Logistics, LLC, 8100 E. Front St., Kansas City, MO
Employee: Teresa Alvarado        Date of birth: 02/17/1982
Occupation: Warehouse order selector
Date of injury: 03/09/2026       Time: 2:40 PM
Date employer notified: 03/09/2026
Description: Employee stepped down from pallet jack platform, right foot
caught on pallet edge, twisted right knee. Reported pain and swelling.
Part of body: Right knee
Medical treatment: Emergency room, St. Brigid Medical Center
Date report prepared: 03/10/2026   Prepared by: L. Ruiz, HR Manager`,
      key: { date: '2026-03-10', type: 'Employer report', provider: 'Prairie Line Logistics', summary: `${S.employerForm}: right knee twisted stepping off a pallet jack on 03/09/2026; reported the same day.` },
    }),
    page({
      quality: 'clean',
      text: `ST. BRIGID MEDICAL CENTER - EMERGENCY DEPARTMENT
Patient: Alvarado, Teresa   DOB: 02/17/1982
Date of service: 03/09/2026   Arrival: 16:12
Attending: Mark Delaney, MD

Chief complaint: Right knee pain after twisting injury at work today.
HPI: 44 y/o female stepped off a pallet jack, foot caught, knee twisted.
Immediate pain medial knee, able to bear weight with difficulty.
Exam: Mild effusion right knee. Medial joint line tenderness. Ligaments
stable. Neurovascularly intact.
Imaging: X-ray right knee, see report.
Assessment: Right knee sprain, possible internal derangement.
Plan: Knee immobilizer, crutches, ibuprofen. Follow up with occupational
medicine in 2-3 days. Off work until seen.`,
      key: { date: '2026-03-09', type: 'Emergency', provider: 'St. Brigid Medical Center ED (Mark Delaney, MD)', summary: 'Right knee sprain, possible internal derangement; medial joint line tenderness, mild effusion. Immobilizer and crutches; off work until seen by occupational medicine.', restriction: 'Off work' },
    }),
    page({
      quality: 'clean',
      text: `ST. BRIGID MEDICAL CENTER - RADIOLOGY
Patient: Alvarado, Teresa   DOB: 02/17/1982
Exam: XR KNEE RIGHT 3 VIEWS   Exam date: 03/09/2026
Ordering: Mark Delaney, MD

Findings: No acute fracture or dislocation. Small joint effusion.
Joint spaces preserved. No loose bodies.
IMPRESSION: No fracture. Small effusion.
Reading radiologist: Anita Sorensen, MD`,
      key: { date: '2026-03-09', type: 'Imaging', provider: 'St. Brigid Radiology (Anita Sorensen, MD)', summary: 'Right knee X-ray: no fracture, small effusion.' },
    }),
    page({
      quality: 'scan',
      text: `HEARTLAND OCCUPATI0NAL HEALTH
Patient: Alvarad0, Teresa    Emp1oyer: Prairie Line Logistics
Date of serv1ce: O3/11/2026
Provider: Priya Raman, MD

S: R knee pain since work injury 3/9. Catching sensation x2. Using crutches.
O: Antalgic gait. Effusion +. Med joint 1ine tender. McMurray + medially.
A: R knee medial meniscus tear suspected.
P: Continue immobi1izer prn, PT deferred. Restrictions per work status form.
Recheck 2 weeks, MRI if mechanica1 symptoms persist.`,
      key: { date: '2026-03-11', type: 'Office note', provider: 'Heartland Occupational Health (Priya Raman, MD)', summary: 'Suspected right medial meniscus tear: effusion, joint line tenderness, positive McMurray. Restrictions per work status form; recheck in 2 weeks.' },
    }),
    page({
      quality: 'handwritten',
      text: `Heartland Occupational Health - WORK STATUS
Pt: T. Alvarado     Date: 3/11/26
[x] Modified duty
 - Seated work only
 - No squatting, kneeling, climbing
 - Lift / carry max 10 lb
 - Crutches as needed
Next visit: 3/25/26        P. Raman MD`,
      key: { date: '2026-03-11', type: 'Work status', provider: 'Heartland Occupational Health (Priya Raman, MD)', summary: 'Modified duty: seated work only; no squatting, kneeling, or climbing; lift 10 lb max.', restriction: 'Seated work, lift 10 lb max, no squat/kneel/climb' },
    }),
    page({
      quality: 'clean',
      text: `HEARTLAND OCCUPATIONAL HEALTH
Patient: Alvarado, Teresa   Visit date: 03/25/2026
Provider: Priya Raman, MD

Ms. Alvarado reports two episodes of the knee locking this week and
giving way on stairs. Swelling improved. Off crutches.
Exam: Trace effusion. Positive McMurray medially. Full extension, flexion
to 110 degrees.
Assessment: Right knee internal derangement with mechanical symptoms.
Plan: MRI right knee. Continue same restrictions. Orthopedic referral
after MRI.`,
      key: { date: '2026-03-25', type: 'Office note', provider: 'Heartland Occupational Health (Priya Raman, MD)', summary: 'Locking and giving way; MRI ordered and orthopedic referral to follow. Same restrictions.' },
    }),
    page({
      quality: 'clean',
      text: `MIDWEST IMAGING CENTER
Patient: Alvarado, Teresa   DOB: 02/17/1982
Exam: MRI RIGHT KNEE WITHOUT CONTRAST   Exam date: 03/31/2026
History: Work injury. Date of injury: 03/08/2026. Locking.

Findings: Complex tear of the posterior horn of the medial meniscus
extending to the inferior articular surface. Mild chondromalacia of the
medial femoral condyle. Cruciate and collateral ligaments intact.
Small joint effusion.
IMPRESSION:
1. Complex tear, posterior horn medial meniscus.
2. Mild medial compartment chondromalacia.
Radiologist: Owen Brandt, MD`,
      key: { date: '2026-03-31', type: 'Imaging', provider: 'Midwest Imaging Center (Owen Brandt, MD)', summary: 'MRI: complex tear of the posterior horn of the medial meniscus; mild medial chondromalacia; ligaments intact.', flag: 'Gives the date of injury as 03/08/2026; every other record says 03/09/2026.' },
    }),
    page({
      quality: 'clean',
      text: `MID-PLAINS ORTHOPEDICS
Patient: Alvarado, Teresa   Date of service: 04/14/2026
Provider: Neil Haskins, MD (authorized treating physician)

History: Injured 03/09/2026 at work stepping off a pallet jack. Denies
any prior injury or treatment to the right knee.
Exam: Positive McMurray and joint line tenderness medially. Stable
ligaments. Flexion 115.
MRI reviewed: complex posterior horn medial meniscus tear.
Assessment: Right knee medial meniscus tear.
Causation: Within a reasonable degree of medical certainty, the work
accident of 03/09/2026 is the prevailing factor causing the meniscal tear
and the need for treatment.
Plan: Right knee arthroscopy with partial medial meniscectomy. Sedentary
restrictions until surgery.`,
      key: { date: '2026-04-14', type: 'Office note', provider: 'Mid-Plains Orthopedics (Neil Haskins, MD)', summary: 'Authorized treating physician: medial meniscus tear; recommends arthroscopic partial medial meniscectomy. Sedentary until surgery.', opinion: { kind: 'Causation', text: 'Work accident of 03/09/2026 is the prevailing factor causing the tear and the need for treatment.' }, restriction: 'Sedentary', flag: 'Patient denies prior right knee treatment; a 2017 physical therapy record for the right knee is in the packet.' },
    }),
    page({
      quality: 'clean',
      text: `MID-PLAINS SURGERY CENTER - OPERATIVE REPORT
Patient: Alvarado, Teresa   Date of surgery: 05/04/2026
Surgeon: Neil Haskins, MD
Preoperative diagnosis: Right knee medial meniscus tear.
Postoperative diagnosis: Same, with grade 2 chondromalacia medial femoral
condyle.
PROCEDURE PERFORMED: Right knee arthroscopy, partial medial
meniscectomy, chondroplasty medial femoral condyle.
Findings: Complex tear posterior horn medial meniscus, resected to a
stable rim (approximately 25% of the posterior horn). Grade 2 changes
medial femoral condyle, debrided. Lateral compartment normal.
Complications: None. Discharged home same day.`,
      key: { date: '2026-05-04', type: 'Operative', provider: 'Mid-Plains Surgery Center (Neil Haskins, MD)', summary: 'Arthroscopic partial medial meniscectomy and chondroplasty; about 25% of the posterior horn resected; grade 2 chondromalacia.' },
    }),
    page({
      quality: 'clean',
      text: `MID-PLAINS ORTHOPEDICS
Patient: Alvarado, Teresa   Date of service: 05/12/2026
Provider: Neil Haskins, MD

Post-op day 8. Portals healing, sutures removed. Mild swelling.
Flexion 90 degrees.
Plan: Begin physical therapy 2-3 times weekly. Off work for 2 weeks,
then seated work only.`,
      key: { date: '2026-05-12', type: 'Office note', provider: 'Mid-Plains Orthopedics (Neil Haskins, MD)', summary: 'Post-op day 8, sutures out; start physical therapy. Off work 2 weeks, then seated work.', restriction: 'Off work 2 weeks, then seated work' },
    }),
    page({
      quality: 'clean',
      text: `PRAIRIE SPORTS PHYSICAL THERAPY - INITIAL EVALUATION
Patient: Alvarado, Teresa   Date of service: 05/14/2026
Therapist: Jenna Morrow, PT, DPT
Diagnosis: S/p right knee partial medial meniscectomy 05/04/2026.

ROM: 5 to 95 degrees. Quad lag present. Pain 5/10.
Goals: Full ROM, independent stairs, return to warehouse work.
Plan: 3x/week for 8 weeks.`,
      key: { date: '2026-05-14', type: 'Physical therapy', provider: 'Prairie Sports Physical Therapy (Jenna Morrow, PT)', summary: 'PT evaluation: range 5 to 95 degrees, quad lag, pain 5/10. Plan 3x weekly for 8 weeks.' },
    }),
    page({
      quality: 'clean',
      text: `PRAIRIE SPORTS PHYSICAL THERAPY - PROGRESS NOTE
Patient: Alvarado, Teresa   Date of service: 06/11/2026
Therapist: Jenna Morrow, PT, DPT

Visits to date: 12. ROM 0 to 125 degrees. Quad strength 4/5.
Pain 3/10 with stairs. Squatting limited to partial depth.
Plan: Continue 2x/week, add work simulation.`,
      key: { date: '2026-06-11', type: 'Physical therapy', provider: 'Prairie Sports Physical Therapy (Jenna Morrow, PT)', summary: 'After 12 visits: range 0 to 125, quad strength 4/5, pain 3/10 on stairs; partial squat.' },
    }),
    page({
      quality: 'clean',
      text: `MID-PLAINS ORTHOPEDICS
Patient: Alvarado, Teresa   Date of service: 06/23/2026
Provider: Neil Haskins, MD

Doing well with therapy. Occasional medial ache after long shifts.
Exam: No effusion. Flexion 125. Stable.
Work status: Return to work with restrictions: no squatting or kneeling,
lift max 35 lb, may stand and walk as tolerated.
Continue PT 4 more weeks.`,
      key: { date: '2026-06-23', type: 'Office note', provider: 'Mid-Plains Orthopedics (Neil Haskins, MD)', summary: 'Improving. Return to work: no squatting or kneeling, lift 35 lb max.', restriction: 'No squat/kneel, lift 35 lb max' },
    }),
    page({
      quality: 'duplicate',
      text: `PRAIRIE SPORTS PHYSICAL THERAPY - PROGRESS NOTE
Patient: Alvarado, Teresa   Date of service: 06/11/2026
Therapist: Jenna Morrow, PT, DPT

Visits to date: 12. ROM 0 to 125 degrees. Quad strength 4/5.
Pain 3/10 with stairs. Squatting limited to partial depth.
Plan: Continue 2x/week, add work simulation.
-- FAX 06/15/2026 09:42 FROM PRAIRIE SPORTS PT PAGE 2/2 --`,
      key: { date: '2026-06-11', type: 'Physical therapy', provider: 'Prairie Sports Physical Therapy (Jenna Morrow, PT)', summary: 'Duplicate (fax copy) of the 06/11/2026 progress note.', duplicateOf: 12 },
    }),
    page({
      quality: 'clean',
      text: `PRAIRIE SPORTS PHYSICAL THERAPY - DISCHARGE SUMMARY
Patient: Alvarado, Teresa   Date of service: 07/21/2026
Therapist: Jenna Morrow, PT, DPT

Visits: 24. ROM 0 to 135 degrees. Quad strength 5-/5.
Able to squat to 90 degrees with mild medial discomfort. Kneeling
tolerated briefly. Lifting 50 lb floor to waist with good mechanics.
Discharged to home exercise program.`,
      key: { date: '2026-07-21', type: 'Physical therapy', provider: 'Prairie Sports Physical Therapy (Jenna Morrow, PT)', summary: 'Discharged after 24 visits: range 0 to 135, strength 5-/5, squats to 90 degrees, lifts 50 lb.' },
    }),
    page({
      quality: 'clean',
      text: ks
        ? `MID-PLAINS ORTHOPEDICS
Patient: Alvarado, Teresa   Date of service: 08/24/2026
Provider: Neil Haskins, MD (authorized treating physician)

Final visit. Full range of motion, no effusion, stable knee. Mild medial
tenderness. Completed therapy and home program.
Maximum medical improvement: reached as of today, 08/24/2026.
Impairment: Using the AMA Guides to the Evaluation of Permanent
Impairment, Sixth Edition, 4% impairment of the right lower extremity.
Permanent restrictions: avoid repetitive kneeling.
Future medical: anti-inflammatories as needed; return if mechanical
symptoms recur.`
        : `MID-PLAINS ORTHOPEDICS
Patient: Alvarado, Teresa   Date of service: 08/24/2026
Provider: Neil Haskins, MD (authorized treating physician)

Final visit. Full range of motion, no effusion, stable knee. Mild medial
tenderness. Completed therapy and home program.
Maximum medical improvement: reached as of today, 08/24/2026.
Permanent partial disability: 10% of the right knee at the 160-week
level, within a reasonable degree of medical certainty.
Permanent restrictions: avoid repetitive kneeling.
Future medical: anti-inflammatories as needed; return if mechanical
symptoms recur.`,
      key: {
        date: '2026-08-24', type: 'Office note', provider: 'Mid-Plains Orthopedics (Neil Haskins, MD)',
        summary: 'Maximum medical improvement on 08/24/2026. Permanent restriction: avoid repetitive kneeling.',
        restriction: 'Full duty, avoid repetitive kneeling',
        opinion: { kind: 'MMI and rating', text: ks ? 'MMI 08/24/2026; 4% right lower extremity impairment (AMA Guides, 6th Ed.).' : 'MMI 08/24/2026; 10% PPD of the right knee at the 160-week level.' },
        rating: ks ? { pct: 4, basis: 'AMA Guides 6th Ed., lower extremity', weeks: 200 } : { pct: 10, basis: '160-week level', weeks: 160 },
      },
    }),
    page({
      quality: 'clean',
      text: `ST. BRIGID MEDICAL CENTER - BILLING STATEMENT
Account: 4471-0093   Patient: Alvarado, Teresa   Employer: Prairie Line Logistics
03/09/2026  ED visit level 4            CPT 99284    $1,842.00
03/09/2026  XR knee 3 views             CPT 73562      $312.00
Adjustments (fee schedule)                          -$1,107.40
Balance due from carrier                              $1,046.60`,
      key: { date: '2026-03-09', type: 'Billing', provider: 'St. Brigid Medical Center', summary: 'ED and X-ray charges; no clinical content.', nonClinical: true },
    }),
    page({
      quality: 'clean',
      text: ks
        ? `INDEPENDENT MEDICAL EVALUATION
Claimant: Teresa Alvarado   Exam date: 09/15/2026
Requested by: Ridgeline Mutual Insurance Company, claim ${S.claim}
Examiner: Carla Whitfield, MD, Board Certified Orthopaedic Surgery

Records reviewed: ED 03/09/2026; Heartland Occupational Health; MRI
03/31/2026; Mid-Plains Orthopedics including operative report 05/04/2026;
Prairie Sports PT; Riverside Physical Therapy 2017.
Prior history: Records show 6 physical therapy visits for right knee pain
in 2017 after recreational running. No imaging or surgery at that time.
The claimant did not mention this history.
Exam: Full motion. No effusion. Mild medial joint line tenderness.
Opinions:
1. The 03/09/2026 accident is the prevailing factor causing the medial
   meniscus tear and the need for surgery. The 2017 episode was soft tissue
   and resolved.
2. Maximum medical improvement: 08/24/2026, agreeing with Dr. Haskins.
3. Impairment: Using the AMA Guides, Sixth Edition, 2% impairment of the
   right lower extremity. I do not find a ratable preexisting impairment.
4. No further treatment needed beyond home exercise.`
        : `INDEPENDENT MEDICAL EVALUATION
Claimant: Teresa Alvarado   Exam date: 09/15/2026
Requested by: Ridgeline Mutual Insurance Company, claim ${S.claim}
Examiner: Carla Whitfield, MD, Board Certified Orthopaedic Surgery

Records reviewed: ED 03/09/2026; Heartland Occupational Health; MRI
03/31/2026; Mid-Plains Orthopedics including operative report 05/04/2026;
Prairie Sports PT; Riverside Physical Therapy 2017.
Prior history: Records show 6 physical therapy visits for right knee pain
in 2017 after recreational running. No imaging or surgery at that time.
The claimant did not mention this history.
Exam: Full motion. No effusion. Mild medial joint line tenderness.
Opinions:
1. The 03/09/2026 accident is the prevailing factor causing the medial
   meniscus tear and the need for surgery.
2. Maximum medical improvement: 08/24/2026, agreeing with Dr. Haskins.
3. Permanent partial disability: 6% of the right knee at the 160-week
   level, of which 1% is attributable to the preexisting 2017 condition,
   for a net of 5% due to this injury.
4. No further treatment needed beyond home exercise.`,
      key: {
        date: '2026-09-15', type: 'IME', provider: 'Independent medical evaluation (Carla Whitfield, MD)',
        summary: ks
          ? 'Defense IME: agrees with causation and MMI date; rates 2% right lower extremity (AMA Guides, 6th Ed.); finds no ratable preexisting impairment.'
          : 'Defense IME: agrees with causation and MMI date; rates 6% PPD of the right knee at the 160-week level, apportions 1% to the 2017 condition, net 5%.',
        opinion: { kind: 'IME rating', text: ks ? '2% right lower extremity (AMA Guides, 6th Ed.); no ratable preexisting impairment.' : '6% PPD right knee at the 160-week level, 1% preexisting, net 5%.' },
        rating: ks ? { pct: 2, basis: 'AMA Guides 6th Ed., lower extremity', weeks: 200 } : { pct: 5, basis: '160-week level, net of 1% preexisting', weeks: 160 },
        flag: ks ? 'Rating differs from the treating physician (2% against 4%).' : 'Rating differs from the treating physician (net 5% against 10%).',
      },
    }),
    page({
      quality: 'scan',
      text: `RIVERSIDE PHYS1CAL THERAPY
Patient: A1varado, Teresa    DOB: O2/17/1982
Date of serv1ce: 08/22/2017
Dx: R knee pain, patellofemoral, after running

Visit 6 of 6. Pain 1/10. Fu11 ROM. Returned to running 3 mi without pain.
D/C to home program. No further PT needed.`,
      key: { date: '2017-08-22', type: 'Physical therapy', provider: 'Riverside Physical Therapy', summary: 'Prior treatment, 2017: six PT visits for right knee pain after running; resolved and discharged.', flag: 'Prior treatment to the same knee, nine years before the work injury.', prior: true },
    }),
    page({
      quality: 'clean',
      text: `RIDGELINE MUTUAL INSURANCE COMPANY
Workers' Compensation Claims
Re: Claim ${S.claim}, Teresa Alvarado, ${S.venue}
Date: 09/02/2026

To: Mid-Plains Orthopedics, Records Department
Please send complete records and itemized bills for dates of service
04/14/2026 to present, including the final rating report.
Contact: Dana Whitlock, Senior Claims Adjuster`,
      key: { date: '2026-09-02', type: 'Correspondence', provider: 'Ridgeline Mutual (Dana Whitlock, adjuster)', summary: 'Adjuster records request to Mid-Plains Orthopedics; no clinical content.', nonClinical: true },
    }),
  ];
  return pages.map((p, i) => ({ ...p, n: i + 1 }));
}

export const PACKETS = ['ks', 'mo'].map((s) => ({
  key: s,
  state: s,
  title: `${STATES[s].label} claim`,
  kind: STATES[s].venue,
  blurb: s === 'ks' ? 'Ratings under the AMA Guides, Sixth Edition; knee rated to the leg (200 weeks).' : 'Ratings as a percentage at the 160-week level, with apportionment for a prior condition.',
  pages: buildPacket(s),
}));

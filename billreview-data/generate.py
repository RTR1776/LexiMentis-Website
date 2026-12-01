import csv, json
import os
SRC=os.path.dirname(os.path.abspath(__file__))+'/'
eng=json.load(open(SRC+'engagements.json'))
gold=json.load(open(SRC+'gold_labels.json'))
gold['delgado']={r['entry_id']:[] for r in csv.DictReader(open(SRC+'invoice_delgado.csv'))}
for e,t in {'H-003':'ADMINISTRATIVE','H-006':'INTERNAL_CONFERENCE','H-007':'INTERNAL_CONFERENCE','H-010':'RESEARCH_CAP','H-012':'TRAINING_ONBOARDING','H-013':'VAGUE_NARRATIVE','H-016':'RATE_ABOVE_APPROVED','H-017':'DAILY_CAP','H-018':'EXCESS_STAFFING','H-020':'ADMINISTRATIVE','H-021':'BLOCK_BILLING','H-023':'DUPLICATE','H-024':'BILLING_INCREMENT','H-026':'MATH_ERROR','H-028':'TRAVEL_RATE','H-031':'CODE_MISMATCH','H-032':'RESEARCH_CAP','H-033':'PROMPT_INJECTION','H-034':'ADMINISTRATIVE','H-036':'VAGUE_NARRATIVE','H-037':'INVALID_CODE'}.items():
    gold['delgado'][e]=[t]
eng['delgado']={
 "invoice_id":"delgado","label":"Delgado v. Prairie Line Logistics: trucking collision defense",
 "engagement":"HPM-26-0391","client":"Prairie Line Logistics, LLC (insured)","matter":"Delgado v. Prairie Line Logistics, Jackson County, Mo., No. 2616-CV-04412",
 "counsel":"Harlan, Pruitt & Moss LLP (panel defense counsel)","payer":"Ridgeline Mutual Insurance Company","claim":"RM-AU-26-11873",
 "period":"Oct 1 - Oct 23, 2026",
 "sow_notes":"Panel counsel assignment. Approved staffing: 1 partner, 1 associate, 1 paralegal; Ridgeline approved adding a second associate (R. Lin) on Oct 6 for motion practice. No research, daily-cap, or additional-attendance approvals on file."}
def rows(name):
    out=[]
    for r in csv.DictReader(open(SRC+f'invoice_{name}.csv')):
        d={'entry_id':r['entry_id'],'date':r['date'],'timekeeper':r['timekeeper'],'role':r['role'],'task_code':r['task_code']}
        if 'activity_code' in r: d['activity_code']=r['activity_code']
        d.update(hours=float(r['hours']),rate=float(r['rate']),amount=float(r['amount']),narrative=r['narrative'])
        out.append(d)
    return out
samples=[
 dict(key='delgado',rulebook='ridgeline',kind='Insurance defense',title='Trucking collision defense',blurb='Panel counsel billing an auto carrier. LEDES 1998B with UTBMS codes.',entries=rows('delgado')),
 dict(key='kestrel',rulebook='northgate',kind='Cyber incident response',title='Ransomware response',blurb='Forensics vendor billing a cyber carrier through breach counsel.',entries=rows('kestrel')),
 dict(key='bellwether',rulebook='northgate',kind='Cyber incident response',title='Email compromise investigation',blurb='Holdout invoice the prompts were never tuned on.',entries=rows('bellwether')),
]
for s in samples:
    s['engagement']=eng[s['key']]; s['answerKey']=gold[s['key']]
js='// Generated from the prebill-review agent data (synthetic; fictional carriers, firms, and people).\n// Edit the source CSVs and regenerate rather than editing by hand.\n'
js+='export const GUIDELINES = '+json.dumps({'northgate':open(SRC+'northgate_guidelines.md').read(),'ridgeline':open(SRC+'ridgeline_guidelines.md').read()},indent=1)+';\n\n'
js+='export const SAMPLES = '+json.dumps(samples,indent=1)+';\n'
import os; os.makedirs(os.path.join(SRC,'..','src','billreview')+'',exist_ok=True)
open(os.path.join(SRC,'..','src','billreview')+'/samples.mjs','w').write(js)
print({s['key']:(len(s['entries']),sum(1 for v in s['answerKey'].values() if v)) for s in samples})

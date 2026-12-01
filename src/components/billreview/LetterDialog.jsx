import React, { useMemo, useState } from 'react';
import { Copy, Download } from 'lucide-react';
import { ISSUE_LABELS } from '../../billreview/rulebooks.mjs';
import { Dialog, fmt } from '../demo/kit';
import { findingKey } from './useReview';
import { download } from './files';

const plain = (s) => String(s || '').replace(/\s*\(.*?\)\s*/g, ' ').trim();
const day = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const ref = (r) => (!r ? '' : r === 'Security' ? ' (security section)' : ` (§${r})`);

/** Build the letter text from the accepted findings. */
export function buildLetter(review, firm) {
  const { sample, findings, decisions, impact, edits, money, approvedMoney } = review;
  const e = sample.engagement;
  const accepted = findings.filter((f) => decisions[findingKey(f)] === 'accept');
  const byEntry = {};
  for (const f of accepted) (byEntry[f.entry_id] = byEntry[f.entry_id] || []).push(f);
  const entries = sample.entries.filter((x) => byEntry[x.entry_id]);

  let cutTotal = 0;
  const cuts = [];
  const holds = [];
  for (const entry of entries) {
    const fs = byEntry[entry.entry_id];
    const cut = approvedMoney.per_entry[entry.entry_id] || 0;
    const held = approvedMoney.held_lines.includes(entry.entry_id) || fs.some((f) => impact[findingKey(f)]?.wholeInvoice);
    const reasons = fs.map((f) => {
      const fix = edits[findingKey(f)] ?? f.suggested_narrative;
      const fixLine = fix && ['rewrite', 'split', 'redact', 'recode'].includes(f.action) ? ` Suggested correction: "${fix}"` : '';
      return `${ISSUE_LABELS[f.issue_type]}${ref(f.guideline_ref)}: ${f.explanation}${fixLine}`;
    });
    const head = `${entry.entry_id}, ${day(entry.date)}, ${entry.timekeeper} (${entry.role}), billed ${fmt(entry.amount)}`;
    if (held) holds.push({ head, reasons });
    else if (cut > 0) {
      cutTotal += cut;
      cuts.push({ head: `${head}, ${firm ? 'likely cut' : 'reduced by'} ${fmt(cut)}`, reasons });
    } else cuts.push({ head, reasons });
  }

  const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const lines = [];
  const list = (items) =>
    items.forEach((it, i) => {
      lines.push(`${i + 1}. ${it.head}`);
      it.reasons.forEach((r) => lines.push(`   ${r}`));
      lines.push('');
    });

  if (!firm) {
    lines.push(today, '', plain(e.counsel), `Re: ${e.matter}`, `Claim ${e.claim}, billing period ${e.period}`, '');
    lines.push(`Dear ${plain(e.counsel)} billing team,`, '');
    lines.push(
      `We reviewed this invoice against ${e.payer}'s litigation billing guidelines. Of ${fmt(money.billed)} billed, ${fmt(cutTotal)} is reduced` +
        (holds.length ? ` and ${holds.length} line${holds.length === 1 ? ' is' : 's are'} held until corrected.` : '.') +
        ' Each adjustment below cites the guideline section it relies on.',
      ''
    );
    if (cuts.length) { lines.push('Adjustments', ''); list(cuts); }
    if (holds.length) { lines.push('Held until corrected and resubmitted', ''); list(holds); }
    lines.push('If you disagree with an adjustment, reply with the entry number and your reason, and it will be reviewed again.', '');
    lines.push('Legal Bill Review', e.payer);
  } else {
    lines.push(today, '', `To: Billing partner, ${plain(e.counsel)}`, `Re: Pre-bill check, ${e.matter}`, `Payer: ${e.payer}, claim ${e.claim}`, '');
    lines.push(
      `Before this invoice goes to ${e.payer}, the entries below are likely to be cut or held under its billing guidelines. ` +
        `Fixing them now protects about ${fmt(cutTotal)} of ${fmt(money.billed)} billed` +
        (holds.length ? ` and avoids ${holds.length} held line${holds.length === 1 ? '' : 's'}.` : '.'),
      ''
    );
    if (cuts.length) { lines.push('Fix before sending', ''); list(cuts); }
    if (holds.length) { lines.push('Will be held unless corrected', ''); list(holds); }
    lines.push('Rewritten narratives must describe only work actually performed. Where a suggested rewrite does not match the work, correct it from the timekeeper\'s notes.');
  }
  return { text: lines.join('\n'), count: accepted.length };
}

export default function LetterDialog({ open, onClose, review, firm }) {
  const [copied, setCopied] = useState(false);
  const { text, count } = useMemo(() => (open ? buildLetter(review, firm) : { text: '', count: 0 }), [open, review, firm]);
  const title = firm ? 'Pre-bill memo' : 'Reduction letter';
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch (_) { /* clipboard blocked; the text is still selectable */ }
  };
  return (
    <Dialog open={open} onClose={onClose} title={title} wide>
      {count === 0 ? (
        <div className="space-y-3">
          <p className="text-[15px] text-ink-2">
            The {firm ? 'memo' : 'letter'} is written from the findings you accept. None are accepted yet.
          </p>
          <button type="button" onClick={review.acceptConfident} className="button-ink px-4 py-2 text-sm">Accept exact and high-confidence findings</button>
        </div>
      ) : (
        <>
          <p className="mb-3 text-sm text-muted">
            Written from the {count} finding{count === 1 ? '' : 's'} you accepted, with your edits to suggested fixes. Change a decision and this updates.
          </p>
          <pre className="max-h-[55vh] overflow-auto whitespace-pre-wrap rounded border border-rule bg-paper p-4 font-serif text-[15px] leading-relaxed text-ink">{text}</pre>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={copy} className="button-ink px-4 py-2 text-sm">
              <Copy className="h-4 w-4" aria-hidden="true" /> {copied ? 'Copied' : 'Copy text'}
            </button>
            <button type="button" onClick={() => download(`${review.sample.key}-${firm ? 'prebill-memo' : 'reduction-letter'}.txt`, text, 'text/plain;charset=utf-8')} className="button-line px-4 py-2 text-sm">
              <Download className="h-4 w-4" aria-hidden="true" /> Download .txt
            </button>
          </div>
        </>
      )}
    </Dialog>
  );
}

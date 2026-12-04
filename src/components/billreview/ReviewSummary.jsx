import React from 'react';
import { fmt } from './bits';

const Stage = ({ n, title, who, status, detail }) => {
  const dot = {
    done: 'bg-ledger',
    running: 'bg-ai animate-pulse',
    offline: 'bg-caution',
    waiting: 'bg-rule',
  }[status];
  return (
    <li className="flex gap-3 border-t border-rule py-3">
      <span className={`mt-1.5 h-2.5 w-2.5 flex-none rounded-full ${dot}`} aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink">
          <span className="text-muted">{n}.</span> {title} <span className="font-normal text-muted">· {who}</span>
        </p>
        <p className="mt-0.5 text-sm text-ink-2" aria-live={status === 'running' ? 'polite' : undefined}>{detail}</p>
      </div>
    </li>
  );
};

export const Pipeline = ({ review }) => {
  const { code, ai, findings, decisions, sample, showKey } = review;
  const codeCount = code.ruleFindings.length;
  const screenCount = code.screen.length;
  const aiCount = findings.filter((f) => f.sources.includes('claude')).length;
  const decided = findings.filter((f) => decisions[`${f.entry_id}|${f.issue_type}`]).length;

  let aiStatus = 'waiting';
  let aiDetail = 'Waiting';
  if (ai.status === 'loading') {
    aiStatus = 'running';
    aiDetail = 'Reviewing narratives and staffing in parallel batches…';
  } else if (ai.status === 'ready') {
    aiStatus = 'done';
    aiDetail = `${aiCount} judgment call${aiCount === 1 ? '' : 's'} in ${ai.data.claude.elapsedS.toFixed(1)}s (${ai.data.claude.calls} parallel calls)`;
  } else if (ai.status === 'offline') {
    aiStatus = 'offline';
    aiDetail = showKey ? 'Offline here. Showing the answer key instead.' : 'Offline on this copy of the site.';
  }

  return (
    <ol className="-mt-3 grid grid-cols-1 gap-x-6 sm:grid-cols-2" aria-label="Review pipeline">
      <Stage
        n={1}
        title="Code checks"
        who="exact"
        status="done"
        detail={`${codeCount} issue${codeCount === 1 ? '' : 's'} across ${sample.entries.length} entries in ${Math.max(code.timings.rulesMs, 0.1).toFixed(1)} ms`}
      />
      <Stage
        n={2}
        title="Injection screen"
        who="code"
        status="done"
        detail={screenCount ? `${screenCount} entry with instructions aimed at the reviewer` : 'No instructions hidden in entries'}
      />
      <Stage n={3} title="Judgment calls" who="Claude" status={aiStatus} detail={aiDetail} />
      <Stage
        n={4}
        title={review.firm ? 'Fix before sending' : 'Your decision'}
        who="person"
        status={decided === findings.length && findings.length ? 'done' : 'waiting'}
        detail={`${decided} of ${findings.length} findings decided`}
      />
    </ol>
  );
};

const Row = ({ label, value, sub, strong, tone }) => (
  <div className={`flex items-baseline justify-between gap-4 py-1.5 ${strong ? 'border-t border-ink/40 pt-2.5' : ''}`}>
    <dt className={`${strong ? 'font-semibold text-ink' : 'text-ink-2'}`}>
      {label}
      {sub && <span className="ml-1.5 text-sm text-muted">{sub}</span>}
    </dt>
    <dd className={`num font-mono text-[15px] ${tone === 'pen' ? 'text-pen' : tone === 'caution' ? 'text-caution' : 'text-ink'} ${strong ? 'text-lg font-semibold' : ''}`}>{value}</dd>
  </div>
);

export const Tally = ({ review }) => {
  const { money, approvedMoney, findings, decisions, firm } = review;
  const heldCuts = money.held_lines.reduce((a, id) => a + (money.per_entry[id] || 0), 0);
  const payable = money.whole_invoice_held ? 0 : money.billed - money.likely_reduction - (money.held_amount - heldCuts);
  const anyDecided = findings.some((f) => decisions[`${f.entry_id}|${f.issue_type}`]);
  return (
    <dl className="text-[15px]" aria-label="Invoice totals">
      <Row label="Billed" value={fmt(money.billed)} />
      <Row label={firm ? 'Likely to be cut' : 'Likely reductions'} sub={`${money.reduction_pct}%`} value={`-${fmt(money.likely_reduction)}`} tone="pen" />
      <Row
        label="Held until corrected"
        sub={money.whole_invoice_held ? 'whole invoice' : `${money.held_lines.length} line${money.held_lines.length === 1 ? '' : 's'}`}
        value={money.whole_invoice_held ? 'All' : fmt(money.held_amount)}
        tone="caution"
      />
      <Row label={money.whole_invoice_held ? 'Payable after resubmission' : firm ? 'Paid if sent as is' : 'Payable now'} value={money.whole_invoice_held ? fmt(money.billed - money.likely_reduction) : fmt(payable)} strong />
      {anyDecided && (
        <p className="mt-2 text-sm text-ink-2">
          {firm ? 'Fixes so far protect ' : "You've approved "}<span className="num font-mono text-pen">{firm ? '' : '-'}{fmt(approvedMoney.likely_reduction)}</span>{firm ? '.' : ' of the reductions so far.'}
        </p>
      )}
    </dl>
  );
};

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, Lock, UserCheck } from 'lucide-react';
import SEO from '../components/SEO';
import { ClosingCTA, DemoIntro, useParamState } from '../components/demo/kit';
import { download } from '../components/billreview/files';
import { DEFAULT_PICKS, OFFICES, TASKS, TOOLS, WEEKS, policyText } from '../smallfirms/data';

const Step = ({ n, title, lead, children }) => (
  <section className="wrap mt-14" aria-labelledby={`step-${n}`}>
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
      <div>
        <p className="num font-mono text-sm text-pen">Step {n}</p>
        <h2 id={`step-${n}`} className="mt-1 text-2xl text-ink">{title}</h2>
        {lead && <p className="mt-2 text-[15px] text-ink-2">{lead}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  </section>
);

const Segmented = ({ label, options, value, onChange }) => (
  <div>
    <p className="mb-2 text-sm font-semibold text-ink">{label}</p>
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap rounded-md border border-rule bg-panel p-1">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={`rounded px-3 py-1.5 text-sm font-semibold ${value === o.id ? 'bg-ink text-paper' : 'text-ink-2 hover:text-ink'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  </div>
);

function DataFlow({ picked, tool }) {
  const t = TOOLS.find((x) => x.id === tool);
  const sources = [...new Set(picked.flatMap((p) => p.data))];
  const col = 'rounded-md border border-rule bg-panel p-4';
  return (
    <div>
      <div className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-[1fr_auto_1.2fr_auto_1fr]">
        <div className={col}>
          <p className="text-sm font-semibold text-ink">In your office</p>
          <p className="mt-0.5 text-xs text-muted">Where it lives today</p>
          <ul className="mt-3 space-y-1.5 text-[15px] text-ink-2">
            {sources.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </div>
        <ArrowRight className="mx-auto h-5 w-5 rotate-90 self-center text-muted md:rotate-0" aria-hidden="true" />
        <div className="rounded-md border-2 border-ai/50 bg-ai-soft p-4">
          <p className="text-sm font-semibold text-ink">{t.plan}</p>
          <p className="mt-0.5 text-xs text-ink-2">{t.where}</p>
          <ul className="mt-3 space-y-1.5 text-[15px] text-ink">
            {picked.map((p) => <li key={p.id} className="font-semibold">{p.automation}</li>)}
          </ul>
        </div>
        <ArrowRight className="mx-auto h-5 w-5 rotate-90 self-center text-muted md:rotate-0" aria-hidden="true" />
        <div className="rounded-md border border-ledger/50 bg-ledger-soft p-4">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-ink"><UserCheck className="h-4 w-4" aria-hidden="true" /> A person checks it</p>
          <ul className="mt-3 space-y-1.5 text-[15px] text-ink-2">
            {picked.map((p) => <li key={p.id}>{p.check}</li>)}
          </ul>
        </div>
      </div>
      <div className="mt-3 flex items-start gap-3 rounded-md border border-dashed border-pen/50 px-4 py-3">
        <Lock className="mt-0.5 h-4 w-4 flex-none text-pen" aria-hidden="true" />
        <p className="text-[15px] text-ink-2">
          <span className="font-semibold text-ink">Never entered:</span> Social Security, driver's license, bank and card numbers, passwords,
          and anything your policy keeps out. The policy in step 6 writes this down.
        </p>
      </div>
      <p className="mt-3 text-sm text-muted">
        {t.terms}{' '}
        <a href={t.termsUrl} target="_blank" rel="noreferrer" className="underline decoration-muted/40 underline-offset-2 hover:text-ink">Source</a>.
        Terms are confirmed again at setup, because vendors change them.
      </p>
    </div>
  );
}

function Automations({ picked }) {
  const [active, setActive] = useState(0);
  const a = picked[Math.min(active, picked.length - 1)];
  if (!a) return null;
  return (
    <div>
      <div role="tablist" aria-label="Automations" className="-mx-1 flex gap-1 overflow-x-auto border-b border-rule px-1">
        {picked.map((p, i) => (
          <button
            key={p.id}
            role="tab"
            aria-selected={a.id === p.id}
            onClick={() => setActive(i)}
            className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-[15px] font-medium ${a.id === p.id ? 'border-pen text-ink' : 'border-transparent text-ink-2 hover:text-ink'}`}
          >
            {p.automation}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="pt-5">
        <p className="prose-measure text-[15px] text-ink-2">{a.what}</p>
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
          <figure className="min-w-0">
            <figcaption className="mb-1.5 text-sm font-semibold text-muted">Before: what the office has</figcaption>
            <pre className="overflow-x-auto whitespace-pre-wrap rounded-md border border-rule bg-paper p-4 font-mono text-[13px] leading-relaxed text-ink-2">{a.before}</pre>
          </figure>
          <figure className="min-w-0">
            <figcaption className="mb-1.5 text-sm font-semibold text-ink">After: the draft waiting for review</figcaption>
            <pre className="h-full overflow-x-auto whitespace-pre-wrap rounded-md border border-ink/30 bg-panel p-4 font-mono text-[13px] leading-relaxed text-ink shadow-[inset_3px_0_0_rgb(var(--ai))]">{a.after}</pre>
          </figure>
        </div>
        <p className="mt-6 flex items-start gap-2 text-[15px] text-ink-2">
          <UserCheck className="mt-0.5 h-4 w-4 flex-none text-ledger" aria-hidden="true" /> {a.check}
        </p>
        <p className="mt-1 text-sm text-muted">Example written for this page with fictional people and companies. Your version is built on your own templates.</p>
      </div>
    </div>
  );
}

function TimeBack({ picked }) {
  const [hours, setHours] = useState({});
  const val = (id, k) => hours[id]?.[k] ?? '';
  const setVal = (id, k, v) => setHours((h) => ({ ...h, [id]: { ...h[id], [k]: v } }));
  const rows = picked.map((p) => {
    const now = parseFloat(val(p.id, 'now'));
    const after = parseFloat(val(p.id, 'after'));
    const saved = Number.isFinite(now) && Number.isFinite(after) ? Math.max(0, now - after) : null;
    return { p, saved };
  });
  const filled = rows.filter((r) => r.saved != null);
  const weekly = filled.reduce((a, r) => a + r.saved, 0);
  const input = 'num w-24 rounded border border-rule bg-paper px-2 py-1.5 text-right font-mono text-[15px] text-ink focus:border-ai focus:outline-none';
  return (
    <div>
      <div className="overflow-x-auto rounded-md border border-rule bg-panel">
        <table className="w-full min-w-[32rem] text-[15px]">
          <thead className="border-b border-rule bg-paper text-left text-xs font-semibold text-muted">
            <tr>
              <th className="px-4 py-2">Task</th>
              <th className="px-4 py-2 text-right">Hours a week now</th>
              <th className="px-4 py-2 text-right">Your guess after</th>
              <th className="px-4 py-2 text-right">Back per week</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, saved }) => (
              <tr key={p.id} className="border-b border-rule last:border-0">
                <td className="px-4 py-2 text-ink">{p.task}</td>
                <td className="px-4 py-2 text-right">
                  <input type="number" min="0" step="0.5" inputMode="decimal" aria-label={`${p.task}: hours a week now`} value={val(p.id, 'now')} onChange={(e) => setVal(p.id, 'now', e.target.value)} className={input} />
                </td>
                <td className="px-4 py-2 text-right">
                  <input type="number" min="0" step="0.5" inputMode="decimal" aria-label={`${p.task}: hours a week after`} value={val(p.id, 'after')} onChange={(e) => setVal(p.id, 'after', e.target.value)} className={input} />
                </td>
                <td className="num px-4 py-2 text-right font-mono text-ink">{saved == null ? '–' : saved.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[15px] text-ink-2" aria-live="polite">
        {filled.length ? (
          <>
            By your numbers: <span className="num font-mono font-semibold text-ink">{weekly.toFixed(1)}</span> hours a week, or about{' '}
            <span className="num font-mono font-semibold text-ink">{Math.round(weekly * 48).toLocaleString()}</span> hours over a 48-week year.
          </>
        ) : (
          'Enter your own hours. The page does not guess a savings figure; the test runs in week 3 measure it on your real work.'
        )}
      </p>
    </div>
  );
}

export default function SmallFirmsPage() {
  const [state, set] = useParamState(
    { office: 'law', tool: 'claude' },
    { office: OFFICES.map((o) => o.id), tool: TOOLS.map((t) => t.id) }
  );
  const [picks, setPicks] = useState(DEFAULT_PICKS);
  const tasks = TASKS[state.office];
  const chosen = picks[state.office];
  const picked = useMemo(() => tasks.filter((t) => chosen.includes(t.id)), [tasks, chosen]);
  const [showPolicy, setShowPolicy] = useState(false);
  const policy = policyText({ office: state.office, tool: state.tool, names: picked.map((p) => p.automation) });

  const toggle = (id) =>
    setPicks((p) => {
      const cur = p[state.office];
      if (cur.includes(id)) return { ...p, [state.office]: cur.filter((x) => x !== id) };
      if (cur.length >= 3) return p;
      return { ...p, [state.office]: [...cur, id] };
    });

  const tool = TOOLS.find((t) => t.id === state.tool);

  return (
    <div className="pb-20">
      <SEO
        title="AI Setup for Small Law Firms and Insurance Agencies"
        description="See the 30-day AI setup for a small law firm or independent insurance agency: three working automations, where client information goes, and the week-by-week plan."
        canonical="/small-firms"
      />

      <DemoIntro title="Your office, set up with AI in 30 days">
        <p>
          Pick your office and your busiest work. The page shows the three automations you would get, where client information goes, and what
          happens each week. It is a walkthrough of the setup, built with fictional examples.
        </p>
      </DemoIntro>

      <Step n={1} title="Your office" lead="The setup is the same shape for both; the work it automates is not.">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {OFFICES.map((o) => (
            <label
              key={o.id}
              className={`cursor-pointer rounded-md border p-4 ${state.office === o.id ? 'border-ink bg-panel shadow-[inset_0_3px_0_rgb(var(--pen))]' : 'border-rule bg-paper hover:border-ink/40'}`}
            >
              <input type="radio" name="office" className="sr-only" checked={state.office === o.id} onChange={() => set({ office: o.id })} />
              <span className="block font-serif text-lg font-semibold text-ink">{o.label}</span>
              <span className="block text-sm text-ink-2">{o.hint}</span>
            </label>
          ))}
        </div>
        <div className="mt-6 flex flex-col gap-6 sm:flex-row">
          <Segmented label="Tool your office prefers" options={TOOLS.map((t) => ({ id: t.id, label: t.label }))} value={state.tool} onChange={(v) => set({ tool: v })} />
        </div>
        <p className="mt-3 text-sm text-muted">
          Already on Microsoft 365 and live in Outlook? Copilot usually fits. Want the strongest writing and document work? Claude usually fits. Either works.
        </p>
      </Step>

      <Step n={2} title="Your busiest work" lead="Pick three. Each becomes one automation, built on your own templates.">
        <fieldset>
          <legend className="sr-only">Pick three tasks</legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {tasks.map((t) => {
              const on = chosen.includes(t.id);
              const full = !on && chosen.length >= 3;
              return (
                <label
                  key={t.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 ${on ? 'border-ink bg-panel' : 'border-rule bg-paper'} ${full ? 'cursor-not-allowed opacity-50' : 'hover:border-ink/40'}`}
                >
                  <input type="checkbox" checked={on} disabled={full} onChange={() => toggle(t.id)} className="mt-1 h-4 w-4 accent-[rgb(var(--ink))]" />
                  <span>
                    <span className="block font-semibold text-ink">{t.task}</span>
                    <span className="block text-sm text-ink-2">{t.automation}</span>
                  </span>
                </label>
              );
            })}
          </div>
          <p className="mt-2 text-sm text-muted" aria-live="polite">{chosen.length} of 3 picked{chosen.length === 3 ? '. Uncheck one to swap it.' : '.'}</p>
        </fieldset>
      </Step>

      {picked.length > 0 && (
        <>
          <Step n={3} title="What each automation does" lead="A recorded example of each: what the office has before, and the draft waiting for a person after.">
            <Automations key={`${state.office}-${chosen.join()}`} picked={picked} />
          </Step>

          <Step n={4} title="Where client information goes" lead={`Drawn for ${tool.label} and the tasks you picked.`}>
            <DataFlow picked={picked} tool={state.tool} />
          </Step>

          <Step n={5} title="The 30 days" lead="L.J. does the setup; the office supplies the examples and the judgment.">
            <ol className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
              {WEEKS.map((w) => (
                <li key={w.title} className="rounded-md border border-rule bg-panel p-4">
                  <p className="font-semibold text-ink">{w.title}</p>
                  <p className="mt-3 text-xs font-semibold text-muted">L.J.</p>
                  <ul className="mt-1 space-y-1 text-sm text-ink-2">{w.lj.map((x) => <li key={x}>{x}</li>)}</ul>
                  <p className="mt-3 text-xs font-semibold text-muted">Your office</p>
                  <ul className="mt-1 space-y-1 text-sm text-ink-2">{w.office.map((x) => <li key={x}>{x}</li>)}</ul>
                </li>
              ))}
            </ol>
            <div className="mt-4 rounded-md border border-rule bg-paper p-4">
              <p className="text-sm font-semibold text-ink">Setup for {tool.label}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] text-ink-2">{tool.setup.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
            <p className="mt-3 text-[15px] text-ink-2">After day 30, a monthly plan covers fixes, adjustments, and new small automations as the work changes.</p>
          </Step>

          <Step n={6} title="The policy and the time back" lead="A starting AI use policy built from your choices, and a place to put your own hours.">
            <TimeBack key={state.office} picked={picked} />
            <div className="mt-6 rounded-md border border-rule bg-panel">
              <div className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-ink">Sample AI use policy</p>
                  <p className="text-sm text-ink-2">A starting template for your office to adapt, not legal advice.</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setShowPolicy((v) => !v)} aria-expanded={showPolicy} className="button-line px-3 py-1.5 text-sm">
                    {showPolicy ? 'Hide it' : 'Read it'}
                  </button>
                  <button type="button" onClick={() => download('ai-use-policy-template.txt', policy, 'text/plain;charset=utf-8')} className="button-line px-3 py-1.5 text-sm">
                    <Download className="h-4 w-4" aria-hidden="true" /> .txt
                  </button>
                </div>
              </div>
              {showPolicy && (
                <pre className="overflow-x-auto whitespace-pre-wrap border-t border-rule p-4 font-mono text-[13px] leading-relaxed text-ink">{policy}</pre>
              )}
            </div>
          </Step>
        </>
      )}

      <ClosingCTA
        question="Fixed fee, quoted on a short call once we know your three tasks."
        service="ai-setup-small-firms"
        secondary={<Link to="/services/ai-setup-small-firms" className="button-line">What's included</Link>}
      />
    </div>
  );
}

import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, FileUp, Lock } from 'lucide-react';
import { ISSUE_LABELS, RULEBOOKS, dollarsAtRisk, injectionScreen, merge, ruleChecks, sortFindings } from '../../billreview/engine.mjs';
import { SAMPLES } from '../../billreview/samples.mjs';
import { Cite, Notice, fmt, fmtHours } from './bits';
import { download, parseInvoiceFile, toCsv, toLedes } from './files';

const defense = SAMPLES.find((s) => s.key === 'delgado');

const csvTemplate = () =>
  toCsv(
    ['entry_id', 'date', 'timekeeper', 'role', 'task_code', 'activity_code', 'hours', 'rate', 'amount', 'narrative'],
    defense.entries.map((e) => [e.entry_id, e.date, e.timekeeper, e.role, e.task_code, e.activity_code, e.hours, e.rate.toFixed(2), e.amount.toFixed(2), e.narrative])
  );

const Field = ({ label, children, hint }) => (
  <label className="block">
    <span className="mb-1 block text-sm font-semibold text-ink">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
  </label>
);

const input = 'w-full rounded border border-rule bg-panel px-3 py-2 font-mono text-[14px] text-ink focus:border-ai focus:outline-none';

export default function TryYourOwnTab() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);
  const [drag, setDrag] = useState(false);
  const [rulebookId, setRulebookId] = useState('ridgeline');
  const [settings, setSettings] = useState({ dailyCap: '10', travelPct: '50', researchCap: '3', rates: {} });
  const inputRef = useRef(null);

  const rulebook = RULEBOOKS[rulebookId];

  const read = async (f) => {
    setError(null);
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      setError('That file is over 5 MB. Try a single invoice or matter.');
      return;
    }
    try {
      const text = await f.text();
      const parsed = parseInvoiceFile(f.name, text);
      // Start each class at the lowest rate billed, so rate flags appear only once the visitor enters approved rates.
      const roles = [...new Set(parsed.entries.map((e) => e.role))];
      const rates = {};
      for (const role of roles) {
        rates[role] = String(Math.min(...parsed.entries.filter((e) => e.role === role).map((e) => e.rate)));
      }
      setSettings((s) => ({ ...s, rates }));
      setFile(parsed);
    } catch (err) {
      setFile(null);
      setError(err.message || 'That file could not be read.');
    }
  };

  const result = useMemo(() => {
    if (!file) return null;
    const rateCard = {};
    for (const [role, v] of Object.entries(settings.rates)) {
      const n = parseFloat(v);
      if (Number.isFinite(n) && n > 0) rateCard[role] = n;
    }
    const cap = parseFloat(settings.dailyCap);
    const travel = parseFloat(settings.travelPct);
    const research = parseFloat(settings.researchCap);
    const rules = {
      rateCard,
      dailyCap: Number.isFinite(cap) && cap > 0 ? cap : 24,
      travelPct: Number.isFinite(travel) ? travel / 100 : 0.5,
      staffingCap: rulebook.defaults.staffingCap,
      researchCap: rulebookId === 'ridgeline' && Number.isFinite(research) && research > 0 ? research : null,
    };
    const findings = sortFindings(merge(ruleChecks(file.entries, rules, rulebook), injectionScreen(file.entries)), file.entries);
    return { rules, findings, money: dollarsAtRisk(file.entries, findings, rules, rulebook) };
  }, [file, settings, rulebook, rulebookId]);

  const byEntry = useMemo(() => {
    const m = {};
    for (const f of result?.findings || []) (m[f.entry_id] = m[f.entry_id] || []).push(f);
    return m;
  }, [result]);

  const exportFindings = () => {
    const rows = result.findings.map((f) => [f.entry_id, ISSUE_LABELS[f.issue_type], f.explanation, f.suggested_narrative]);
    download(`${(file.name || 'invoice').replace(/\.[^.]+$/, '')}-code-checks.csv`, toCsv(['entry_id', 'issue', 'explanation', 'suggested_fix'], rows));
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div>
          <h3 className="text-xl text-ink">Check your own invoice</h3>
          <p className="mt-1 prose-measure text-[15px] text-ink-2">
            Drop in a LEDES 1998B file or a CSV export of time entries. The code checks run right here: rates, arithmetic, increments, the daily cap,
            travel, research hours, UTBMS codes, duplicates, and hidden instructions.
          </p>
          <p className="mt-2 flex items-center gap-2 text-sm text-ledger">
            <Lock className="h-4 w-4" aria-hidden="true" /> Your file never leaves your browser. Nothing is uploaded, stored, or sent to an AI model.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); read(e.dataTransfer.files?.[0]); }}
            className={`mt-5 flex flex-col items-center justify-center rounded-md border-2 border-dashed px-6 py-10 text-center ${drag ? 'border-ai bg-ai-soft' : 'border-rule bg-panel'}`}
          >
            <FileUp className="h-8 w-8 text-muted" aria-hidden="true" />
            <p className="mt-2 text-[15px] text-ink">Drag a .txt (LEDES) or .csv file here</p>
            <button type="button" onClick={() => inputRef.current?.click()} className="button-ink mt-4 px-4 py-2 text-sm">
              Choose a file
            </button>
            <input ref={inputRef} type="file" accept=".txt,.csv,.ledes,text/plain,text/csv" className="sr-only" onChange={(e) => { read(e.target.files?.[0]); e.target.value = ''; }} />
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <button type="button" className="link-ink inline-flex items-center gap-1" onClick={() => download('sample-defense-invoice.csv', csvTemplate())}>
              <Download className="h-4 w-4" aria-hidden="true" /> Sample CSV
            </button>
            <button type="button" className="link-ink inline-flex items-center gap-1" onClick={() => download('sample-defense-invoice-ledes.txt', toLedes(defense), 'text/plain;charset=utf-8')}>
              <Download className="h-4 w-4" aria-hidden="true" /> Sample LEDES 1998B
            </button>
          </div>
          {error && <div className="mt-4"><Notice tone="danger" title="Couldn't read that file">{error}</Notice></div>}
        </div>

        <aside className="space-y-4">
          <h3 className="text-lg text-ink">Your rules</h3>
          <Field label="Checks for">
            <select className={input + ' font-sans'} value={rulebookId} onChange={(e) => setRulebookId(e.target.value)}>
              <option value="ridgeline">Litigation invoices (UTBMS codes, research limit)</option>
              <option value="northgate">Vendor invoices (no UTBMS codes)</option>
            </select>
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Daily cap" hint="hours"><input className={input} inputMode="decimal" value={settings.dailyCap} onChange={(e) => setSettings({ ...settings, dailyCap: e.target.value })} /></Field>
            <Field label="Travel" hint="% of rate"><input className={input} inputMode="decimal" value={settings.travelPct} onChange={(e) => setSettings({ ...settings, travelPct: e.target.value })} /></Field>
            {rulebookId === 'ridgeline' && (
              <Field label="Research" hint="hours allowed"><input className={input} inputMode="decimal" value={settings.researchCap} onChange={(e) => setSettings({ ...settings, researchCap: e.target.value })} /></Field>
            )}
          </div>
          {file && (
            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-ink">Approved rate by class</legend>
              <div className="grid grid-cols-2 gap-3">
                {Object.keys(settings.rates).map((role) => (
                  <Field key={role} label={role}>
                    <input className={input} inputMode="decimal" value={settings.rates[role]} onChange={(e) => setSettings({ ...settings, rates: { ...settings.rates, [role]: e.target.value } })} />
                  </Field>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">These start at the lowest rate billed for each class. Enter your approved rates to check them; leave one blank to skip it.</p>
            </fieldset>
          )}
        </aside>
      </div>

      {file && result && (
        <section aria-live="polite">
          <div className="flex flex-col gap-4 border-t border-ink/40 pt-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm text-muted">{file.format} · {file.name}</p>
              <p className="mt-1 font-serif text-2xl text-ink">
                {Object.keys(byEntry).length} of {file.entries.length} entries flagged by the code checks
              </p>
              {(file.skipped.expenses > 0 || file.skipped.other > 0) && (
                <p className="mt-1 text-sm text-muted">
                  {file.skipped.expenses} expense line{file.skipped.expenses === 1 ? '' : 's'} and {file.skipped.other} other line{file.skipped.other === 1 ? '' : 's'} not checked.
                </p>
              )}
            </div>
            <dl className="grid grid-cols-3 gap-6 text-right">
              <div><dt className="text-sm text-muted">Billed</dt><dd className="num font-mono text-ink">{fmt(result.money.billed)}</dd></div>
              <div><dt className="text-sm text-muted">Likely cuts</dt><dd className="num font-mono text-pen">-{fmt(result.money.likely_reduction)}</dd></div>
              <div><dt className="text-sm text-muted">Held</dt><dd className="num font-mono text-caution">{fmt(result.money.held_amount)}</dd></div>
            </dl>
          </div>

          {result.findings.length ? (
            <ul className="mt-4 divide-y divide-rule rounded-md border border-rule bg-panel">
              {file.entries.filter((e) => byEntry[e.entry_id]).map((e) => (
                <li key={e.entry_id} className="grid grid-cols-1 gap-2 px-4 py-3 md:grid-cols-[5rem_1fr_minmax(0,1.2fr)]">
                  <span className="font-mono text-sm text-pen">{e.entry_id}</span>
                  <span className="text-[15px] text-ink-2">
                    <span className="line-clamp-2">{e.narrative || '(no narrative)'}</span>
                    <span className="block text-xs text-muted">{e.timekeeper} · {e.date} · {fmtHours(e.hours)} h · {fmt(e.amount)}</span>
                  </span>
                  <span className="space-y-1">
                    {byEntry[e.entry_id].map((f) => (
                      <span key={f.issue_type} className="block text-[15px]">
                        <span className="font-semibold text-ink">{ISSUE_LABELS[f.issue_type]}</span> <Cite refText={f.guideline_ref === 'Security' ? 'Security' : null} />
                        <span className="block text-sm text-ink-2">{f.explanation}</span>
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-md border border-ledger/40 bg-ledger-soft px-4 py-3 text-ink">No code-check issues with these rules.</p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-4">
            {result.findings.length > 0 && (
              <button type="button" onClick={exportFindings} className="button-line px-3 py-1.5 text-sm">
                <Download className="h-4 w-4" aria-hidden="true" /> Download findings
              </button>
            )}
            <p className="text-sm text-ink-2">
              The judgment calls (vague entries, block billing, clerical work, staffing) need your guidelines and an agreed data setup.{' '}
              <Link to="/book?service=legal-bill-review" className="link-ink">Talk about a pilot</Link>
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
